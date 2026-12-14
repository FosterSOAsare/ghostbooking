package dev.ghostbooking.server.building.service;

import java.time.Instant;
import java.util.List;

import dev.ghostbooking.server.booking.entity.Booking;
import dev.ghostbooking.server.building.dto.SpaceResponse;

/** A space's status now and when it changes, worked out from its active bookings today (earliest first). */
record SpaceStatus(SpaceResponse.Status status, Instant changesAt) {

	static SpaceStatus of(List<Booking> today, Instant now) {
		Booking current = today.stream()
			.filter(b -> !b.getStartAt().isAfter(now) && b.getEndAt().isAfter(now))
			.findFirst()
			.orElse(null);

		if (current == null) {
			Instant next = today.stream().map(Booking::getStartAt).filter(start -> start.isAfter(now)).findFirst()
				.orElse(null);
			return new SpaceStatus(SpaceResponse.Status.AVAILABLE, next);
		}

		// Free again when the last of any back-to-back bookings ends.
		Instant freeAt = current.getEndAt();
		for (Booking b : today) {
			if (b.getStartAt().equals(freeAt)) {
				freeAt = b.getEndAt();
			}
		}
		var status = current.getStatus() == Booking.Status.CHECKED_IN ? SpaceResponse.Status.CHECKED_IN
				: SpaceResponse.Status.BOOKED;
		return new SpaceStatus(status, freeAt);
	}

}
