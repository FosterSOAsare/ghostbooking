package dev.ghostbooking.server.booking.repository;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import dev.ghostbooking.server.booking.entity.Booking;

public interface BookingRepository extends JpaRepository<Booking, Long> {

	/** BOOKED and CHECKED_IN bookings hold their space; RELEASED and ENDED ones no longer do. */
	List<Booking.Status> ACTIVE = List.of(Booking.Status.BOOKED, Booking.Status.CHECKED_IN);

	/** Active bookings on these spaces that overlap [from, to), earliest first. */
	@Query("""
			select b from Booking b
			where b.space.id in :spaceIds and b.status in :statuses and b.startAt < :to and b.endAt > :from
			order by b.startAt
			""")
	List<Booking> findOverlapping(Collection<Long> spaceIds, Collection<Booking.Status> statuses, Instant from,
			Instant to);

	/** Every booking overlapping [from, to), with its space, floor, building and user loaded. */
	@Query("""
			select b from Booking b join fetch b.space s join fetch s.floor f join fetch f.building join fetch b.user
			where b.status in :statuses and b.startAt < :to and b.endAt > :from
			order by b.startAt, s.name
			""")
	List<Booking> findAllOverlapping(Collection<Booking.Status> statuses, Instant from, Instant to);

	@Query("""
			select b from Booking b join fetch b.space s join fetch s.floor f join fetch f.building join fetch b.user
			where b.id = :id
			""")
	Optional<Booking> findWithDetails(Long id);

	/** How many spaces on each floor have an active booking at this moment: [floor id, count]. */
	@Query("""
			select b.space.floor.id, count(distinct b.space.id) from Booking b
			where b.status in :statuses and b.startAt <= :at and b.endAt > :at
			group by b.space.floor.id
			""")
	List<Object[]> countTakenByFloor(Collection<Booking.Status> statuses, Instant at);

}
