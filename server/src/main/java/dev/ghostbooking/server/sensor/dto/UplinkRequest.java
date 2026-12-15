package dev.ghostbooking.server.sensor.dto;

import java.time.Instant;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

/** A sensor's message as a LoRaWAN network server posts it. It names the device, not the space. */
public record UplinkRequest(@NotBlank(message = "Device ID is required.") String deviceId,
		@NotNull(message = "Frame counter is required.") Integer fCnt,
		@NotBlank(message = "Gateway ID is required.") String gatewayId,
		@NotNull(message = "Received time is required.") Instant receivedAt,
		@NotNull(message = "Payload is required.") @Valid Payload payload, Integer rssi, Double snr) {

	public record Payload(@NotNull(message = "Occupied is required.") Boolean occupied,
			@Min(value = 0, message = "Battery goes from 0 to 100.") @Max(value = 100,
					message = "Battery goes from 0 to 100.") Integer battery) {
	}

}
