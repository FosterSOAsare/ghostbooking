package dev.ghostbooking.server.building.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import dev.ghostbooking.server.building.dto.BuildingSummaryResponse;
import dev.ghostbooking.server.building.entity.Building;

public interface BuildingRepository extends JpaRepository<Building, Long> {

	/** Every building with how many floors and spaces it has, in one query. */
	@Query("""
			select new dev.ghostbooking.server.building.dto.BuildingSummaryResponse(
				b.id, b.name, b.area, b.mapX, b.mapY, b.kind,
				(select count(f) from Floor f where f.building = b),
				(select count(s) from Space s where s.floor.building = b))
			from Building b order by b.id
			""")
	List<BuildingSummaryResponse> findSummaries();

	/** One building with its floors loaded, lowest first. */
	@Query("select b from Building b left join fetch b.floors where b.id = :id")
	Optional<Building> findWithFloors(Long id);

}
