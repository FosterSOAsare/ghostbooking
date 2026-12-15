package dev.ghostbooking.server.building.dto;

import dev.ghostbooking.server.building.entity.Space;

/** A space and where it is, for the booking form's space picker. */
public record SpaceSummaryResponse(Long id, String name, Space.Type type, Integer capacity, boolean hasSensor,
		String building, String floor) {
}
