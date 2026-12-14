package dev.ghostbooking.server.building.controller;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.data.domain.Sort;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import dev.ghostbooking.server.booking.entity.Booking;
import dev.ghostbooking.server.booking.repository.BookingRepository;
import dev.ghostbooking.server.building.entity.Building;
import dev.ghostbooking.server.building.entity.Floor;
import dev.ghostbooking.server.building.repository.BuildingRepository;
import dev.ghostbooking.server.building.repository.SpaceRepository;
import dev.ghostbooking.server.user.repository.AppUserRepository;

/** Reads the seeded site (V2__seed_site.sql). */
@SpringBootTest
@AutoConfigureMockMvc
class SiteControllerTests {

	@Autowired
	MockMvc mvc;

	@Autowired
	BuildingRepository buildings;

	@Autowired
	SpaceRepository spaces;

	@Autowired
	BookingRepository bookings;

	@Autowired
	AppUserRepository users;

	@Autowired
	Clock clock;

	/** Euralille Tower and its Floor 1: rooms Agora and Bloom, desks D-101 to D-108. */
	private Building euralille() {
		return buildings.findWithFloors(buildings.findAll(Sort.by("id")).getFirst().getId()).orElseThrow();
	}

	private String floor1Spaces() {
		Building building = euralille();
		Floor floor = building.getFloors().getFirst();
		return "/api/buildings/" + building.getId() + "/floors/" + floor.getId() + "/spaces";
	}

	@Test
	void buildingsComeWithHowManyFloorsAndSpacesTheyHave() throws Exception {
		mvc.perform(get("/api/buildings"))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.length()").value(6))
			.andExpect(jsonPath("$[0].name").value("Euralille Tower"))
			.andExpect(jsonPath("$[0].kind").value("TOWER"))
			.andExpect(jsonPath("$[0].mapX").value(17))
			.andExpect(jsonPath("$[0].floors").value(5))
			.andExpect(jsonPath("$[0].spaces").value(78));
	}

	@Test
	void aBuildingComesWithItsFloorsLowestFirst() throws Exception {
		mvc.perform(get("/api/buildings/" + euralille().getId()))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.name").value("Euralille Tower"))
			.andExpect(jsonPath("$.floors.length()").value(5))
			.andExpect(jsonPath("$.floors[0].level").value(1))
			.andExpect(jsonPath("$.floors[4].level").value(5))
			.andExpect(jsonPath("$.floors[0].rooms").value(2))
			.andExpect(jsonPath("$.floors[0].desks").value(8));
	}

	@Test
	void anUnknownBuildingIsNotFound() throws Exception {
		mvc.perform(get("/api/buildings/999999"))
			.andExpect(status().isNotFound())
			.andExpect(jsonPath("$.message").value("Building 999999 not found."));
	}

	@Test
	void floorSpacesListRoomsThenDesksWithTheirSensor() throws Exception {
		mvc.perform(get(floor1Spaces()))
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
	@Transactional
	void aBookingHappeningNowShowsOnItsSpace() throws Exception {
		Instant now = Instant.now().truncatedTo(ChronoUnit.MINUTES);
		Instant from = now.minus(Duration.ofMinutes(5));
		Instant to = now.plus(Duration.ofHours(1));
		Floor floor = euralille().getFloors().getFirst();
		var space = spaces.findByFloor(euralille().getId(), floor.getId())
			.stream()
			.filter(s -> bookings.findOverlapping(List.of(s.getId()), BookingRepository.ACTIVE, from, to).isEmpty())
			.findFirst()
			.orElseThrow();
		bookings.saveAndFlush(new Booking(space, users.findByUsername("lea").orElseThrow(), from, to));

		mvc.perform(get(floor1Spaces()))
			.andExpect(jsonPath("$[?(@.id == %d)].status".formatted(space.getId())).value("BOOKED"))
			.andExpect(jsonPath("$[?(@.id == %d)].changesAt".formatted(space.getId())).value(to.toString()))
			.andExpect(jsonPath("$[?(@.id == %d)].description".formatted(space.getId()))
				.value("Free from " + DateTimeFormatter.ofPattern("HH:mm").format(to.atZone(clock.getZone()))))
			.andExpect(jsonPath("$[?(@.id == %d)].current".formatted(space.getId())).doesNotExist());
	}

	@Test
	void aFloorNotInThatBuildingHasNoSpaces() throws Exception {
		long otherBuilding = buildings.findAll(Sort.by("id")).get(1).getId();
		long floor = euralille().getFloors().getFirst().getId();
		mvc.perform(get("/api/buildings/" + otherBuilding + "/floors/" + floor + "/spaces"))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.length()").value(0));
		mvc.perform(get("/api/buildings/1/floors/999999/spaces"))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.length()").value(0));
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
		mvc.perform(get("/api/buildings/" + euralille().getId()).header("Authorization", "Bearer expired.or.bad"))
			.andExpect(status().isOk());
		mvc.perform(get(floor1Spaces()).header("Authorization", "Bearer expired.or.bad")).andExpect(status().isOk());
	}

}
