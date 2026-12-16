package dev.ghostbooking.server.booking.dto;

import java.time.Instant;

import dev.ghostbooking.server.booking.entity.Booking;
import dev.ghostbooking.server.building.entity.Space;

public record BookingResponse(Long id, Long spaceId, String spaceName, Space.Type spaceType, String building,
		String floor, String username, Instant startAt, Instant endAt, Booking.Status status, Instant checkedInAt,
		Booking.CheckInSource checkInSource, Instant awaySince) {

	/** Needs the space, its floor and building, and the user loaded. */
	public static BookingResponse from(Booking booking) {
		var space = booking.getSpace();
		var floor = space.getFloor();
		return new BookingResponse(booking.getId(), space.getId(), space.getName(), space.getType(),
				floor.getBuilding().getName(), floor.getName(), booking.getUser().getUsername(), booking.getStartAt(),
				booking.getEndAt(), booking.getStatus(), booking.getCheckedInAt(), booking.getCheckInSource(),
				booking.getAwaySince());
	}

}
