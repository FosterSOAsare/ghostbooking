package dev.ghostbooking.server.building.repository;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

import dev.ghostbooking.server.booking.entity.Booking;
import dev.ghostbooking.server.building.entity.Space;
import jakarta.persistence.LockModeType;

public interface SpaceRepository extends JpaRepository<Space, Long> {

	/** A floor's spaces in that building: rooms first, then desks, each by name. */
	@Query("""
			select s from Space s join fetch s.floor f join fetch f.building b left join fetch s.sensor
			where f.id = :floorId and b.id = :buildingId
			order by s.type desc, s.name
			""")
	List<Space> findByFloor(Long buildingId, Long floorId);

	/** Every space, a page at a time: building by building, floor by floor, rooms then desks. */
	@Query(value = """
			select s from Space s join fetch s.floor f join fetch f.building b left join fetch s.sensor
			order by b.id, f.level, s.type desc, s.name
			""", countQuery = "select count(s) from Space s")
	Page<Space> findPage(Pageable pageable);

	/** Spaces with no active booking happening now or starting by the next slot, a page at a time. */
	@Query(value = """
			select s from Space s join fetch s.floor f join fetch f.building b left join fetch s.sensor
			where not exists (select k from Booking k where k.space = s and k.status in :active
				and k.startAt <= :nextSlot and k.endAt > :now)
			order by b.id, f.level, s.type desc, s.name
			""", countQuery = """
			select count(s) from Space s
			where not exists (select k from Booking k where k.space = s and k.status in :active
				and k.startAt <= :nextSlot and k.endAt > :now)
			""")
	Page<Space> findFreePage(Collection<Booking.Status> active, Instant now, Instant nextSlot, Pageable pageable);

	/**
	 * Spaces held by a booking in that status, a page at a time. With one booking happening now and another starting
	 * by the next slot, the one happening now holds the space.
	 */
	@Query(value = """
			select s from Space s join fetch s.floor f join fetch f.building b left join fetch s.sensor
			where exists (select k from Booking k where k.space = s and k.status = :status
				and k.startAt <= :nextSlot and k.endAt > :now
				and not exists (select e from Booking e where e.space = s and e.status in :active
					and e.endAt > :now and e.startAt < k.startAt))
			order by b.id, f.level, s.type desc, s.name
			""", countQuery = """
			select count(s) from Space s
			where exists (select k from Booking k where k.space = s and k.status = :status
				and k.startAt <= :nextSlot and k.endAt > :now
				and not exists (select e from Booking e where e.space = s and e.status in :active
					and e.endAt > :now and e.startAt < k.startAt))
			""")
	Page<Space> findTakenPage(Booking.Status status, Collection<Booking.Status> active, Instant now, Instant nextSlot,
			Pageable pageable);

	/** Every space with its floor and building loaded, building by building, floor by floor. */
	@Query("select s from Space s join fetch s.floor f join fetch f.building b left join fetch s.sensor order by b.id, f.level, s.type desc, s.name")
	List<Space> findAllWithPlace();

	/** One space with its floor and building loaded. */
	@Query("select s from Space s join fetch s.floor f join fetch f.building left join fetch s.sensor where s.id = :id")
	Optional<Space> findWithPlace(Long id);

	/** The same by what its QR code says. A building has one floor per level, and a floor one space per name. */
	@Query("""
			select s from Space s join fetch s.floor f join fetch f.building b left join fetch s.sensor
			where b.id = :buildingId and f.level = :level and s.name = :name
			""")
	Optional<Space> findWithPlaceByName(Long buildingId, int level, String name);

	/**
	 * One space with its floor and building, locked FOR SHARE until the transaction ends: it can't be deleted or
	 * changed while it is being booked, but others can book it at the same time (booking_no_overlap keeps them apart).
	 */
	@Lock(LockModeType.PESSIMISTIC_READ)
	@Query("select s from Space s join fetch s.floor f join fetch f.building where s.id = :id")
	Optional<Space> findForBooking(Long id);

	/** How many rooms and desks each floor of a building has: [floor id, type, count]. */
	@Query("""
			select s.floor.id, s.type, count(s) from Space s
			where s.floor.building.id = :buildingId
			group by s.floor.id, s.type
			""")
	List<Object[]> countByFloorAndType(Long buildingId);

}
