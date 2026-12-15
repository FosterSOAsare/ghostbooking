package dev.ghostbooking.server.building.service;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import dev.ghostbooking.server.booking.entity.Booking;
import dev.ghostbooking.server.booking.repository.BookingRepository;
import dev.ghostbooking.server.building.dto.BuildingResponse;
import dev.ghostbooking.server.building.dto.BuildingStatsResponse;
import dev.ghostbooking.server.building.dto.BuildingSummaryResponse;
import dev.ghostbooking.server.building.dto.SpaceDetailResponse;
import dev.ghostbooking.server.building.dto.SpacePageResponse;
import dev.ghostbooking.server.building.dto.SpaceResponse;
import dev.ghostbooking.server.building.dto.SpaceStatsResponse;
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

	public List<SpaceSummaryResponse> getAllSpaces() {
		return spaces.findAllWithPlace()
			.stream()
			.map(s -> new SpaceSummaryResponse(s.getId(), s.getName(), s.getType(), s.getCapacity(),
					s.getSensor() != null, s.getFloor().getBuilding().getName(), s.getFloor().getName()))
			.toList();
	}

	/** A floor's spaces; empty if there is no such floor in that building. */
	public List<SpaceResponse> getFloorSpaces(Long buildingId, Long floorId) {
		List<Space> spacesList = spaces.findByFloor(buildingId, floorId);
		if (spacesList.isEmpty()) { return List.of(); }

		Map<Long, List<Booking>> todayBookings = todaysFloorBookings(buildingId, floorId);
		Instant now = clock.instant();

		return spacesList.stream()
			.map(space -> toSpaceResponse(space, todayBookings.getOrDefault(space.getId(), List.of()), now))
			.toList();
	}

	/** Every space with its status now, a page at a time, optionally only those in one status. */
	public SpacePageResponse getSpacesWithStatus(SpaceResponse.Status status, int page, int size) {
		Instant now = clock.instant();
		Pageable pageable = PageRequest.of(Math.max(page, 0), Math.clamp(size, 1, 100));
		Page<Space> found = findInStatus(status, now, pageable);

		Map<Long, List<Booking>> todayBookings = todaysBookings(found.getContent().stream().map(Space::getId).toList());
		List<SpaceResponse> items = found.getContent()
			.stream()
			.map(space -> toSpaceResponse(space, todayBookings.getOrDefault(space.getId(), List.of()), now))
			.toList();

		return new SpacePageResponse(items, found.getNumber(), found.getTotalPages(), found.getTotalElements());
	}

	/** The same, only for the spaces this person has booked today, the earliest booking first. */
	public SpacePageResponse getUserSpacesWithStatus(String username, SpaceResponse.Status status, int page, int size) {
		int number = Math.max(page, 0);
		int perPage = Math.clamp(size, 1, 100);
		List<SpaceResponse> found = userSpaces(username).stream()
			.filter(space -> status == null || space.status() == status)
			.toList();
		List<SpaceResponse> items = found.stream().skip((long) number * perPage).limit(perPage).toList();

		return new SpacePageResponse(items, number, Math.ceilDiv(found.size(), perPage), found.size());
	}

	public SpaceStatsResponse getUserSpaceStats(String username) {
		List<SpaceResponse> found = userSpaces(username);
		Map<SpaceResponse.Status, Long> counts = found.stream()
			.collect(Collectors.groupingBy(SpaceResponse::status, Collectors.counting()));
		return new SpaceStatsResponse(found.size(), counts.getOrDefault(SpaceResponse.Status.AVAILABLE, 0L),
				counts.getOrDefault(SpaceResponse.Status.BOOKED, 0L),
				counts.getOrDefault(SpaceResponse.Status.CHECKED_IN, 0L));
	}

	// A person books a handful of spaces a day, so these are filtered and paged here rather than in the query.
	private List<SpaceResponse> userSpaces(String username) {
		// One booking per space: a person has at most one active booking of a space a day.
		List<Booking> yours = bookings.findUserOverlapping(username, BookingRepository.ACTIVE, startOfToday(),
				startOfTomorrow());

		// Everyone's bookings on them, as the status is the space's, not only yours.
		Map<Long, List<Booking>> todayBookings = todaysBookings(yours.stream().map(b -> b.getSpace().getId()).toList());
		Instant now = clock.instant();

		return yours.stream()
			.map(b -> toSpaceResponse(b.getSpace(), todayBookings.getOrDefault(b.getSpace().getId(), List.of()), now,
					new SpaceResponse.YourBooking(b.getId(), b.getStartAt(), b.getEndAt(), b.getStatus())))
			.toList();
	}

	/** A page of the spaces in that status at that moment; every space if status is null. */
	private Page<Space> findInStatus(SpaceResponse.Status status, Instant now, Pageable pageable) {
		if (status == null) {
			return spaces.findPage(pageable);
		}
		if (status == SpaceResponse.Status.AVAILABLE) {
			return spaces.findFreePage(BookingRepository.ACTIVE, now, SpaceStatus.nextSlot(now), pageable);
		}
		// A BOOKED or CHECKED_IN space is held by a booking with that same status.
		return spaces.findTakenPage(Booking.Status.valueOf(status.name()), BookingRepository.ACTIVE, now,
				SpaceStatus.nextSlot(now), pageable);
	}

	/** How many spaces are free, booked and checked in now. A space is held by at most one booking at a time. */
	public SpaceStatsResponse getSpaceStats() {
		Instant now = clock.instant();
		long all = spaces.count();
		long booked = 0;
		long checkedIn = 0;
		for (Object[] row : bookings.countHolding(BookingRepository.ACTIVE, now, SpaceStatus.nextSlot(now))) {
			if (row[0] == Booking.Status.CHECKED_IN) {
				checkedIn = (Long) row[1];
			}
			else {
				booked = (Long) row[1];
			}
		}
		return new SpaceStatsResponse(all, all - booked - checkedIn, booked, checkedIn);
	}

	/** The same for each building. */
	public List<BuildingStatsResponse> getBuildingStats() {
		Instant now = clock.instant();
		var counts = new HashMap<Long, Map<Booking.Status, Long>>();
		for (Object[] row : bookings.countHoldingByBuilding(BookingRepository.ACTIVE, now, SpaceStatus.nextSlot(now))) {
			counts.computeIfAbsent((Long) row[0], id -> new EnumMap<>(Booking.Status.class))
				.put((Booking.Status) row[1], (Long) row[2]);
		}
		return buildings.findSummaries().stream().map(building -> {
			var held = counts.getOrDefault(building.id(), Map.of());
			long booked = held.getOrDefault(Booking.Status.BOOKED, 0L);
			long checkedIn = held.getOrDefault(Booking.Status.CHECKED_IN, 0L);
			return new BuildingStatsResponse(building.id(), building.name(), building.spaces() - booked - checkedIn, booked,
					checkedIn);
		}).toList();
	}

	/** A space with its status now, from its active bookings today (earliest first). */
	private SpaceResponse toSpaceResponse(Space space, List<Booking> todaysBookings, Instant now) {
		return toSpaceResponse(space, todaysBookings, now, null);
	}

	private SpaceResponse toSpaceResponse(Space space, List<Booking> todaysBookings, Instant now,
			SpaceResponse.YourBooking yours) {
		var status = SpaceStatus.fromBookings(todaysBookings, now);
		var floor = space.getFloor();
		return new SpaceResponse(space.getId(), space.getName(), space.getType(), space.getCapacity(),
				floor.getBuilding().getId(), floor.getBuilding().getName(), floor.getId(), floor.getName(), status.status(),
				status.changesAt(), status.description(clock.getZone()), space.getSensor() != null, yours);
	}

	/** Active bookings today on these spaces, by space id, earliest first. */
	private Map<Long, List<Booking>> todaysBookings(List<Long> spaceIds) {
		if (spaceIds.isEmpty()) {
			return Map.of();
		}
		return bookings.findOverlapping(spaceIds, BookingRepository.ACTIVE, startOfToday(), startOfTomorrow())
			.stream()
			.collect(Collectors.groupingBy(b -> b.getSpace().getId()));
	}

	/** Active bookings today on a floor, by space id, earliest first. */
	private Map<Long, List<Booking>> todaysFloorBookings(Long buildingId, Long floorId) {
		return bookings
			.findFloorBookingsBetween(buildingId, floorId, BookingRepository.ACTIVE, startOfToday(), startOfTomorrow())
			.stream()
			.collect(Collectors.groupingBy(b -> b.getSpace().getId()));
	}

	public SpaceDetailResponse getSpace(Long spaceId) {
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

	/** One space as the floor plan and the lists show it, with nobody's booking on it. */
	public SpaceResponse getSpaceWithStatus(Long spaceId) {
		Space space = spaces.findWithPlace(spaceId).orElseThrow(() -> new NotFoundException("Space", spaceId));
		return toSpaceResponse(space, todaysBookings(List.of(spaceId)).getOrDefault(spaceId, List.of()), clock.instant());
	}

	/** The space with that name on that floor of the building, and this person's booking on it today if any. */
	public SpaceResponse getUserSpace(String username, Long buildingId, int level, String name) {
		Space space = spaces.findWithPlaceByName(buildingId, level, name)
			.orElseThrow(() -> new NotFoundException("Space", name));
		List<Booking> today = todaysBookings(List.of(space.getId())).getOrDefault(space.getId(), List.of());
		var yours = today.stream()
			.filter(b -> b.getUser().getUsername().equals(username))
			.findFirst()
			.map(b -> new SpaceResponse.YourBooking(b.getId(), b.getStartAt(), b.getEndAt(), b.getStatus()))
			.orElse(null);
		return toSpaceResponse(space, today, clock.instant(), yours);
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
