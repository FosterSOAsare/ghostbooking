package dev.ghostbooking.server.building.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import dev.ghostbooking.server.building.entity.Floor;

public interface FloorRepository extends JpaRepository<Floor, Long> {

	/** Every floor with its building loaded, lowest first within each building. */
	@Query("select f from Floor f join fetch f.building order by f.building.id, f.level")
	List<Floor> findAllWithBuilding();

}
