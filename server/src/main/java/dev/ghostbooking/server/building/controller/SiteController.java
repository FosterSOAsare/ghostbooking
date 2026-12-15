package dev.ghostbooking.server.building.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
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
import dev.ghostbooking.server.common.exception.ApiException;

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
	 * optionally only one status. ?mine=true keeps only the spaces the signed-in user has booked today.
	 */
	@GetMapping("/spaces/status")
	public SpacePageResponse spacesWithStatus(@AuthenticationPrincipal Jwt jwt,
			@RequestParam(defaultValue = "false") boolean mine,
			@RequestParam(required = false) SpaceResponse.Status status, @RequestParam(defaultValue = "0") int page,
			@RequestParam(defaultValue = "20") int size) {
		return mine ? site.getUserSpacesWithStatus(username(jwt), status, page, size)
				: site.getSpacesWithStatus(status, page, size);
	}

	/**
	 * Bookings page filters: how many spaces are free, booked and checked in now, across the whole site or with
	 * ?mine=true only among the user's own.
	 */
	@GetMapping("/spaces/stats")
	public SpaceStatsResponse spaceStats(@AuthenticationPrincipal Jwt jwt,
			@RequestParam(defaultValue = "false") boolean mine) {
		return mine ? site.getUserSpaceStats(username(jwt)) : site.getSpaceStats();
	}

	private static String username(Jwt jwt) {
		if (jwt == null) {
			throw new ApiException(HttpStatus.UNAUTHORIZED, "Sign in to see your spaces.");
		}
		return jwt.getSubject();
	}

	/** Booking form: every space, to pick one. */
	@GetMapping("/spaces")
	public List<SpaceSummaryResponse> spaces() {
		return site.getAllSpaces();
	}

	/**
	 * QR check-in page: the space in the code (building id, floor level, space name, e.g. /check-in/1/2/D-204), with
	 * the signed-in user's booking on it today. Needs a token.
	 */
	@GetMapping("/check-in/{buildingId}/{level}/{name}")
	public SpaceResponse userSpace(@AuthenticationPrincipal Jwt jwt, @PathVariable Long buildingId,
			@PathVariable int level, @PathVariable String name) {
		return site.getUserSpace(username(jwt), buildingId, level, name);
	}

	/** Booking form: one space, where it is, and today's booked times. */
	@GetMapping("/spaces/{spaceId}")
	public SpaceDetailResponse space(@PathVariable Long spaceId) {
		return site.getSpace(spaceId);
	}

}
