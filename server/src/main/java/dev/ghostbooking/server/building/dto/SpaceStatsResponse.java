package dev.ghostbooking.server.building.dto;

/** How many spaces are in each status right now, across the whole site. */
public record SpaceStatsResponse(long all, long available, long booked, long checkedIn) {
}
