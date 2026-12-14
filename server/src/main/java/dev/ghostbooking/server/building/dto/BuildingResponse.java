package dev.ghostbooking.server.building.dto;

import java.util.List;

import dev.ghostbooking.server.building.entity.Building;

/** A building for the site map, with its floors lowest first. */
public record BuildingResponse(Long id, String name, String area, int mapX, int mapY, Building.Kind kind,
		List<FloorSummary> floors) {

	/** spaces: how many it has; available: how many have no booking right now. */
	public record FloorSummary(Long id, String name, int level, long spaces, long available) {
	}

}
