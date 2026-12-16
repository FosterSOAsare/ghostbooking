package dev.ghostbooking.server.booking.repository;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

import dev.ghostbooking.server.booking.entity.Booking;
import jakarta.persistence.LockModeType;

public interface BookingRepository extends JpaRepository<Booking, Long> {

	/** BOOKED and CHECKED_IN bookings hold their space; RELEASED and ENDED ones no longer do. */
	List<Booking.Status> ACTIVE = List.of(Booking.Status.BOOKED, Booking.Status.CHECKED_IN);

	/** Active bookings on these spaces that overlap [from, to), earliest first, with who booked them. */
	@Query("""
			select b from Booking b join fetch b.user
			where b.space.id in :spaceIds and b.status in :statuses and b.startAt < :to and b.endAt > :from
			order by b.startAt
			""")
	List<Booking> findOverlapping(Collection<Long> spaceIds, Collection<Booking.Status> statuses, Instant from,
			Instant to);

	/**
	 * How many bookings in these statuses hold a space: happening now or starting by the next slot, and only the
	 * first of those on each space: [status, count].
	 */
	@Query("""
			select b.status, count(b) from Booking b
			where b.status in :statuses and b.startAt <= :nextSlot and b.endAt > :now
			and not exists (select e from Booking e where e.space = b.space and e.status in :statuses
				and e.endAt > :now and e.startAt < b.startAt)
			group by b.status
			""")
	List<Object[]> countHolding(Collection<Booking.Status> statuses, Instant now, Instant nextSlot);

	/** The same for each building: [building id, status, count]. */
	@Query("""
			select b.space.floor.building.id, b.status, count(b) from Booking b
			where b.status in :statuses and b.startAt <= :nextSlot and b.endAt > :now
			and not exists (select e from Booking e where e.space = b.space and e.status in :statuses
				and e.endAt > :now and e.startAt < b.startAt)
			group by b.space.floor.building.id, b.status
			""")
	List<Object[]> countHoldingByBuilding(Collection<Booking.Status> statuses, Instant now, Instant nextSlot);

	/** Every booking starting in [from, to), whatever its status. */
	@Query("select b from Booking b where b.startAt >= :from and b.startAt < :to")
	List<Booking> findStartingBetween(Instant from, Instant to);

	/** Active bookings on a floor of that building that overlap [from, to), earliest first, with who booked them. */
	@Query("""
			select b from Booking b join fetch b.user
			where b.space.floor.id = :floorId and b.space.floor.building.id = :buildingId
			and b.status in :statuses and b.startAt < :to and b.endAt > :from
			order by b.startAt
			""")
	List<Booking> findFloorBookingsBetween(Long buildingId, Long floorId, Collection<Booking.Status> statuses,
			Instant from, Instant to);

	/** Every booking overlapping [from, to), with its space, floor, building and user loaded. */
	@Query("""
			select b from Booking b join fetch b.space s join fetch s.floor f join fetch f.building
			left join fetch s.sensor join fetch b.user
			where b.status in :statuses and b.startAt < :to and b.endAt > :from
			order by b.startAt, s.name
			""")
	List<Booking> findAllOverlapping(Collection<Booking.Status> statuses, Instant from, Instant to);

	/** The same for one person's bookings. */
	@Query("""
			select b from Booking b join fetch b.space s join fetch s.floor f join fetch f.building
			left join fetch s.sensor join fetch b.user u
			where u.username = :username and b.status in :statuses and b.startAt < :to and b.endAt > :from
			order by b.startAt, s.name
			""")
	List<Booking> findUserOverlapping(String username, Collection<Booking.Status> statuses, Instant from, Instant to);

	@Query("""
			select b from Booking b join fetch b.space s join fetch s.floor f join fetch f.building
			left join fetch s.sensor join fetch b.user
			where b.id = :id
			""")
	Optional<Booking> findWithDetails(Long id);

	/** Bookings that started by then and nobody checked in to. Locked, so one being checked in to is not released. */
	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("select b from Booking b where b.status = BOOKED and b.startAt <= :startedBy")
	List<Booking> findMissed(Instant startedBy);

	/** Checked-in bookings whose time is over. Locked, so one being checked out is not ended twice. */
	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("select b from Booking b where b.status = CHECKED_IN and b.endAt <= :now")
	List<Booking> findFinished(Instant now);

	/** Checked-in bookings left by then. Locked, so one whose person comes back is not ended. */
	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("select b from Booking b where b.status = CHECKED_IN and b.awaySince <= :leftBy")
	List<Booking> findAbandoned(Instant leftBy);

	/** The booking happening now on a space. Locked, so it is not released or checked out at the same time. */
	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("""
			select b from Booking b
			where b.space.id = :spaceId and b.status in :statuses and b.startAt <= :now and b.endAt > :now
			""")
	Optional<Booking> findNow(Long spaceId, Collection<Booking.Status> statuses, Instant now);

	/** A building's bookings overlapping [from, to), earliest first, with the space, floor, building and user loaded. */
	@Query("""
			select b from Booking b join fetch b.space s join fetch s.floor f join fetch f.building
			left join fetch s.sensor join fetch b.user
			where f.building.id = :buildingId and b.status in :statuses and b.startAt < :to and b.endAt > :from
			order by b.startAt
			""")
	List<Booking> findBuildingOverlapping(Long buildingId, Collection<Booking.Status> statuses, Instant from,
			Instant to);

}
