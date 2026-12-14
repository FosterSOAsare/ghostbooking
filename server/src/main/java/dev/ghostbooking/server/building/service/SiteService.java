package dev.ghostbooking.server.building.service;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import dev.ghostbooking.server.booking.entity.Booking;
import dev.ghostbooking.server.booking.repository.BookingRepository;
import dev.ghostbooking.server.building.dto.BuildingResponse;
import dev.ghostbooking.server.building.dto.SpaceDetailResponse;
import dev.ghostbooking.server.building.dto.SpaceResponse;
import dev.ghostbooking.server.building.dto.SpaceSummaryResponse;
import dev.ghostbooking.server.building.entity.Building;
import dev.ghostbooking.server.building.entity.Space;
import dev.ghostbooking.server.building.repository.FloorRepository;
import dev.ghostbooking.server.building.repository.SpaceRepository;
import dev.ghostbooking.server.common.exception.NotFoundException;
import dev.ghostbooking.server.sensor.repository.SensorRepository;

/** Reads the site (buildings, floors, spaces) with each space's status now, from today's bookings. */
@Service
@Transactional(readOnly = true)
public class SiteService {

	private final FloorRepository floors;

	private final SpaceRepository spaces;

	private final BookingRepository bookings;

	private final SensorRepository sensors;

	private final Clock clock;

	public SiteService(FloorRepository floors, SpaceRepository spaces, BookingRepository bookings,
			SensorRepository sensors, Clock clock) {
		this.floors = floors;
		this.spaces = spaces;
		this.bookings = bookings;
		this.sensors = sensors;
		this.clock = clock;
	}

	public List<BuildingResponse> buildings() {
		Map<Long, Long> total = counts(spaces.countByFloor());
		Map<Long, Long> taken = counts(bookings.countTakenByFloor(BookingRepository.ACTIVE, clock.instant()));

		var byBuilding = new LinkedHashMap<Building, List<BuildingResponse.FloorSummary>>();
		for (var floor : floors.findAllWithBuilding()) {
			long count = total.getOrDefault(floor.getId(), 0L);
			byBuilding.computeIfAbsent(floor.getBuilding(), b -> new java.util.ArrayList<>())
				.add(new BuildingResponse.FloorSummary(floor.getId(), floor.getName(), floor.getLevel(), count,
						count - taken.getOrDefault(floor.getId(), 0L)));
		}
		return byBuilding.entrySet()
			.stream()
			.map(e -> new BuildingResponse(e.getKey().getId(), e.getKey().getName(), e.getKey().getArea(),
					e.getKey().getMapX(), e.getKey().getMapY(), e.getKey().getKind(), e.getValue()))
			.toList();
	}

	public List<SpaceSummaryResponse> allSpaces() {
		List<Space> list = spaces.findAllWithPlace();
		var withSensor = sensors.findSpaceIdsWithSensor(list.stream().map(Space::getId).toList());
		return list.stream()
			.map(s -> new SpaceSummaryResponse(s.getId(), s.getName(), s.getType(), s.getCapacity(),
					withSensor.contains(s.getId()), s.getFloor().getBuilding().getName(), s.getFloor().getName()))
			.toList();
	}

	public List<SpaceResponse> floorSpaces(Long floorId) {
		if (!floors.existsById(floorId)) {
			throw new NotFoundException("Floor", floorId);
		}
		List<Space> list = spaces.findByFloor(floorId);
		var ids = list.stream().map(Space::getId).toList();
		var withSensor = ids.isEmpty() ? java.util.Set.<Long>of() : sensors.findSpaceIdsWithSensor(ids);
		Map<Long, List<Booking>> today = todaysBookings(ids);
		Instant now = clock.instant();

		return list.stream().map(space -> {
			var status = SpaceStatus.of(today.getOrDefault(space.getId(), List.of()), now);
			return new SpaceResponse(space.getId(), space.getName(), space.getType(), space.getCapacity(),
					withSensor.contains(space.getId()), status.status(), status.changesAt());
		}).toList();
	}

	public SpaceDetailResponse space(Long spaceId) {
		Space space = spaces.findWithPlace(spaceId).orElseThrow(() -> new NotFoundException("Space", spaceId));
		var floor = space.getFloor();
		var building = floor.getBuilding();
		List<Booking> today = todaysBookings(List.of(spaceId)).getOrDefault(spaceId, List.of());
		var status = SpaceStatus.of(today, clock.instant());
		boolean hasSensor = !sensors.findSpaceIdsWithSensor(List.of(spaceId)).isEmpty();

		return new SpaceDetailResponse(space.getId(), space.getName(), space.getType(), space.getCapacity(), hasSensor,
				status.status(), status.changesAt(),
				new SpaceDetailResponse.Place(building.getId(), building.getName()),
				new SpaceDetailResponse.FloorPlace(floor.getId(), floor.getName(), floor.getLevel()),
				today.stream().map(b -> new SpaceDetailResponse.TimeRange(b.getStartAt(), b.getEndAt())).toList());
	}

	/** Active bookings today on these spaces, by space id, earliest first. */
	private Map<Long, List<Booking>> todaysBookings(List<Long> spaceIds) {
		if (spaceIds.isEmpty()) {
			return Map.of();
		}
		LocalDate today = LocalDate.now(clock);
		Instant from = today.atStartOfDay(clock.getZone()).toInstant();
		Instant to = today.plusDays(1).atStartOfDay(clock.getZone()).toInstant();
		return bookings.findOverlapping(spaceIds, BookingRepository.ACTIVE, from, to)
			.stream()
			.collect(Collectors.groupingBy(b -> b.getSpace().getId(), LinkedHashMap::new, Collectors.toList()));
	}

	private static Map<Long, Long> counts(List<Object[]> rows) {
		var map = new HashMap<Long, Long>();
		for (Object[] row : rows) {
			map.put((Long) row[0], (Long) row[1]);
		}
		return map;
	}

}
