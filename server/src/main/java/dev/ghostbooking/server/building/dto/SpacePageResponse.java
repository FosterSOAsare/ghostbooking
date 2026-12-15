package dev.ghostbooking.server.building.dto;

import java.util.List;

/** One page of spaces with their status now. page counts from 0; total is how many match the filter. */
public record SpacePageResponse(List<SpaceResponse> spaces, int page, int totalPages, long total) {
}
