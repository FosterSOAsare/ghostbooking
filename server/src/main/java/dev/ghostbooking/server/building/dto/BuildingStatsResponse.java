package dev.ghostbooking.server.building.dto;

/** How many of a building's spaces are in each status right now. */
public record BuildingStatsResponse(Long id, String name, long available, long booked, long checkedIn) {
}
