package dev.ghostbooking.server.stats.service;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import dev.ghostbooking.server.booking.entity.Booking;
import dev.ghostbooking.server.booking.repository.BookingRepository;
import dev.ghostbooking.server.building.dto.BuildingStatsResponse;
import dev.ghostbooking.server.building.entity.Space;
import dev.ghostbooking.server.building.repository.BuildingRepository;
import dev.ghostbooking.server.building.repository.SpaceRepository;
import dev.ghostbooking.server.building.service.SiteService;
import dev.ghostbooking.server.sensor.repository.SensorRepository;
import dev.ghostbooking.server.stats.dto.StatsResponse;
import dev.ghostbooking.server.stats.dto.StatsResponse.BookingStats;
import dev.ghostbooking.server.stats.dto.StatsResponse.DaySlot;
import dev.ghostbooking.server.user.repository.AppUserRepository;

/** It is 12:05 on a day in 2020, when the app has no bookings of its own. Each test is rolled back. */
@SpringBootTest
@Transactional
class StatsServiceTests {

	private static final ZoneId PARIS = ZoneId.of("Europe/Paris");

	private static final Instant NOW = at("12:05");

	@Autowired
	BookingRepository bookings;

	@Autowired
	SensorRepository sensors;

	@Autowired
	BuildingRepository buildings;

	@Autowired
	SpaceRepository spaces;

	@Autowired
	AppUserRepository users;

	private StatsService service;

	/** Euralille Tower's first, in order. */
	private List<Space> euralille;

	@BeforeEach
	void setUp() {
		Clock clock = Clock.fixed(NOW, PARIS);
		service = new StatsService(bookings, sensors, new SiteService(buildings, spaces, bookings, clock), clock);
		euralille = spaces.findAllWithPlace().subList(0, 10);
	}

	private static Instant at(String time) {
		return ZonedDateTime.parse("2020-01-15T" + time + ":00+01:00[Europe/Paris]").toInstant();
	}

	private Booking book(int space, String from, String to) {
		return bookings.save(new Booking(euralille.get(space), users.findByUsername("lea").orElseThrow(), at(from), at(to)));
	}

	private Booking checkedIn(int space, String from, String to) {
		Booking booking = book(space, from, to);
		booking.checkIn(at(from), Booking.CheckInSource.SENSOR);
		return booking;
	}

	private long spacesAt(StatsResponse stats, String time) {
		return stats.day().stream().filter(slot -> slot.time().equals(time)).findFirst().orElseThrow().spaces();
	}

	@Test
	void aDayWithNoBookingsIsAllZeros() {
		StatsResponse stats = service.getStats(1);

		assertThat(stats.bookings()).isEqualTo(new BookingStats(0, 0, 0, 0));
		assertThat(stats.day()).extracting(DaySlot::spaces).containsOnly(0L);
		assertThat(stats.buildings()).hasSize(6);
		assertThat(stats.buildings().getFirst().available()).isEqualTo(78);
		assertThat(stats.sensors()).isEqualTo(231);
	}

	@Test
	void eachBookingIsCountedOnceByWhatHappenedToIt() {
		checkedIn(0, "12:00", "13:00");
		checkedIn(1, "09:00", "11:00").end(at("10:00"));
		book(2, "10:00", "11:00").release(at("10:15"));
		book(3, "12:00", "13:00");
		book(4, "15:00", "16:00");

		assertThat(service.getStats(1).bookings()).isEqualTo(new BookingStats(2, 1, 1, 1));
	}

	@Test
	void onlyBookingsStartingTodayAreCounted() {
		Space space = euralille.getFirst();
		var lea = users.findByUsername("lea").orElseThrow();
		bookings.save(new Booking(space, lea, at("10:00").minusSeconds(86_400), at("11:00").minusSeconds(86_400)));
		bookings.save(new Booking(space, lea, at("10:00").plusSeconds(86_400), at("11:00").plusSeconds(86_400)));

		assertThat(service.getStats(1).bookings()).isEqualTo(new BookingStats(0, 0, 0, 0));
	}

	@Test
	void buildingsCountTheirSpacesByStatusNow() {
		checkedIn(0, "12:00", "13:00");
		book(1, "12:00", "13:00");
		// Taken from the slot before, like on the map.
		book(2, "12:15", "13:00");
		// Free now: later, over, and released.
		book(3, "12:30", "13:00");
		checkedIn(4, "09:00", "10:00");
		book(5, "11:45", "13:00").release(at("12:00"));

		List<BuildingStatsResponse> stats = service.getStats(1).buildings();

		assertThat(stats.getFirst().name()).isEqualTo("Euralille Tower");
		assertThat(stats.getFirst().checkedIn()).isEqualTo(1);
		assertThat(stats.getFirst().booked()).isEqualTo(2);
		assertThat(stats.getFirst().available()).isEqualTo(75);
		assertThat(stats.subList(1, 6)).allMatch(b -> b.booked() == 0 && b.checkedIn() == 0);
	}

	@Test
	void theDayGoesFromEightToEightByQuarterHour() {
		List<DaySlot> day = service.getStats(1).day();

		assertThat(day).hasSize(49);
		assertThat(day.get(1).time()).isEqualTo("08:15");
		assertThat(day.getFirst().time()).isEqualTo("08:00");
		assertThat(day.getLast().time()).isEqualTo("20:00");
	}

	@Test
	void aBookingHoldsItsSpaceUntilItEndsOrIsReleased() {
		checkedIn(0, "09:00", "10:00");
		checkedIn(1, "14:00", "16:00").end(at("15:00"));
		// The release job runs a second after the quarter hour.
		book(2, "17:00", "18:00").release(at("17:15").plusSeconds(1));

		StatsResponse stats = service.getStats(1);

		assertThat(spacesAt(stats, "08:45")).isZero();
		assertThat(spacesAt(stats, "09:00")).isEqualTo(1);
		assertThat(spacesAt(stats, "09:45")).isEqualTo(1);
		assertThat(spacesAt(stats, "10:00")).isZero();
		assertThat(spacesAt(stats, "14:45")).isEqualTo(1);
		assertThat(spacesAt(stats, "15:00")).isZero();
		assertThat(spacesAt(stats, "17:00")).isEqualTo(1);
		assertThat(spacesAt(stats, "17:15")).isZero();
	}

}
