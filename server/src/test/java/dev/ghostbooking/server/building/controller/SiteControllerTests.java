package dev.ghostbooking.server.building.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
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
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import dev.ghostbooking.server.booking.entity.Booking;
import dev.ghostbooking.server.booking.repository.BookingRepository;
import dev.ghostbooking.server.building.dto.SpaceStatsResponse;
import dev.ghostbooking.server.building.entity.Building;
import dev.ghostbooking.server.building.entity.Floor;
import dev.ghostbooking.server.building.repository.BuildingRepository;
import dev.ghostbooking.server.building.repository.SpaceRepository;
import dev.ghostbooking.server.building.service.SiteService;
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

	@Autowired
	SiteService site;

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

	private String tokenFor(String username) throws Exception {
		String body = mvc
			.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
				.content("{\"username\": \"" + username + "\", \"password\": \"password\"}"))
			.andReturn()
			.getResponse()
			.getContentAsString();
		return body.replaceAll(".*\"token\":\"([^\"]+)\".*", "$1");
	}

	/** What a QR code opens: building id, floor level, space name. */
	private String checkInLink(Booking booking) {
		var space = booking.getSpace();
		var floor = space.getFloor();
		return "/api/check-in/" + floor.getBuilding().getId() + "/" + floor.getLevel() + "/" + space.getName();
	}

	@Test
	@Transactional
	void aQrCodeOpensTheSpaceWithYourOwnBooking() throws Exception {
		Booking booking = bookNow();

		mvc.perform(get(checkInLink(booking)).header("Authorization", "Bearer " + tokenFor("lea")))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.id").value(booking.getSpace().getId()))
			.andExpect(jsonPath("$.status").value("BOOKED"))
			.andExpect(jsonPath("$.yourBooking.id").value(booking.getId()));
		// Someone else sees that it is taken, but not by whom.
		mvc.perform(get(checkInLink(booking)).header("Authorization", "Bearer " + tokenFor("hugo")))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.status").value("BOOKED"))
			.andExpect(jsonPath("$.yourBooking").isEmpty())
			.andExpect(content().string(not(containsString("\"lea\""))));
	}

	@Test
	void aQrCodeNeedsSignInAndAKnownSpace() throws Exception {
		mvc.perform(get("/api/check-in/1/1/Agora")).andExpect(status().isUnauthorized());
		String lea = tokenFor("lea");
		for (String link : List.of("1/1/Nope", "1/99/Agora", "999999/1/Agora")) {
			mvc.perform(get("/api/check-in/" + link).header("Authorization", "Bearer " + lea))
				.andExpect(status().isNotFound());
		}
	}

	@Test
	@Transactional
	void mySpacesNeedSignInAndShowYourBooking() throws Exception {
		Booking booking = bookNow();
		String mine = "$.spaces[?(@.id == %d)].yourBooking.id".formatted(booking.getSpace().getId());

		for (String path : List.of("/api/spaces/status?mine=true", "/api/spaces/stats?mine=true")) {
			mvc.perform(get(path)).andExpect(status().isUnauthorized());
		}
		mvc.perform(get("/api/spaces/status?mine=true").header("Authorization", "Bearer " + tokenFor("lea")))
			.andExpect(status().isOk())
			.andExpect(jsonPath(mine).value(booking.getId().intValue()));
		mvc.perform(get("/api/spaces/status?mine=true").header("Authorization", "Bearer " + tokenFor("hugo")))
			.andExpect(jsonPath(mine).isEmpty());
	}

	/** Books the first space on the site that is free now, from 5 minutes ago to an hour from now. */
	private Booking bookNow() {
		Instant now = Instant.now().truncatedTo(ChronoUnit.MINUTES);
		return bookFirstFree("lea", now.minus(Duration.ofMinutes(5)), now.plus(Duration.ofHours(1)));
	}

	private Booking bookFirstFree(String username, Instant from, Instant to) {
		var space = spaces.findAllWithPlace()
			.stream()
			.filter(s -> bookings.findOverlapping(List.of(s.getId()), BookingRepository.ACTIVE, from, to).isEmpty())
			.findFirst()
			.orElseThrow();
		return bookings.saveAndFlush(new Booking(space, users.findByUsername(username).orElseThrow(), from, to));
	}

	/** The stats now. Tests compare before and after, as the app may have bookings of its own. */
	private SpaceStatsResponse stats() {
		return site.getSpaceStats();
	}

	@Test
	void spacesWithStatusComeAPageAtATime() throws Exception {
		mvc.perform(get("/api/spaces/status?size=2"))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.page").value(0))
			.andExpect(jsonPath("$.total").value(309))
			.andExpect(jsonPath("$.totalPages").value(155))
			.andExpect(jsonPath("$.spaces.length()").value(2))
			.andExpect(jsonPath("$.spaces[0].name").value("Agora"))
			.andExpect(jsonPath("$.spaces[0].buildingId").value(euralille().getId()))
			.andExpect(jsonPath("$.spaces[0].floorId").value(euralille().getFloors().getFirst().getId()))
			.andExpect(jsonPath("$.spaces[1].name").value("Bloom"));
		mvc.perform(get("/api/spaces/status?size=2&page=1"))
			.andExpect(jsonPath("$.page").value(1))
			.andExpect(jsonPath("$.spaces[0].name").value("D-101"));
		mvc.perform(get("/api/spaces/status?size=2&page=155"))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.spaces.length()").value(0));
	}

	@Test
	void pageAndSizeAreKeptInRange() throws Exception {
		mvc.perform(get("/api/spaces/status")).andExpect(jsonPath("$.spaces.length()").value(20));
		mvc.perform(get("/api/spaces/status?size=1000")).andExpect(jsonPath("$.spaces.length()").value(100));
		mvc.perform(get("/api/spaces/status?size=0")).andExpect(jsonPath("$.spaces.length()").value(1));
		mvc.perform(get("/api/spaces/status?page=-1"))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.page").value(0));
	}

	@Test
	@Transactional
	void spacesCanBeFilteredByTheirStatusNow() throws Exception {
		long booked = bookNow().getSpace().getId();
		Booking arrived = bookNow();
		arrived.checkIn(Instant.now(), Booking.CheckInSource.QR);
		bookings.saveAndFlush(arrived);
		long checkedIn = arrived.getSpace().getId();
		SpaceStatsResponse stats = stats();

		mvc.perform(get("/api/spaces/status?status=BOOKED&size=100"))
			.andExpect(jsonPath("$.total").value(stats.booked()))
			.andExpect(jsonPath("$.spaces[?(@.status != 'BOOKED')]").isEmpty())
			.andExpect(jsonPath("$.spaces[?(@.id == %d)]".formatted(booked)).isNotEmpty())
			.andExpect(jsonPath("$.spaces[?(@.id == %d)]".formatted(checkedIn)).isEmpty());
		mvc.perform(get("/api/spaces/status?status=CHECKED_IN&size=100"))
			.andExpect(jsonPath("$.total").value(stats.checkedIn()))
			.andExpect(jsonPath("$.spaces[?(@.status != 'CHECKED_IN')]").isEmpty())
			.andExpect(jsonPath("$.spaces[?(@.id == %d)]".formatted(checkedIn)).isNotEmpty());
		mvc.perform(get("/api/spaces/status?status=AVAILABLE&size=100"))
			.andExpect(jsonPath("$.total").value(stats.available()))
			.andExpect(jsonPath("$.spaces[?(@.status != 'AVAILABLE')]").isEmpty())
			.andExpect(jsonPath("$.spaces[?(@.id == %d)]".formatted(booked)).isEmpty());
	}

	@Test
	@Transactional
	void whoBookedIsNotShown() throws Exception {
		long space = bookNow().getSpace().getId();
		mvc.perform(get("/api/spaces/status?status=BOOKED&size=100"))
			.andExpect(content().string(not(containsString("\"lea\""))));
		mvc.perform(get("/api/spaces/" + space))
			.andExpect(jsonPath("$.taken").isNotEmpty())
			.andExpect(content().string(not(containsString("\"lea\""))));
	}

	@Test
	void anUnknownStatusIsABadRequest() throws Exception {
		mvc.perform(get("/api/spaces/status?status=NOPE")).andExpect(status().isBadRequest());
	}

	@Test
	@Transactional
	void statsCountASpaceOnceUnderItsStatusNow() throws Exception {
		SpaceStatsResponse before = stats();
		Booking booking = bookNow();

		mvc.perform(get("/api/spaces/stats"))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.all").value(309))
			.andExpect(jsonPath("$.available").value(before.available() - 1))
			.andExpect(jsonPath("$.booked").value(before.booked() + 1))
			.andExpect(jsonPath("$.checkedIn").value(before.checkedIn()));

		booking.checkIn(Instant.now(), Booking.CheckInSource.QR);
		bookings.saveAndFlush(booking);
		mvc.perform(get("/api/spaces/stats"))
			.andExpect(jsonPath("$.available").value(before.available() - 1))
			.andExpect(jsonPath("$.booked").value(before.booked()))
			.andExpect(jsonPath("$.checkedIn").value(before.checkedIn() + 1));
	}

	@Test
	@Transactional
	void aReleasedOrLaterBookingLeavesTheSpaceFreeNow() {
		SpaceStatsResponse before = stats();
		Booking noShow = bookNow();
		noShow.release(Instant.now());
		bookings.saveAndFlush(noShow);
		Instant later = Instant.now().truncatedTo(ChronoUnit.MINUTES).plus(Duration.ofHours(1));
		bookFirstFree("hugo", later, later.plus(Duration.ofHours(1)));

		assertThat(stats()).isEqualTo(before);
	}

}
