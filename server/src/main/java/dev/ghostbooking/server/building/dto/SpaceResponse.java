package dev.ghostbooking.server.building.dto;

import java.time.Instant;

import dev.ghostbooking.server.booking.entity.Booking;
import dev.ghostbooking.server.building.entity.Space;

/**
 * A space with its status now, for the floor plan and the bookings page. It is taken as soon as the next 15-minute
 * slot is. changesAt: for AVAILABLE, when the next booking starts (null if free for the rest of the day); otherwise when the
 * space is free again, after any back-to-back bookings. description says the same in words. 
 * . hasSensor is false for a space that uses QR check-in. yourBooking is only filled in for ?mine=true and the check-in page: the
 * signed-in user's own booking on it today (a person has at most one active booking of a space a day).
 */
public record SpaceResponse(Long id, String name, Space.Type type, Integer capacity, Long buildingId, String building,
		Long floorId, String floor, Status status, Instant changesAt, String description, boolean hasSensor,
		YourBooking yourBooking) {

	public enum Status {
		AVAILABLE, BOOKED, CHECKED_IN
	}

	public record YourBooking(Long id, Instant startAt, Instant endAt, Booking.Status status) {
	}

}
