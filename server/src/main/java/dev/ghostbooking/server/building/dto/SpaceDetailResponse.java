package dev.ghostbooking.server.building.dto;

import java.time.Instant;
import java.util.List;

import dev.ghostbooking.server.building.entity.Space;

/**
 * One space with where it is and the times already booked today, for the booking form and the QR check-in page.
 * taken has times only: who booked is not shown here.
 */
public record SpaceDetailResponse(Long id, String name, Space.Type type, Integer capacity, boolean hasSensor,
		SpaceResponse.Status status, Instant changesAt, Place building, FloorPlace floor, List<TimeRange> taken) {

	public record Place(Long id, String name) {
	}

	public record FloorPlace(Long id, String name, int level) {
	}

	public record TimeRange(Instant startAt, Instant endAt) {
	}

}
