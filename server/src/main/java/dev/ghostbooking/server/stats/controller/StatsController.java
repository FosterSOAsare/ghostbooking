package dev.ghostbooking.server.stats.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import dev.ghostbooking.server.stats.dto.StatsResponse;
import dev.ghostbooking.server.stats.service.StatsService;

@RestController
@RequestMapping("/api/admin/stats")
public class StatsController {

	private final StatsService stats;

	public StatsController(StatsService stats) {
		this.stats = stats;
	}

	@GetMapping
	public StatsResponse stats() {
		return stats.getStats();
	}

}
