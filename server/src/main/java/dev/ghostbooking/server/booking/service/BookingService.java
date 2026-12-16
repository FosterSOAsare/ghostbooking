package dev.ghostbooking.server.booking.service;

import java.sql.SQLException;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import dev.ghostbooking.server.auth.exception.AccountNotFoundException;
import dev.ghostbooking.server.booking.dto.BookingRequest;
import dev.ghostbooking.server.booking.dto.BookingResponse;
import dev.ghostbooking.server.booking.entity.Booking;
import dev.ghostbooking.server.booking.event.BookingChanged;
import dev.ghostbooking.server.booking.repository.BookingRepository;
import dev.ghostbooking.server.building.repository.SpaceRepository;
import dev.ghostbooking.server.common.exception.ApiException;
import dev.ghostbooking.server.common.exception.NotFoundException;
import dev.ghostbooking.server.sensor.dto.UplinkResponse;
import dev.ghostbooking.server.user.repository.AppUserRepository;

@Service
public class BookingService {

	/** Check-in opens at the start and closes this long after. */
	static final Duration CHECK_IN_WINDOW = Duration.ofMinutes(15);

	/** A sensor has to see nobody for this long before the booking ends, so a break doesn't lose the space. */
	static final Duration AWAY_LIMIT = Duration.ofMinutes(15);

	/** PostgreSQL's exclusion_violation: booking_no_overlap in V1. */
	private static final String OVERLAP = "23P01";

	/** PostgreSQL's unique_violation: booking_one_active_per_space_a_day in V5. */
	private static final String DUPLICATE = "23505";

	private final BookingRepository bookings;

	private final SpaceRepository spaces;

	private final AppUserRepository users;

	private final ApplicationEventPublisher events;

	private final Clock clock;

	private final DateTimeFormatter time;

	public BookingService(BookingRepository bookings, SpaceRepository spaces, AppUserRepository users,
			ApplicationEventPublisher events, Clock clock) {
		this.bookings = bookings;
		this.spaces = spaces;
		this.users = users;
		this.events = events;
		this.clock = clock;
		this.time = DateTimeFormatter.ofPattern("HH:mm").withZone(clock.getZone());
	}

	/** Everyone's active bookings today, earliest first. */
	@Transactional(readOnly = true)
	public List<BookingResponse> today() {
		LocalDate today = LocalDate.now(clock);
		Instant from = today.atStartOfDay(clock.getZone()).toInstant();
		Instant to = today.plusDays(1).atStartOfDay(clock.getZone()).toInstant();
		return bookings.findAllOverlapping(BookingRepository.ACTIVE, from, to)
			.stream()
			.map(BookingResponse::from)
			.toList();
	}

	@Transactional
	public BookingResponse create(String username, BookingRequest request) {
		// Check timing for endat and startAt to make sure they are valid and in the future
		if (!request.endAt().isAfter(request.startAt())) {
			throw new ApiException(HttpStatus.BAD_REQUEST, "End must be after start.");
		}
		if (!request.endAt().isAfter(clock.instant())) {
			throw new ApiException(HttpStatus.BAD_REQUEST, "This time has already passed.");
		}
		// fetch and lock the space to make sure it exists  and is not being changed by another transaction at the same time
		var space = spaces.findForBooking(request.spaceId())
			.orElseThrow(() -> new NotFoundException("Space", request.spaceId()));
		var user = users.findByUsername(username).orElseThrow(AccountNotFoundException::new);

		Booking booking;
		try {
			booking = bookings.saveAndFlush(new Booking(space, user, request.startAt(), request.endAt()));
		}
		catch (DataIntegrityViolationException ex) {
			if (hasSqlState(ex, OVERLAP)) {
				throw new ApiException(HttpStatus.CONFLICT,
						"Someone already booked " + space.getName() + " for part of that time.");
			}
			if (hasSqlState(ex, DUPLICATE)) {
				throw new ApiException(HttpStatus.CONFLICT,
						"You already have a booking of " + space.getName() + " that day.");
			}
			throw ex;
		}
		publishChange(booking);
		return BookingResponse.from(booking);
	}

	/** Only a booking nobody has checked in to yet. It is deleted: it never happened. */
	@Transactional
	public void cancel(String username, Long id) {
		Booking booking = own(username, id);
		if (booking.getStatus() != Booking.Status.BOOKED) {
			throw new ApiException(HttpStatus.CONFLICT, "Only a booking you have not checked in to can be cancelled.");
		}
		bookings.delete(booking);
		publishChange(booking);
	}

