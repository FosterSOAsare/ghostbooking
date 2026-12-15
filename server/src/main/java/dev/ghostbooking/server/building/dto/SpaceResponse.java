package dev.ghostbooking.server.building.dto;

import java.time.Instant;
import java.util.List;

import dev.ghostbooking.server.building.entity.Space;

/**
 * A space with its status now, for the floor plan and the bookings page. changesAt is when that status changes:
 * for AVAILABLE, when the next booking starts (null if it is free for the rest of the day); otherwise when the
 * space is free again, after any back-to-back bookings. description says the same in words. Who booked is never
 * sent. hasSensor is false for a space that uses QR check-in. yourTimes is only filled in for ?mine=true: when the
 * signed-in user has booked it today.
 */
public record SpaceResponse(Long id, String name, Space.Type type, Integer capacity, Long buildingId, String building,
		Long floorId, String floor, Status status, Instant changesAt, String description, boolean hasSensor,
		List<SpaceDetailResponse.TimeRange> yourTimes) {

	public enum Status {
		AVAILABLE, BOOKED, CHECKED_IN
	}

}
