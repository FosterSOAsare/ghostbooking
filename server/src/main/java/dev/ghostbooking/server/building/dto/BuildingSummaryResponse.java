package dev.ghostbooking.server.building.dto;

import dev.ghostbooking.server.building.entity.Building;

/** A building on the site map, with how many floors and spaces it has. */
public record BuildingSummaryResponse(Long id, String name, String area, int mapX, int mapY, Building.Kind kind,
		long floors, long spaces) {
}
