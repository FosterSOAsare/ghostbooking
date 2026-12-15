package dev.ghostbooking.server.booking.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.sql.SQLException;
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
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.support.TransactionTemplate;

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

	@Autowired
	PlatformTransactionManager transactions;

	@Autowired
	JdbcTemplate jdbc;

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

	/** An insert alone already blocks deleting the space (foreign key), but only FOR SHARE also blocks changing it. */
	@Test
	void aSpaceCannotBeChangedWhileItIsBeingBooked() {
		Instant from = Instant.now().truncatedTo(ChronoUnit.MINUTES).plus(Duration.ofHours(3));
		Instant to = from.plus(Duration.ofHours(1));
		long space = freeSpace(from, to);

		new TransactionTemplate(transactions).executeWithoutResult(booking -> {
			booking.setRollbackOnly();
			service.create("lea", new BookingRequest(space, from, to));

			// The booking is not committed yet. NO KEY UPDATE is the lock an UPDATE takes, SHARE the one a booking takes.
			assertThatThrownBy(() -> lockFromOutside(space, "no key update"))
				.hasRootCauseInstanceOf(SQLException.class)
				.rootCause()
				.extracting(e -> ((SQLException) e).getSQLState())
				.isEqualTo("55P03");
			assertThatCode(() -> lockFromOutside(space, "share")).doesNotThrowAnyException();
		});
		assertThatCode(() -> lockFromOutside(space, "no key update")).doesNotThrowAnyException();
	}

	/** Takes the lock in a transaction of its own, failing at once (lock_not_available) if it would have to wait. */
	private void lockFromOutside(long space, String lock) {
		var other = new TransactionTemplate(transactions);
		other.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
		other.executeWithoutResult(
				tx -> jdbc.queryForList("select id from space where id = ? for " + lock + " nowait", space));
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
