package dev.ghostbooking.server.booking.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import dev.ghostbooking.server.booking.dto.BookingRequest;
import dev.ghostbooking.server.booking.dto.BookingResponse;
import dev.ghostbooking.server.booking.service.BookingService;
import jakarta.validation.Valid;

/** Only an admin can see everyone's bookings; booking and changing your own needs a signed-in user. */
@RestController
@RequestMapping("/api/bookings")
public class BookingController {

	private final BookingService bookings;

	public BookingController(BookingService bookings) {
		this.bookings = bookings;
	}

	@GetMapping
	public List<BookingResponse> today() {
		return bookings.today();
	}

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public BookingResponse create(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody BookingRequest request) {
		return bookings.create(jwt.getSubject(), request);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void cancel(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
		bookings.cancel(jwt.getSubject(), id);
	}

	@PostMapping("/{id}/check-in")
	public BookingResponse checkIn(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
		return bookings.checkIn(jwt.getSubject(), id);
	}

	@PostMapping("/{id}/check-out")
	public BookingResponse checkOut(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
		return bookings.checkOut(jwt.getSubject(), id);
	}

}
