package dev.ghostbooking.server.building.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.List;

import org.junit.jupiter.api.Test;

import dev.ghostbooking.server.booking.entity.Booking;
import dev.ghostbooking.server.building.dto.SpaceResponse.Status;

class SpaceStatusTests {

	private static final ZoneId PARIS = ZoneId.of("Europe/Paris");

	private static final Instant NOW = at("10:30");

	private static Instant at(String time) {
		return LocalDate.of(2026, 12, 14).atTime(LocalTime.parse(time)).atZone(PARIS).toInstant();
	}

	private static Booking booking(String from, String to) {
		return new Booking(null, null, at(from), at(to));
	}

	@Test
	void freeAllDayWithNoBookings() {
		var status = SpaceStatus.fromBookings(List.of(), NOW);

		assertThat(status).isEqualTo(new SpaceStatus(Status.AVAILABLE, null));
		assertThat(status.description(PARIS)).isEqualTo("All day");
	}

	@Test
	void freeUntilTheNextBookingStarts() {
		var status = SpaceStatus.fromBookings(List.of(booking("08:00", "09:00"), booking("14:00", "15:00")), NOW);

		assertThat(status).isEqualTo(new SpaceStatus(Status.AVAILABLE, at("14:00")));
		assertThat(status.description(PARIS)).isEqualTo("Until 14:00");
	}

	@Test
	void bookedUntilTheLastBackToBackBookingEnds() {
		var status = SpaceStatus.fromBookings(
				List.of(booking("10:00", "11:00"), booking("11:00", "12:00"), booking("14:00", "15:00")), NOW);

		assertThat(status).isEqualTo(new SpaceStatus(Status.BOOKED, at("12:00")));
		assertThat(status.description(PARIS)).isEqualTo("Free from 12:00");
	}

	@Test
	void aGapEndsTheRun() {
		var status = SpaceStatus.fromBookings(List.of(booking("10:00", "11:00"), booking("11:30", "12:00")), NOW);

		assertThat(status.changesAt()).isEqualTo(at("11:00"));
	}

	@Test
	void checkedInWhenTheBookingHappeningNowWasCheckedIn() {
		var now = booking("10:00", "11:00");
		now.checkIn(at("10:05"), Booking.CheckInSource.SENSOR);

		var status = SpaceStatus.fromBookings(List.of(now), NOW);

		assertThat(status).isEqualTo(new SpaceStatus(Status.CHECKED_IN, at("11:00")));
		assertThat(status.description(PARIS)).isEqualTo("Free from 11:00");
	}

}