	/** Checking in from the app counts as a QR check-in: the person says they are there. */
	@Transactional
	public BookingResponse checkIn(String username, Long id) {
		Booking booking = own(username, id);
		if (booking.getStatus() != Booking.Status.BOOKED) {
			throw new ApiException(HttpStatus.CONFLICT, "This booking is already checked in or over.");
		}
		Instant now = clock.instant();
		if (now.isBefore(booking.getStartAt())) {
			throw new ApiException(HttpStatus.CONFLICT,
					"Check-in opens at " + time.format(booking.getStartAt()) + ".");
		}
		Instant closes = booking.getStartAt().plus(CHECK_IN_WINDOW);
		if (!now.isBefore(closes)) {
			throw new ApiException(HttpStatus.CONFLICT, "Check-in closed at " + time.format(closes) + ".");
		}
		booking.checkIn(now, Booking.CheckInSource.QR);
		publishChange(booking);
		return BookingResponse.from(booking);
	}

	@Transactional
	public BookingResponse checkOut(String username, Long id) {
		Booking booking = own(username, id);
		if (booking.getStatus() != Booking.Status.CHECKED_IN) {
			throw new ApiException(HttpStatus.CONFLICT, "Only a checked-in booking can be checked out.");
		}
		booking.end(clock.instant());
		publishChange(booking);
		return BookingResponse.from(booking);
	}

	/**
	 * What a space's sensor sees: someone arriving checks in the booking happening now. Leaving starts the 15 minutes after
	 * which it ends.
	 */
	@Transactional
	public UplinkResponse.Result applyReading(Long spaceId, boolean occupied) {
		Instant now = clock.instant();
		Booking booking = bookings.findNow(spaceId, BookingRepository.ACTIVE, now).orElse(null);
		if (booking == null) {
			return UplinkResponse.Result.NO_BOOKING;
		}
		if (booking.getStatus() == Booking.Status.CHECKED_IN) {
			return applyPresence(booking, occupied, now);
		}
		if (!occupied) {
			return UplinkResponse.Result.NOT_ARRIVED;
		}
		if (!now.isBefore(booking.getStartAt().plus(CHECK_IN_WINDOW))) {
			return UplinkResponse.Result.TOO_LATE;
		}
		booking.checkIn(now, Booking.CheckInSource.SENSOR);
		publishChange(booking);
		return UplinkResponse.Result.CHECKED_IN;
	}

	/**
	 * Releases ghost bookings, freeing their spaces: nobody checked in within 15 minutes of the start. Bookings start on
	 * the quarter hour, so that is when check-in closes; one second past it, so it has surely closed.
	 */
	@Scheduled(cron = "1 0/15 * * * *")
	@Transactional
	public void releaseMissed() {
		Instant now = clock.instant();
		for (Booking booking : bookings.findMissed(now.minus(CHECK_IN_WINDOW))) {
			booking.release(now);
			publishChange(booking);
		}
	}

	/** Ends checked-in bookings whose time is over, so the person can book the space again. */
	@Scheduled(cron = "1 0/15 * * * *")
	@Transactional
	public void endFinished() {
		for (Booking booking : bookings.findFinished(clock.instant())) {
			booking.end(booking.getEndAt());
			publishChange(booking);
		}
	}

	/** Ends bookings whose person left 15 minutes ago and didn't come back. Every minute, as people leave at any time. */
	@Scheduled(cron = "0 * * * * *")
	@Transactional
	public void endAbandoned() {
		Instant now = clock.instant();
		for (Booking booking : bookings.findAbandoned(now.minus(AWAY_LIMIT))) {
			booking.end(now);
			publishChange(booking);
		}
	}

	/** Only the first "nobody there" counts: sensors repeat themselves, and that must not restart the 15 minutes. */
	private UplinkResponse.Result applyPresence(Booking booking, boolean occupied, Instant now) {
		boolean away = booking.getAwaySince() != null;
		if (occupied && away) {
			booking.comeBack();
			publishChange(booking);
		}
		else if (!occupied && !away) {
			booking.leave(now);
			publishChange(booking);
		}
		return occupied ? UplinkResponse.Result.STILL_THERE : UplinkResponse.Result.AWAY;
	}

	private Booking own(String username, Long id) {
		Booking booking = bookings.findWithDetails(id).orElseThrow(() -> new NotFoundException("Booking", id));
		if (!booking.getUser().getUsername().equals(username)) {
			throw new ApiException(HttpStatus.FORBIDDEN, "This is not your booking.");
		}
		return booking;
	}

	/** StreamService sends it to the clients once the transaction commits. */
	private void publishChange(Booking booking) {
		events.publishEvent(new BookingChanged(booking.getId(), booking.getSpace().getId()));
	}

	private static boolean hasSqlState(Throwable ex, String state) {
		for (Throwable t = ex; t != null; t = t.getCause()) {
			if (t instanceof SQLException sql && state.equals(sql.getSQLState())) {
				return true;
			}
		}
		return false;
	}

}
