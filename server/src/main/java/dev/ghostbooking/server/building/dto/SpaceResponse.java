package dev.ghostbooking.server.building.dto;

import java.time.Instant;

import dev.ghostbooking.server.building.entity.Space;

/**
 * A space on the floor plan with its status now. changesAt is when that status changes: for AVAILABLE, when the
 * next booking starts (null if it is free for the rest of the day); otherwise when the space is free again,
 * after any back-to-back bookings.
 */
public record SpaceResponse(Long id, String name, Space.Type type, Integer capacity, boolean hasSensor, Status status,
		Instant changesAt) {

	public enum Status {
		AVAILABLE, BOOKED, CHECKED_IN
	}

}
