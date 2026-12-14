package dev.ghostbooking.server.building.dto;

import java.util.List;

import dev.ghostbooking.server.building.entity.Building;

/** A building for the site map, with its floors lowest first. */
public record BuildingResponse(Long id, String name, String area, int mapX, int mapY, Building.Kind kind,
		List<FloorSummary> floors) {

	/** spaces: how many desks and rooms it has. */
	public record FloorSummary(Long id, String name, int level, long spaces) {
	}

}
