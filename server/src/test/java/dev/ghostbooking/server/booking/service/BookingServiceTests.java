package dev.ghostbooking.server.booking.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;

import dev.ghostbooking.server.booking.dto.BookingRequest;
import dev.ghostbooking.server.booking.dto.BookingResponse;
import dev.ghostbooking.server.booking.repository.BookingRepository;
import dev.ghostbooking.server.building.repository.SpaceRepository;
import dev.ghostbooking.server.common.exception.ApiException;

/**
 * Not @Transactional: each booking must commit in its own transaction for the two to race. What a test creates is
 * deleted afterwards.
 */
@SpringBootTest
class BookingServiceTests {

	@Autowired
	BookingService service;

	@Autowired
	BookingRepository bookings;

	@Autowired
	SpaceRepository spaces;

	private final List<Long> created = new ArrayList<>();

	@AfterEach
	void deleteCreated() {
		bookings.deleteAllById(created);
	}

	private long freeSpace(Instant from, Instant to) {
		return spaces.findAll()
			.stream()
			.filter(s -> bookings.findOverlapping(List.of(s.getId()), BookingRepository.ACTIVE, from, to).isEmpty())
			.findFirst()
			.orElseThrow()
			.getId();
	}

	@Test
	void twoPeopleBookingTheSameSpaceAtOnceOnlyOneGetsIt() throws Exception {
		Instant from = Instant.now().truncatedTo(ChronoUnit.MINUTES).plus(Duration.ofHours(3));
		Instant to = from.plus(Duration.ofHours(1));
		long space = freeSpace(from, to);
		var request = new BookingRequest(space, from, to);

		// Both threads wait at the latch, then book together.
		var start = new CountDownLatch(1);
		Callable<Object> lea = () -> {
			start.await();
			return book("lea", request);
		};
		Callable<Object> hugo = () -> {
			start.await();
			return book("hugo", request);
		};

		ExecutorService pool = Executors.newFixedThreadPool(2);
		try {
			Future<Object> first = pool.submit(lea);
			Future<Object> second = pool.submit(hugo);
			start.countDown();
			List<Object> results = List.of(first.get(), second.get());

			results.stream().filter(BookingResponse.class::isInstance).forEach(r -> created.add(((BookingResponse) r).id()));
			assertThat(results).filteredOn(BookingResponse.class::isInstance).hasSize(1);
			assertThat(results).filteredOn(ApiException.class::isInstance)
				.singleElement()
				.extracting(e -> ((ApiException) e).getStatus())
				.isEqualTo(HttpStatus.CONFLICT);
			assertThat(bookings.findOverlapping(List.of(space), BookingRepository.ACTIVE, from, to)).hasSize(1);
		}
		finally {
			pool.shutdownNow();
		}
	}

	/** The booking, or the ApiException it was refused with. */
	private Object book(String username, BookingRequest request) {
		try {
			return service.create(username, request);
		}
		catch (ApiException ex) {
			return ex;
		}
	}

}
