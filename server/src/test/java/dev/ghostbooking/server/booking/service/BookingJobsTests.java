package dev.ghostbooking.server.booking.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import dev.ghostbooking.server.booking.entity.Booking;
import dev.ghostbooking.server.booking.event.BookingChanged;
import dev.ghostbooking.server.booking.repository.BookingRepository;
import dev.ghostbooking.server.building.entity.Space;
import dev.ghostbooking.server.building.repository.SpaceRepository;
import dev.ghostbooking.server.user.repository.AppUserRepository;

/** The scheduled jobs, on a day in 2020 so they don't touch the app's own bookings. Each test is rolled back. */
@SpringBootTest
@Transactional
class BookingJobsTests {

	private static final Instant START = Instant.parse("2020-01-15T10:00:00Z");

	@Autowired
	BookingRepository bookings;

	@Autowired
	SpaceRepository spaces;

	@Autowired
	AppUserRepository users;

	private final List<Object> events = new ArrayList<>();

	private Space space;

	@BeforeEach
	void setUp() {
		space = spaces.findAllWithPlace().getFirst();
	}

	private Booking book(String username, Instant from) {
		return bookings
			.save(new Booking(space, users.findByUsername(username).orElseThrow(), from, from.plusSeconds(3600)));
	}

	private void releaseMissedAt(Instant now) {
		serviceAt(now).releaseMissed();
		bookings.flush();
	}

	private void endFinishedAt(Instant now) {
		serviceAt(now).endFinished();
		bookings.flush();
	}

	private BookingService serviceAt(Instant now) {
		return new BookingService(bookings, spaces, users, events::add, Clock.fixed(now, ZoneOffset.UTC));
	}

	@Test
	void aBookingNobodyCheckedInToIsReleasedAfterFifteenMinutes() {
		Booking booking = book("lea", START);
		Instant now = START.plusSeconds(15 * 60 + 1);

		releaseMissedAt(now);

		assertThat(booking.getStatus()).isEqualTo(Booking.Status.RELEASED);
		assertThat(booking.getEndedAt()).isEqualTo(now);
		assertThat(booking.getCheckedInAt()).isNull();
		assertThat(events).containsExactly(new BookingChanged(booking.getId(), space.getId()));
	}

	@Test
	void itIsKeptWhileCheckInIsOpen() {
		Booking booking = book("lea", START);

		releaseMissedAt(START.plusSeconds(15 * 60 - 1));

		assertThat(booking.getStatus()).isEqualTo(Booking.Status.BOOKED);
		assertThat(events).isEmpty();
	}

	@Test
	void aCheckedInBookingIsKept() {
		Booking booking = book("lea", START);
		booking.checkIn(START.plusSeconds(60), Booking.CheckInSource.QR);

		releaseMissedAt(START.plusSeconds(30 * 60));

		assertThat(booking.getStatus()).isEqualTo(Booking.Status.CHECKED_IN);
		assertThat(events).isEmpty();
	}

	@Test
	void aReleasedSpaceCanBeBookedAgainThatDayEvenByTheSamePerson() {
		book("lea", START);
		releaseMissedAt(START.plusSeconds(15 * 60 + 1));

		Booking next = book("lea", START.plusSeconds(30 * 60));
		bookings.flush();

		assertThat(next.getStatus()).isEqualTo(Booking.Status.BOOKED);
	}

	@Test
	void aCheckedInBookingEndsWhenItsTimeIsOver() {
		Booking booking = book("lea", START);
		booking.checkIn(START, Booking.CheckInSource.QR);

		endFinishedAt(booking.getEndAt().minusSeconds(1));
		assertThat(booking.getStatus()).isEqualTo(Booking.Status.CHECKED_IN);

		endFinishedAt(booking.getEndAt().plusSeconds(1));
		assertThat(booking.getStatus()).isEqualTo(Booking.Status.ENDED);
		assertThat(booking.getEndedAt()).isEqualTo(booking.getEndAt());
		assertThat(events).containsExactly(new BookingChanged(booking.getId(), space.getId()));

		// So the space can be booked again that day.
		book("lea", booking.getEndAt());
		bookings.flush();
	}

}
