package dev.ghostbooking.server.building.service;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import dev.ghostbooking.server.booking.entity.Booking;
import dev.ghostbooking.server.booking.repository.BookingRepository;
import dev.ghostbooking.server.building.dto.BuildingResponse;
import dev.ghostbooking.server.building.dto.BuildingSummaryResponse;
import dev.ghostbooking.server.building.dto.SpaceDetailResponse;
import dev.ghostbooking.server.building.dto.SpaceResponse;
import dev.ghostbooking.server.building.dto.SpaceSummaryResponse;
import dev.ghostbooking.server.building.entity.Building;
import dev.ghostbooking.server.building.entity.Space;
import dev.ghostbooking.server.building.repository.BuildingRepository;
import dev.ghostbooking.server.building.repository.SpaceRepository;
import dev.ghostbooking.server.common.exception.NotFoundException;

/** Reads the site (buildings, floors, spaces) with each space's status now, from today's bookings. */
@Service
@Transactional(readOnly = true)
public class SiteService {

	private final BuildingRepository buildings;

	private final SpaceRepository spaces;

	private final BookingRepository bookings;

	private final Clock clock;

	public SiteService(BuildingRepository buildings, SpaceRepository spaces, BookingRepository bookings,
			Clock clock) {
		this.buildings = buildings;
		this.spaces = spaces;
		this.bookings = bookings;
		this.clock = clock;
	}

	public List<BuildingSummaryResponse> getBuildings() {
		return buildings.findSummaries();
	}

	public BuildingResponse getBuildingWithFloors(Long buildingId) {
		Building building = buildings.findWithFloors(buildingId)
			.orElseThrow(() -> new NotFoundException("Building", buildingId));
			
		Map<Long, Map<Space.Type, Long>> spaceCountsByFloor = toCountsByFloor(spaces.countByFloorAndType(buildingId));

		return new BuildingResponse(building.getId(), building.getName(), building.getArea(), building.getMapX(),
		// Map floors , get details as well the count of rooms and desks for each floor
				building.getMapY(), building.getKind(), building.getFloors().stream().map(floor -> {
					var floorCounts = spaceCountsByFloor.getOrDefault(floor.getId(), Map.of());
					return new BuildingResponse.FloorSummary(floor.getId(), floor.getName(), floor.getLevel(),
							floorCounts.getOrDefault(Space.Type.ROOM, 0L), floorCounts.getOrDefault(Space.Type.DESK, 0L));
				}).toList());
	}

	public List<SpaceSummaryResponse> allSpaces() {
		return spaces.findAllWithPlace()
			.stream()
			.map(s -> new SpaceSummaryResponse(s.getId(), s.getName(), s.getType(), s.getCapacity(),
					s.getSensor() != null, s.getFloor().getBuilding().getName(), s.getFloor().getName()))
			.toList();
	}

	/** A floor's spaces; empty if there is no such floor in that building. */
	public List<SpaceResponse> floorSpaces(Long buildingId, Long floorId) {
		List<Space> spacesList = spaces.findByFloor(buildingId, floorId);
		if (spacesList.isEmpty()) { return List.of(); }

		Map<Long, List<Booking>> todayBookings = todaysFloorBookings(buildingId, floorId);
		Instant now = clock.instant();

		return spacesList.stream().map(space -> {
			var status = SpaceStatus.fromBookings(todayBookings.getOrDefault(space.getId(), List.of()), now);
			
			return new SpaceResponse(space.getId(), space.getName(), space.getType(), space.getCapacity(),
					status.status(), status.changesAt(), status.description(clock.getZone()),
					space.getSensor() != null);
		}).toList();
	}

	/** Active bookings today on a floor, by space id, earliest first. */
	private Map<Long, List<Booking>> todaysFloorBookings(Long buildingId, Long floorId) {
		return bookings
			.findFloorBookingsBetween(buildingId, floorId, BookingRepository.ACTIVE, startOfToday(), startOfTomorrow())
			.stream()
			.collect(Collectors.groupingBy(b -> b.getSpace().getId()));
	}

	public SpaceDetailResponse space(Long spaceId) {
		Space space = spaces.findWithPlace(spaceId).orElseThrow(() -> new NotFoundException("Space", spaceId));
		var floor = space.getFloor();
		var building = floor.getBuilding();
		List<Booking> today = bookings.findOverlapping(List.of(spaceId), BookingRepository.ACTIVE, startOfToday(),
				startOfTomorrow());
		var status = SpaceStatus.fromBookings(today, clock.instant());

		return new SpaceDetailResponse(space.getId(), space.getName(), space.getType(), space.getCapacity(),
				space.getSensor() != null,
				status.status(), status.changesAt(),
				new SpaceDetailResponse.Place(building.getId(), building.getName()),
				new SpaceDetailResponse.FloorPlace(floor.getId(), floor.getName(), floor.getLevel()),
				today.stream().map(b -> new SpaceDetailResponse.TimeRange(b.getStartAt(), b.getEndAt())).toList());
	}

	private Instant startOfToday() {
		return LocalDate.now(clock).atStartOfDay(clock.getZone()).toInstant();
	}

	private Instant startOfTomorrow() {
		return LocalDate.now(clock).plusDays(1).atStartOfDay(clock.getZone()).toInstant();
	}

	/** [floor id, type, count] rows as floor id → type → count. */
	private static Map<Long, Map<Space.Type, Long>> toCountsByFloor(List<Object[]> rows) {
		var map = new HashMap<Long, Map<Space.Type, Long>>();
		for (Object[] row : rows) {
			map.computeIfAbsent((Long) row[0], id -> new EnumMap<>(Space.Type.class)).put((Space.Type) row[1], (Long) row[2]);
		}
		return map;
	}

}
