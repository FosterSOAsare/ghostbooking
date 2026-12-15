package dev.ghostbooking.server.sensor.controller;

import java.util.List;
import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import dev.ghostbooking.server.sensor.dto.SensorResponse;
import dev.ghostbooking.server.sensor.dto.UplinkRequest;
import dev.ghostbooking.server.sensor.dto.UplinkResponse;
import dev.ghostbooking.server.sensor.service.SensorService;
import jakarta.validation.Valid;

/** Admins only: it shows who booked, and a reading can check in or end anyone's booking. */
@RestController
@RequestMapping("/api/admin")
public class SensorController {

	private final SensorService sensors;

	public SensorController(SensorService sensors) {
		this.sensors = sensors;
	}

	@GetMapping("/buildings/{buildingId}/sensors")
	public List<SensorResponse> buildingSensors(@PathVariable Long buildingId) {
		return sensors.getBuildingSensors(buildingId);
	}

	@GetMapping("/sensors/counts")
	public Map<Long, Long> sensorCounts() {
		return sensors.getSensorCounts();
	}

	/** A message from a sensor. The admin page sends simulated ones until there are real sensors. */
	@PostMapping("/uplinks")
	public UplinkResponse uplink(@Valid @RequestBody UplinkRequest request) {
		return sensors.receive(request);
	}

}
