package dev.ghostbooking.server.stats.dto;

import java.util.List;

import dev.ghostbooking.server.building.dto.BuildingStatsResponse;

/** The admin dashboard: the period's bookings, every building now, how many spaces have a sensor, and today's slots. */
public record StatsResponse(BookingStats bookings, List<BuildingStatsResponse> buildings, long sensors,
		List<DaySlot> day) {

	/**
	 * Every booking that starts in the period is in exactly one: someone came, released as nobody did, started and still
	 * waiting for someone, or not started yet. Cancelled ones are deleted, so they are not counted.
	 */
	public record BookingStats(long checkedIn, long released, long waiting, long later) {
	}

	/** How many spaces are held at that time today, e.g. "10:15". */
	public record DaySlot(String time, long spaces) {
	}

}
