package dev.ghostbooking.server.booking.event;

/** A booking was made, cancelled, checked in or ended. */
public record BookingChanged(Long bookingId, Long spaceId) {
}
