package dev.ghostbooking.server.building.service;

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
import dev.ghostbooking.server.building.dto.SpaceResponse;
import dev.ghostbooking.server.building.dto.SpaceResponse.Status;
import dev.ghostbooking.server.building.dto.SpaceStatsResponse;
import dev.ghostbooking.server.building.entity.Space;
import dev.ghostbooking.server.building.repository.BuildingRepository;
import dev.ghostbooking.server.building.repository.SpaceRepository;
import dev.ghostbooking.server.user.repository.AppUserRepository;

/** My spaces, at 12:05 on a day in 2020, when the app has no bookings of its own. Each test is rolled back. */
@SpringBootTest
@Transactional
class SiteServiceTests {

	private static final ZoneId PARIS = ZoneId.of("Europe/Paris");

	@Autowired
	BuildingRepository buildings;

	@Autowired
	SpaceRepository spaces;

	@Autowired
	BookingRepository bookings;

	@Autowired
	AppUserRepository users;

	private SiteService service;

	private List<Space> site;

	@BeforeEach
	void setUp() {
		service = new SiteService(buildings, spaces, bookings, Clock.fixed(at("12:05"), PARIS));
		site = spaces.findAllWithPlace();
	}

	private static Instant at(String time) {
		return ZonedDateTime.parse("2020-01-15T" + time + ":00+01:00[Europe/Paris]").toInstant();
	}

	private Booking book(String username, int space, String from, String to) {
		return bookings
			.save(new Booking(site.get(space), users.findByUsername(username).orElseThrow(), at(from), at(to)));
	}

	private List<SpaceResponse> leasSpaces(Status status) {
		return service.getUserSpacesWithStatus("lea", status, 0, 20).spaces();
	}

	@Test
	void mySpacesAreOnlyTheOnesIBookedTodayEarliestFirst() {
		Booking later = book("lea", 0, "15:00", "16:00");
		Booking now = book("lea", 1, "12:00", "13:00");
		book("hugo", 2, "12:00", "13:00");
		book("lea", 3, "10:00", "11:00").release(at("10:15"));

		List<SpaceResponse> mine = leasSpaces(null);

		assertThat(mine).extracting(SpaceResponse::id).containsExactly(site.get(1).getId(), site.get(0).getId());
		assertThat(mine).extracting(space -> space.yourBooking().id()).containsExactly(now.getId(), later.getId());
	}

	@Test
	void mySpacesCanBeFilteredByTheirStatusNow() {
		book("lea", 0, "15:00", "16:00");
		book("lea", 1, "12:00", "13:00");
		book("lea", 2, "12:00", "13:00").checkIn(at("12:01"), Booking.CheckInSource.QR);

		assertThat(leasSpaces(Status.AVAILABLE)).extracting(SpaceResponse::id).containsExactly(site.get(0).getId());
		assertThat(leasSpaces(Status.BOOKED)).extracting(SpaceResponse::id).containsExactly(site.get(1).getId());
		assertThat(leasSpaces(Status.CHECKED_IN)).extracting(SpaceResponse::id).containsExactly(site.get(2).getId());
		assertThat(service.getUserSpaceStats("lea")).isEqualTo(new SpaceStatsResponse(3, 1, 1, 1));
	}

	@Test
	void theStatusIsTheSpacesNotOnlyMine() {
		book("lea", 0, "15:00", "16:00");
		book("hugo", 0, "12:00", "13:00");

		assertThat(leasSpaces(null)).extracting(SpaceResponse::status).containsExactly(Status.BOOKED);
	}

}
