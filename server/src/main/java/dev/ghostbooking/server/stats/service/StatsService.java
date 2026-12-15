package dev.ghostbooking.server.stats.service;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.stream.Stream;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import dev.ghostbooking.server.booking.entity.Booking;
import dev.ghostbooking.server.booking.repository.BookingRepository;
import dev.ghostbooking.server.building.service.SiteService;
import dev.ghostbooking.server.sensor.repository.SensorRepository;
import dev.ghostbooking.server.stats.dto.StatsResponse;

@Service
@Transactional(readOnly = true)
public class StatsService {

	/** The day the booking form offers. */
	private static final LocalTime DAY_START = LocalTime.of(8, 0);

	private static final LocalTime DAY_END = LocalTime.of(20, 0);

	private final BookingRepository bookings;

	private final SensorRepository sensors;

	private final SiteService site;

	private final Clock clock;

	public StatsService(BookingRepository bookings, SensorRepository sensors, SiteService site, Clock clock) {
		this.bookings = bookings;
		this.sensors = sensors;
		this.site = site;
		this.clock = clock;
	}

	public StatsResponse getStats(int days) {
		LocalDate today = LocalDate.now(clock);
		Instant todayStart = today.atStartOfDay(clock.getZone()).toInstant();
		List<Booking> periodBookings = bookings.findStartingBetween(
				today.minusDays(days - 1).atStartOfDay(clock.getZone()).toInstant(),
				today.plusDays(1).atStartOfDay(clock.getZone()).toInstant());
		List<Booking> todaysBookings = periodBookings.stream().filter(b -> !b.getStartAt().isBefore(todayStart)).toList();

		return new StatsResponse(toBookingStats(periodBookings), site.getBuildingStats(), sensors.count(),
				toDay(todaysBookings, today));
	}

	private StatsResponse.BookingStats toBookingStats(List<Booking> periodBookings) {
		Instant now = clock.instant();
		long checkedIn = 0;
		long released = 0;
		long waiting = 0;
		long later = 0;
		for (Booking booking : periodBookings) {
			switch (booking.getStatus()) {
				case CHECKED_IN, ENDED -> checkedIn++;
				case RELEASED -> released++;
				case BOOKED -> {
					if (booking.getStartAt().isAfter(now)) {
						later++;
					}
					else {
						waiting++;
					}
				}
			}
		}
		return new StatsResponse.BookingStats(checkedIn, released, waiting, later);
	}

	/** Every quarter hour of the day. A booking holds its space until it was released or ended, if that came early. */
	private List<StatsResponse.DaySlot> toDay(List<Booking> todaysBookings, LocalDate today) {
		return Stream.iterate(DAY_START, time -> !time.isAfter(DAY_END), time -> time.plusMinutes(15)).map(time -> {
			Instant at = today.atTime(time).atZone(clock.getZone()).toInstant();
			long held = todaysBookings.stream()
				.filter(b -> !b.getStartAt().isAfter(at) && heldUntil(b).isAfter(at))
				.count();
			return new StatsResponse.DaySlot(time.toString(), held);
		}).toList();
	}

	// To the minute: a release comes a second after the quarter hour, which would count as holding that slot too.
	private static Instant heldUntil(Booking booking) {
		return booking.getEndedAt() == null ? booking.getEndAt() : booking.getEndedAt().truncatedTo(ChronoUnit.MINUTES);
	}

}
