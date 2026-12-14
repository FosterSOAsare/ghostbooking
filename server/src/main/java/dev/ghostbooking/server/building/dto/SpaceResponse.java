package dev.ghostbooking.server.building.dto;

import java.time.Instant;

import dev.ghostbooking.server.building.entity.Space;

/**
 * A space on the floor plan with its status now. changesAt is when that status changes: for AVAILABLE, when the
 * next booking starts (null if it is free for the rest of the day); otherwise when the space is free again,
 * after any back-to-back bookings. description says the same in words. Who booked is never sent.
 * hasSensor is false for a space that uses QR check-in.
 */
public record SpaceResponse(Long id, String name, Space.Type type, Integer capacity, Status status,
		Instant changesAt, String description, boolean hasSensor) {

	public enum Status {
		AVAILABLE, BOOKED, CHECKED_IN
	}

}
