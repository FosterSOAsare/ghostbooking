package dev.ghostbooking.server.building.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import dev.ghostbooking.server.building.entity.Space;

public interface SpaceRepository extends JpaRepository<Space, Long> {

	/** A floor's spaces: rooms first, then desks, each by name. */
	@Query("select s from Space s where s.floor.id = :floorId order by s.type desc, s.name")
	List<Space> findByFloor(Long floorId);

	/** Every space with its floor and building loaded, building by building, floor by floor. */
	@Query("select s from Space s join fetch s.floor f join fetch f.building b order by b.id, f.level, s.type desc, s.name")
	List<Space> findAllWithPlace();

	/** One space with its floor and building loaded. */
	@Query("select s from Space s join fetch s.floor f join fetch f.building where s.id = :id")
	Optional<Space> findWithPlace(Long id);

	/** How many spaces each floor has: [floor id, count]. */
	@Query("select s.floor.id, count(s) from Space s group by s.floor.id")
	List<Object[]> countByFloor();

}
