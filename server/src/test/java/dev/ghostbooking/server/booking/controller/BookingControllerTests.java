package dev.ghostbooking.server.booking.controller;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

import dev.ghostbooking.server.booking.repository.BookingRepository;
import dev.ghostbooking.server.building.repository.SpaceRepository;

/** Runs against the local database; each test is rolled back. */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class BookingControllerTests {

	@Autowired
	MockMvc mvc;

	@Autowired
	SpaceRepository spaces;

	@Autowired
	BookingRepository bookings;

	private String tokenFor(String username) throws Exception {
		String body = mvc
			.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
				.content("{\"username\": \"" + username + "\", \"password\": \"password\"}"))
			.andReturn()
			.getResponse()
			.getContentAsString();
		return body.replaceAll(".*\"token\":\"([^\"]+)\".*", "$1");
	}

	/** A space nobody has booked in [from, to), so the tests don't clash with bookings made in the app. */
	private long freeSpace(Instant from, Instant to) {
		return spaces.findAll()
			.stream()
			.filter(s -> bookings.findOverlapping(List.of(s.getId()), BookingRepository.ACTIVE, from, to).isEmpty())
			.findFirst()
			.orElseThrow()
			.getId();
	}

	private ResultActions book(String token, long spaceId, Instant from, Instant to) throws Exception {
		return mvc.perform(post("/api/bookings").header("Authorization", "Bearer " + token)
			.contentType(MediaType.APPLICATION_JSON)
			.content("{\"spaceId\": %d, \"startAt\": \"%s\", \"endAt\": \"%s\"}".formatted(spaceId, from, to)));
	}

	private long id(ResultActions result) throws Exception {
		return Long.parseLong(result.andReturn().getResponse().getContentAsString().replaceAll("^\\{\"id\":(\\d+).*", "$1"));
	}

	private final Instant now = Instant.now().truncatedTo(ChronoUnit.MINUTES);

	@Test
	void onlyAdminsCanSeeEveryonesBookings() throws Exception {
		mvc.perform(get("/api/bookings")).andExpect(status().isUnauthorized());
		mvc.perform(get("/api/bookings").header("Authorization", "Bearer " + tokenFor("lea")))
			.andExpect(status().isForbidden());
		mvc.perform(get("/api/bookings").header("Authorization", "Bearer " + tokenFor("admin")))
			.andExpect(status().isOk());
	}

	@Test
	void bookingNeedsSignIn() throws Exception {
		mvc.perform(post("/api/bookings").contentType(MediaType.APPLICATION_JSON).content("{}"))
			.andExpect(status().isUnauthorized());
	}

	@Test
	void bookingASpaceThatIsTakenIsAConflict() throws Exception {
		Instant from = now.plus(Duration.ofHours(1));
		Instant to = from.plus(Duration.ofHours(1));
		long space = freeSpace(from, to.plus(Duration.ofMinutes(30)));

		book(tokenFor("lea"), space, from, to).andExpect(status().isCreated())
			.andExpect(jsonPath("$.username").value("lea"))
			.andExpect(jsonPath("$.status").value("BOOKED"));
		// Last: the failed insert aborts the test's transaction.
		book(tokenFor("hugo"), space, from.plus(Duration.ofMinutes(30)), to.plus(Duration.ofMinutes(30)))
			.andExpect(status().isConflict())
			.andExpect(jsonPath("$.message").value(org.hamcrest.Matchers.startsWith("Someone already booked")));
	}

	@Test
	void aBookingCanStartWhenThePreviousOneEnds() throws Exception {
		Instant from = now.plus(Duration.ofHours(1));
		Instant middle = from.plus(Duration.ofHours(1));
		Instant to = middle.plus(Duration.ofHours(1));
		long space = freeSpace(from, to);

		book(tokenFor("lea"), space, from, middle).andExpect(status().isCreated());
		book(tokenFor("hugo"), space, middle, to).andExpect(status().isCreated());
	}

	@Test
	void bookingRejectsAnEndBeforeTheStart() throws Exception {
		Instant from = now.plus(Duration.ofHours(2));
		book(tokenFor("lea"), freeSpace(from, from.plus(Duration.ofHours(1))), from, from.minus(Duration.ofHours(1)))
			.andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.message").value("End must be after start."));
	}

	@Test
	void onlyTheOwnerCanCancel() throws Exception {
		Instant from = now.plus(Duration.ofHours(1));
		Instant to = from.plus(Duration.ofHours(1));
		long booking = id(book(tokenFor("lea"), freeSpace(from, to), from, to));

		mvc.perform(delete("/api/bookings/" + booking).header("Authorization", "Bearer " + tokenFor("hugo")))
			.andExpect(status().isForbidden())
			.andExpect(jsonPath("$.message").value("This is not your booking."));
		mvc.perform(delete("/api/bookings/" + booking).header("Authorization", "Bearer " + tokenFor("lea")))
			.andExpect(status().isNoContent());
	}

	@Test
	void aCancelledSpaceCanBeBookedAgainTheSameDay() throws Exception {
		Instant from = now.plus(Duration.ofHours(1));
		Instant to = from.plus(Duration.ofHours(1));
		// Free the days around too: lea may have booked it at another time today, and can only do so once.
		long space = freeSpace(from.minus(Duration.ofDays(1)), to.plus(Duration.ofDays(1)));
		String lea = tokenFor("lea");
		long booking = id(book(lea, space, from, to).andExpect(status().isCreated()));

		mvc.perform(delete("/api/bookings/" + booking).header("Authorization", "Bearer " + lea))
			.andExpect(status().isNoContent());
		// The requests share the test's transaction, so the delete isn't sent by a commit as it is in the app.
		bookings.flush();

		book(lea, space, from, to).andExpect(status().isCreated());
	}

	@Test
	void aPersonCanHaveOneActiveBookingOfASpaceADay() throws Exception {
		// Far ahead, so the whole day is free and the hour the test runs at doesn't matter.
		Instant morning = Instant.parse("2040-01-16T09:00:00Z");
		Instant afternoon = Instant.parse("2040-01-16T14:00:00Z");
		Duration hour = Duration.ofHours(1);
		long space = freeSpace(morning, afternoon);
		String lea = tokenFor("lea");

		book(lea, space, morning, morning.plus(hour)).andExpect(status().isCreated());
		// Someone else that day, and the same person the next day, are fine.
		book(tokenFor("hugo"), space, afternoon, afternoon.plus(hour)).andExpect(status().isCreated());
		book(lea, space, morning.plus(Duration.ofDays(1)), morning.plus(Duration.ofDays(1)).plus(hour))
			.andExpect(status().isCreated());
		// Last: the failed insert aborts the test's transaction.
		book(lea, space, afternoon.plus(hour), afternoon.plus(hour).plus(hour)).andExpect(status().isConflict())
			.andExpect(jsonPath("$.message").value(org.hamcrest.Matchers.startsWith("You already have a booking of")));
	}

	@Test
	void aSpaceCanBeBookedAgainAfterCheckingOut() throws Exception {
		Instant from = now.minus(Duration.ofMinutes(5));
		Instant to = now.plus(Duration.ofHours(1));
		long space = freeSpace(from, to);
		String lea = tokenFor("lea");
		String booking = "/api/bookings/" + id(book(lea, space, from, to));
		mvc.perform(post(booking + "/check-in").header("Authorization", "Bearer " + lea)).andExpect(status().isOk());
		mvc.perform(post(booking + "/check-out").header("Authorization", "Bearer " + lea)).andExpect(status().isOk());
		// The requests share the test's transaction, so the check-out isn't sent by a commit as it is in the app.
		bookings.flush();

		book(lea, space, from, to).andExpect(status().isCreated());
	}

	@Test
	void checkInOpensAtTheStart() throws Exception {
		Instant from = now.plus(Duration.ofHours(1));
		Instant to = from.plus(Duration.ofHours(1));
		String lea = tokenFor("lea");
		long booking = id(book(lea, freeSpace(from, to), from, to));

		mvc.perform(post("/api/bookings/" + booking + "/check-in").header("Authorization", "Bearer " + lea))
			.andExpect(status().isConflict())
			.andExpect(jsonPath("$.message").value(org.hamcrest.Matchers.startsWith("Check-in opens at")));
	}

	@Test
	void checkInThenCheckOut() throws Exception {
		Instant from = now.minus(Duration.ofMinutes(5));
		Instant to = now.plus(Duration.ofHours(1));
		String lea = tokenFor("lea");
		long booking = id(book(lea, freeSpace(from, to), from, to));

		mvc.perform(post("/api/bookings/" + booking + "/check-in").header("Authorization", "Bearer " + lea))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.status").value("CHECKED_IN"))
			.andExpect(jsonPath("$.checkInSource").value("QR"));
		mvc.perform(post("/api/bookings/" + booking + "/check-out").header("Authorization", "Bearer " + lea))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.status").value("ENDED"));
	}

}
