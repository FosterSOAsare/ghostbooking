package dev.ghostbooking.server.building.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import dev.ghostbooking.server.building.entity.Building;

public interface BuildingRepository extends JpaRepository<Building, Long> {

	/** Every building with its floors loaded, lowest floor first, in one query. */
	@Query("select b from Building b left join fetch b.floors f order by b.id, f.level")
	List<Building> findAllWithFloors();

}
