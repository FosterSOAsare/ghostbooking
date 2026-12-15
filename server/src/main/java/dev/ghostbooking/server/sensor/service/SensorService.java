package dev.ghostbooking.server.sensor.service;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import dev.ghostbooking.server.booking.entity.Booking;
import dev.ghostbooking.server.booking.repository.BookingRepository;
import dev.ghostbooking.server.booking.service.BookingService;
import dev.ghostbooking.server.common.exception.NotFoundException;
import dev.ghostbooking.server.sensor.dto.SensorResponse;
import dev.ghostbooking.server.sensor.dto.UplinkRequest;
import dev.ghostbooking.server.sensor.dto.UplinkResponse;
import dev.ghostbooking.server.sensor.entity.Uplink;
import dev.ghostbooking.server.sensor.repository.SensorRepository;
import dev.ghostbooking.server.sensor.repository.UplinkRepository;

@Service
public class SensorService {

	private final SensorRepository sensors;

	private final UplinkRepository uplinks;

	private final BookingRepository bookings;

	private final BookingService bookingService;

	private final Clock clock;

	public SensorService(SensorRepository sensors, UplinkRepository uplinks, BookingRepository bookings,
			BookingService bookingService, Clock clock) {
		this.sensors = sensors;
		this.uplinks = uplinks;
		this.bookings = bookings;
		this.bookingService = bookingService;
		this.clock = clock;
	}

	/** Every sensor in a building, floor by floor, with its space's bookings now and later today if it has any. */
	@Transactional(readOnly = true)
	public List<SensorResponse> getBuildingSensors(Long buildingId) {
		Instant tomorrow = LocalDate.now(clock).plusDays(1).atStartOfDay(clock.getZone()).toInstant();
		Map<Long, List<Booking>> bookingsBySpace = bookings
			.findBuildingOverlapping(buildingId, BookingRepository.ACTIVE, clock.instant(), tomorrow)
			.stream()
			.collect(Collectors.groupingBy(b -> b.getSpace().getId()));

		return sensors.findByBuilding(buildingId)
			.stream()
			.map(s -> SensorResponse.from(s, bookingsBySpace.getOrDefault(s.getSpace().getId(), List.of())))
			.toList();
	}

	/** How many sensors each building has, by building id. Buildings with none are left out. */
	@Transactional(readOnly = true)
	public Map<Long, Long> getSensorCounts() {
		return sensors.countByBuilding()
			.stream()
			.collect(Collectors.toMap(row -> (Long) row[0], row -> (Long) row[1]));
	}

	@Transactional
	public UplinkResponse receive(UplinkRequest request) {
		var sensor = sensors.findForUplink(request.deviceId())
			.orElseThrow(() -> new NotFoundException("Sensor", request.deviceId()));
		if (uplinks.isReceived(request.deviceId(), request.fCnt())) {
			return new UplinkResponse(UplinkResponse.Result.DUPLICATE);
		}

		var payload = request.payload();
		var uplink = uplinks.save(new Uplink(sensor, request.fCnt(), request.gatewayId(), request.receivedAt(),
				payload.occupied(), payload.battery(), request.rssi(), request.snr(), null));
		if (sensor.getLastFCnt() != null && request.fCnt() < sensor.getLastFCnt()) {
			return new UplinkResponse(UplinkResponse.Result.OUT_OF_ORDER);
		}

		sensor.update(uplink);
		return new UplinkResponse(bookingService.applyReading(sensor.getSpace().getId(), payload.occupied()));
	}

}
