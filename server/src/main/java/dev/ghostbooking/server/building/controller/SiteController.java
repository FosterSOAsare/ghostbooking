package dev.ghostbooking.server.building.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import dev.ghostbooking.server.building.dto.BuildingResponse;
import dev.ghostbooking.server.building.dto.BuildingSummaryResponse;
import dev.ghostbooking.server.building.dto.SpaceDetailResponse;
import dev.ghostbooking.server.building.dto.SpacePageResponse;
import dev.ghostbooking.server.building.dto.SpaceResponse;
import dev.ghostbooking.server.building.dto.SpaceStatsResponse;
import dev.ghostbooking.server.building.dto.SpaceSummaryResponse;
import dev.ghostbooking.server.building.service.SiteService;

/** The site, read only: there is no screen to create buildings in the prototype. Anyone can read it, signed in or not. */
@RestController
@RequestMapping("/api")
public class SiteController {

	private final SiteService site;

	public SiteController(SiteService site) {
		this.site = site;
	}

	/** Site map: every building, with how many floors and spaces it has. */
	@GetMapping("/buildings")
	public List<BuildingSummaryResponse> buildings() {
		return site.getBuildings();
	}

	/** Inside a building: its floors, with how many rooms and desks each has. */
	@GetMapping("/buildings/{buildingId}")
	public BuildingResponse building(@PathVariable Long buildingId) {
		return site.getBuildingWithFloors(buildingId);
	}

	/** Floor plan: the floor's spaces with their status now. */
	@GetMapping("/buildings/{buildingId}/floors/{floorId}/spaces")
	public List<SpaceResponse> floorSpaces(@PathVariable Long buildingId, @PathVariable Long floorId) {
		return site.getFloorSpaces(buildingId, floorId);
	}

	/**
	 * Bookings page: every space with its status now, a page at a time (page counts from 0, size up to 100),
	 * optionally only one status.
	 */
	@GetMapping("/spaces/status")
	public SpacePageResponse spacesWithStatus(@RequestParam(required = false) SpaceResponse.Status status,
			@RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
		return site.getSpacesWithStatus(status, page, size);
	}

	/** Bookings page filters: how many spaces are free, booked and checked in now, across the whole site. */
	@GetMapping("/spaces/stats")
	public SpaceStatsResponse spaceStats() {
		return site.getSpaceStats();
	}

	/** Booking form: every space, to pick one. */
	@GetMapping("/spaces")
	public List<SpaceSummaryResponse> spaces() {
		return site.getAllSpaces();
	}

	/** Booking form and QR check-in page: one space, where it is, and today's booked times. */
	@GetMapping("/spaces/{spaceId}")
	public SpaceDetailResponse space(@PathVariable Long spaceId) {
		return site.getSpace(spaceId);
	}

}
