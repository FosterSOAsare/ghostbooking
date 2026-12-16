package dev.ghostbooking.server.sensor.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.contains;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Arrays;
import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

import dev.ghostbooking.server.booking.entity.Booking;
import dev.ghostbooking.server.booking.repository.BookingRepository;
import dev.ghostbooking.server.sensor.entity.Sensor;
import dev.ghostbooking.server.sensor.repository.SensorRepository;
import dev.ghostbooking.server.sensor.repository.UplinkRepository;
import dev.ghostbooking.server.user.repository.AppUserRepository;
import jakarta.persistence.EntityManager;

/** Runs against the local database and the seeded sensors; each test is rolled back. */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class SensorControllerTests {

	/** Above any counter a simulated reading has reached in the app. */
	private static final int F_CNT = 1_000_000;

	@Autowired
	MockMvc mvc;

	@Autowired
	SensorRepository sensors;

	@Autowired
	UplinkRepository uplinks;

	@Autowired
	BookingRepository bookings;

	@Autowired
	AppUserRepository users;

	@Autowired
	EntityManager entityManager;

	private final Instant now = Instant.now().truncatedTo(ChronoUnit.MINUTES);

	private String admin;

	/** On a space with no bookings around now, whatever their status, so the app's own don't get in the way. */
	private Sensor sensor;

	@BeforeEach
	void setUp() throws Exception {
		admin = tokenFor("admin");
		sensor = sensors.findAll()
			.stream()
			.filter(s -> bookings
				.findOverlapping(List.of(s.getSpace().getId()), Arrays.asList(Booking.Status.values()),
						now.minus(Duration.ofDays(1)), now.plus(Duration.ofDays(1)))
				.isEmpty())
			.findFirst()
			.orElseThrow();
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

	private Booking book(String username, int fromMinutes, int toMinutes) {
		return bookings.saveAndFlush(new Booking(sensor.getSpace(), users.findByUsername(username).orElseThrow(),
				now.plus(Duration.ofMinutes(fromMinutes)), now.plus(Duration.ofMinutes(toMinutes))));
	}

	private Booking checkedIn(String username, int fromMinutes, int toMinutes) {
		Booking booking = book(username, fromMinutes, toMinutes);
		booking.checkIn(booking.getStartAt(), Booking.CheckInSource.QR);
		return bookings.saveAndFlush(booking);
	}

	private ResultActions send(String token, String deviceId, int fCnt, boolean occupied) throws Exception {
		return mvc.perform(post("/api/admin/uplinks").header("Authorization", "Bearer " + token)
			.contentType(MediaType.APPLICATION_JSON)
			.content("""
					{"deviceId": "%s", "fCnt": %d, "gatewayId": "gw-1", "receivedAt": "%s",
					 "payload": {"occupied": %s, "battery": 80}, "rssi": -85, "snr": 7.5}
					""".formatted(deviceId, fCnt, now, occupied)));
	}

	private void expectResult(int fCnt, boolean occupied, String result) throws Exception {
		send(admin, sensor.getDeviceId(), fCnt, occupied).andExpect(status().isOk())
			.andExpect(jsonPath("$.result").value(result));
	}

	/** As saved in the database, not as left in memory. */
	private Booking saved(Booking booking) {
		entityManager.flush();
		entityManager.clear();
		return bookings.findById(booking.getId()).orElseThrow();
	}

	private ResultActions buildingSensors() throws Exception {
		long building = sensor.getSpace().getFloor().getBuilding().getId();
		return mvc.perform(get("/api/admin/buildings/" + building + "/sensors").header("Authorization", "Bearer " + admin))
			.andExpect(status().isOk());
	}

	@Test
	void onlyAdminsCanSeeSensorsOrSendReadings() throws Exception {
		Booking booking = book("hugo", -5, 60);
		String lea = tokenFor("lea");

		for (String path : List.of("/api/admin/buildings/1/sensors", "/api/admin/sensors/counts")) {
			mvc.perform(get(path)).andExpect(status().isUnauthorized());
			mvc.perform(get(path).header("Authorization", "Bearer " + lea)).andExpect(status().isForbidden());
		}
		mvc.perform(post("/api/admin/uplinks").contentType(MediaType.APPLICATION_JSON).content("{}"))
			.andExpect(status().isUnauthorized());
		send(lea, sensor.getDeviceId(), F_CNT, true).andExpect(status().isForbidden());
		assertThat(saved(booking).getStatus()).isEqualTo(Booking.Status.BOOKED);
	}

	@Test
	void aBuildingListsEverySensorFloorByFloor() throws Exception {
		mvc.perform(get("/api/admin/buildings/1/sensors").header("Authorization", "Bearer " + admin))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.length()").value(60))
			.andExpect(jsonPath("$[0].deviceId").value("room-sensor-agora"))
			.andExpect(jsonPath("$[0].spaceName").value("Agora"))
			.andExpect(jsonPath("$[0].spaceType").value("ROOM"))
			.andExpect(jsonPath("$[0].floor").value("Floor 1"))
			.andExpect(jsonPath("$[2].deviceId").value("desk-sensor-101"))
			.andExpect(jsonPath("$[59].floor").value("Floor 5"));
	}

	@Test
	void sensorsAreCountedPerBuilding() throws Exception {
		mvc.perform(get("/api/admin/sensors/counts").header("Authorization", "Bearer " + admin))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.length()").value(6))
			.andExpect(jsonPath("$['1']").value(60))
			.andExpect(jsonPath("$['6']").value(12));
	}

	@Test
	void aSensorComesWithItsSpacesBookingsNowAndLater() throws Exception {
		checkedIn("admin", -60, -30);
		book("hugo", 10, 20);
		book("lea", -5, 10);

		buildingSensors()
			.andExpect(jsonPath("$[?(@.deviceId == '%s')].bookings[*].username".formatted(sensor.getDeviceId()),
					contains("lea", "hugo")));
	}

	@Test
	void aSensorWithNoBookingsIsStillListed() throws Exception {
		buildingSensors()
			.andExpect(jsonPath("$[?(@.deviceId == '%s')]".formatted(sensor.getDeviceId())).isNotEmpty())
			.andExpect(jsonPath("$[?(@.deviceId == '%s')].bookings[*]".formatted(sensor.getDeviceId())).isEmpty());
	}

	@Test
	void aPersonArrivingChecksInTheBooking() throws Exception {
		Booking booking = book("lea", -5, 60);

		expectResult(F_CNT, true, "CHECKED_IN");

		Booking saved = saved(booking);
		assertThat(saved.getStatus()).isEqualTo(Booking.Status.CHECKED_IN);
		assertThat(saved.getCheckInSource()).isEqualTo(Booking.CheckInSource.SENSOR);
		assertThat(saved.getCheckedInAt()).isNotNull();
	}

	@Test
	void nobodyThereYetLeavesTheBookingWaiting() throws Exception {
		Booking booking = book("lea", -5, 60);

		expectResult(F_CNT, false, "NOT_ARRIVED");

		assertThat(saved(booking).getStatus()).isEqualTo(Booking.Status.BOOKED);
	}

	@Test
	void stillThereChangesNothing() throws Exception {
		Booking booking = checkedIn("lea", -5, 60);

		expectResult(F_CNT, true, "STILL_THERE");

		Booking saved = saved(booking);
		assertThat(saved.getStatus()).isEqualTo(Booking.Status.CHECKED_IN);
		assertThat(saved.getCheckInSource()).isEqualTo(Booking.CheckInSource.QR);
	}

	@Test
	void leavingKeepsTheBookingAndComingBackClearsIt() throws Exception {
		Booking booking = checkedIn("lea", -5, 60);

		expectResult(F_CNT, false, "AWAY");

		Booking away = saved(booking);
		assertThat(away.getStatus()).isEqualTo(Booking.Status.CHECKED_IN);
		assertThat(away.getAwaySince()).isNotNull();

		expectResult(F_CNT + 1, true, "STILL_THERE");
		assertThat(saved(booking).getAwaySince()).isNull();
	}

	@Test
	void arrivingAfterCheckInClosedIsTooLate() throws Exception {
		Booking booking = book("lea", -20, 60);

		expectResult(F_CNT, true, "TOO_LATE");

		assertThat(saved(booking).getStatus()).isEqualTo(Booking.Status.BOOKED);
	}

	@Test
	void arrivingBeforeTheStartDoesNotCheckIn() throws Exception {
		Booking booking = book("lea", 5, 60);

		expectResult(F_CNT, true, "NO_BOOKING");

		assertThat(saved(booking).getStatus()).isEqualTo(Booking.Status.BOOKED);
	}

	@Test
	void aDuplicateMessageIsIgnored() throws Exception {
		book("lea", -5, 60);
		expectResult(F_CNT, true, "CHECKED_IN");
		long stored = uplinks.count();

		expectResult(F_CNT, true, "DUPLICATE");

		assertThat(uplinks.count()).isEqualTo(stored);
	}

	@Test
	void anOlderMessageArrivingLateIsStoredButChangesNothing() throws Exception {
		Booking booking = book("lea", -5, 60);
		expectResult(F_CNT + 1, true, "CHECKED_IN");
		long stored = uplinks.count();

		expectResult(F_CNT, false, "OUT_OF_ORDER");

		assertThat(uplinks.count()).isEqualTo(stored + 1);
		assertThat(saved(booking).getStatus()).isEqualTo(Booking.Status.CHECKED_IN);
		Sensor saved = sensors.findById(sensor.getDeviceId()).orElseThrow();
		assertThat(saved.getLastFCnt()).isEqualTo(F_CNT + 1);
		assertThat(saved.getOccupied()).isTrue();
	}

	@Test
	void aSensorShowsItsLastReading() throws Exception {
		expectResult(F_CNT, true, "NO_BOOKING");

		String shown = "$[?(@.deviceId == '%s')]".formatted(sensor.getDeviceId());
		buildingSensors().andExpect(jsonPath(shown + ".occupied").value(true))
			.andExpect(jsonPath(shown + ".battery").value(80))
			.andExpect(jsonPath(shown + ".rssi").value(-85))
			.andExpect(jsonPath(shown + ".lastFCnt").value(F_CNT))
			.andExpect(jsonPath(shown + ".lastSeenAt").value(now.toString()));
	}

	@Test
	void anUnknownSensorIsNotFound() throws Exception {
		send(admin, "no-such-sensor", F_CNT, true).andExpect(status().isNotFound())
			.andExpect(jsonPath("$.message").value("Sensor no-such-sensor not found."));
	}

	@Test
	void anIncompleteMessageIsABadRequest() throws Exception {
		mvc.perform(post("/api/admin/uplinks").header("Authorization", "Bearer " + admin)
			.contentType(MediaType.APPLICATION_JSON)
			.content("""
					{"deviceId": "%s", "fCnt": 1, "gatewayId": "gw-1", "receivedAt": "%s"}
					""".formatted(sensor.getDeviceId(), now)))
			.andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.message").value("Payload is required."));
	}

}
