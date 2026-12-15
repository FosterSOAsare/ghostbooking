package dev.ghostbooking.server.building.service;

import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.IntStream;

import dev.ghostbooking.server.booking.entity.Booking;
import dev.ghostbooking.server.building.dto.SpaceResponse;

/** A space's status now and when it changes, worked out from its active bookings today (earliest first). */
record SpaceStatus(SpaceResponse.Status status, Instant changesAt) {

	private static final DateTimeFormatter HOURS = DateTimeFormatter.ofPattern("HH:mm");

	/** Bookings start on the quarter hour, as in the booking form. */
	private static final long SLOT_SECONDS = Duration.ofMinutes(15).toSeconds();

	/** Slots are checked in 15 minutes time window.  00:00 , 00:15 , 00:30 , 00:45 . Coming after any means waiting for the next slot. */
	static Instant nextSlot(Instant now) {
		return Instant.ofEpochSecond((now.getEpochSecond() / SLOT_SECONDS + 1) * SLOT_SECONDS);
	}

	/** A space is taken from the moment its next slot is: at 17:05 a 17:15 booking leaves no time to book before it. */
	static SpaceStatus fromBookings(List<Booking> todaysBookings, Instant now) {
		// The first booking not yet over: holding the space if it starts by the next slot, otherwise a later one.
		int index = IntStream.range(0, todaysBookings.size())
			.filter(i -> todaysBookings.get(i).getEndAt().isAfter(now))
			.findFirst()
			.orElse(-1);
		Booking currentBooking = index == -1 ? null : todaysBookings.get(index);

		// If it starts after the next slot or one doesn't exist, the space is available now, and the next booking is when it will be taken.
		if (currentBooking == null || currentBooking.getStartAt().isAfter(nextSlot(now))) {
			Instant nextStartsAt = currentBooking == null ? null : currentBooking.getStartAt();
			return new SpaceStatus(SpaceResponse.Status.AVAILABLE, nextStartsAt);
		}

		// Free again when the last of any back-to-back bookings ends.
		Instant freeAt = currentBooking.getEndAt();
		for (int i = index + 1; i < todaysBookings.size() && todaysBookings.get(i).getStartAt().equals(freeAt); i++) {
			freeAt = todaysBookings.get(i).getEndAt();
		}
		var status = currentBooking.getStatus() == Booking.Status.CHECKED_IN ? SpaceResponse.Status.CHECKED_IN
				: SpaceResponse.Status.BOOKED;
		return new SpaceStatus(status, freeAt);
	}

	/** "All day" or "Until 14:00" for an available space, "Free from 11:00" for a taken one. */
	String description(ZoneId zone) {
		if (changesAt == null) {
			return "All day";
		}
		String time = HOURS.format(changesAt.atZone(zone));
		return status == SpaceResponse.Status.AVAILABLE ? "Until " + time : "Free from " + time;
	}

}
