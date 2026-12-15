package dev.ghostbooking.server.sensor.dto;

import java.time.Instant;
import java.util.List;

import dev.ghostbooking.server.booking.dto.BookingResponse;
import dev.ghostbooking.server.booking.entity.Booking;
import dev.ghostbooking.server.building.entity.Space;
import dev.ghostbooking.server.sensor.entity.Sensor;

/**
 * A sensor, the space it is on, and that space's bookings now and later today, earliest first. The readings are null
 * until its first uplink.
 */
public record SensorResponse(String deviceId, String spaceName, Space.Type spaceType, String floor, Integer battery,
		Integer rssi, Double snr, Instant lastSeenAt, Integer lastFCnt, Boolean occupied,
		List<BookingResponse> bookings) {

	/** Needs the space and its floor loaded, and what BookingResponse needs. */
	public static SensorResponse from(Sensor sensor, List<Booking> bookings) {
		var space = sensor.getSpace();
		return new SensorResponse(sensor.getDeviceId(), space.getName(), space.getType(), space.getFloor().getName(),
				sensor.getBattery(), sensor.getRssi(), sensor.getSnr(), sensor.getLastSeenAt(), sensor.getLastFCnt(),
				sensor.getOccupied(), bookings.stream().map(BookingResponse::from).toList());
	}

}
