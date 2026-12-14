package dev.ghostbooking.server.building.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import dev.ghostbooking.server.building.entity.Space;

public interface SpaceRepository extends JpaRepository<Space, Long> {

	/** A floor's spaces in that building: rooms first, then desks, each by name. */
	@Query("""
			select s from Space s left join fetch s.sensor
			where s.floor.id = :floorId and s.floor.building.id = :buildingId
			order by s.type desc, s.name
			""")
	List<Space> findByFloor(Long buildingId, Long floorId);

	/** Every space with its floor and building loaded, building by building, floor by floor. */
	@Query("select s from Space s join fetch s.floor f join fetch f.building b left join fetch s.sensor order by b.id, f.level, s.type desc, s.name")
	List<Space> findAllWithPlace();

	/** One space with its floor and building loaded. */
	@Query("select s from Space s join fetch s.floor f join fetch f.building left join fetch s.sensor where s.id = :id")
	Optional<Space> findWithPlace(Long id);

	/** How many rooms and desks each floor of a building has: [floor id, type, count]. */
	@Query("""
			select s.floor.id, s.type, count(s) from Space s
			where s.floor.building.id = :buildingId
			group by s.floor.id, s.type
			""")
	List<Object[]> countByFloorAndType(Long buildingId);

}
