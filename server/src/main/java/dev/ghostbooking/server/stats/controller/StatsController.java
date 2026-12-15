package dev.ghostbooking.server.stats.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import dev.ghostbooking.server.stats.dto.StatsResponse;
import dev.ghostbooking.server.stats.service.StatsService;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

@RestController
@RequestMapping("/api/admin/stats")
public class StatsController {

	private final StatsService stats;

	public StatsController(StatsService stats) {
		this.stats = stats;
	}

	/** The bookings are those of the last {@code days} days, today included. The rest is always today. */
	@GetMapping
	public StatsResponse stats(@RequestParam(defaultValue = "1") @Min(1) @Max(30) int days) {
		return stats.getStats(days);
	}

}
