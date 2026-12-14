package dev.ghostbooking.server.building.controller;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;

import dev.ghostbooking.server.building.repository.BuildingRepository;

/** Reads the seeded site (V2__seed_site.sql). Statuses depend on today's bookings, so they are not checked. */
@SpringBootTest
@AutoConfigureMockMvc
class SiteControllerTests {

	@Autowired
	MockMvc mvc;

	@Autowired
	BuildingRepository buildings;

	/** Euralille Tower, Floor 1: rooms Agora and Bloom, desks D-101 to D-108. */
	private long euralilleFloor1() {
		return buildings.findAllWithFloors().getFirst().getFloors().getFirst().getId();
	}

	@Test
	void buildingsComeWithTheirFloorsLowestFirst() throws Exception {
		mvc.perform(get("/api/buildings"))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.length()").value(6))
			.andExpect(jsonPath("$[0].name").value("Euralille Tower"))
			.andExpect(jsonPath("$[0].kind").value("TOWER"))
			.andExpect(jsonPath("$[0].mapX").value(17))
			.andExpect(jsonPath("$[0].floors.length()").value(5))
			.andExpect(jsonPath("$[0].floors[0].level").value(1))
			.andExpect(jsonPath("$[0].floors[4].level").value(5))
			.andExpect(jsonPath("$[0].floors[0].spaces").value(10))
			.andExpect(jsonPath("$[0].floors[0].available").doesNotExist());
	}

	@Test
	void floorSpacesListRoomsThenDesks() throws Exception {
		mvc.perform(get("/api/floors/" + euralilleFloor1() + "/spaces"))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.length()").value(10))
			.andExpect(jsonPath("$[0].name").value("Agora"))
			.andExpect(jsonPath("$[0].type").value("ROOM"))
			.andExpect(jsonPath("$[0].capacity").value(12))
			.andExpect(jsonPath("$[2].name").value("D-101"))
			.andExpect(jsonPath("$[2].type").value("DESK"))
			.andExpect(jsonPath("$[2].capacity").doesNotExist())
			.andExpect(jsonPath("$[2].hasSensor").value(true));
	}

	@Test
	void anUnknownFloorIsNotFound() throws Exception {
		mvc.perform(get("/api/floors/999999/spaces"))
			.andExpect(status().isNotFound())
			.andExpect(jsonPath("$.message").value("Floor 999999 not found."));
	}

	@Test
	void everySpaceCanBeListedForTheBookingForm() throws Exception {
		mvc.perform(get("/api/spaces"))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.length()").value(309))
			.andExpect(jsonPath("$[0].building").value("Euralille Tower"))
			.andExpect(jsonPath("$[0].floor").value("Floor 1"));
	}

	@Test
	void anyoneCanReadTheSiteEvenWithABadToken() throws Exception {
		mvc.perform(get("/api/buildings").header("Authorization", "Bearer expired.or.bad")).andExpect(status().isOk());
		mvc.perform(get("/api/floors/" + euralilleFloor1() + "/spaces").header("Authorization", "Bearer expired.or.bad"))
			.andExpect(status().isOk());
	}

}
