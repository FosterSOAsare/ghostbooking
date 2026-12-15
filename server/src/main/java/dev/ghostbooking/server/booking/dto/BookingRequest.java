package dev.ghostbooking.server.booking.dto;

import java.time.Instant;

import jakarta.validation.constraints.NotNull;

public record BookingRequest(@NotNull(message = "Choose a space.") Long spaceId,
		@NotNull(message = "Choose a start time.") Instant startAt,
		@NotNull(message = "Choose an end time.") Instant endAt) {
}
