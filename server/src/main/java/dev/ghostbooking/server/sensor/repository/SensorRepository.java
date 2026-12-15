package dev.ghostbooking.server.sensor.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

import dev.ghostbooking.server.sensor.entity.Sensor;
import jakarta.persistence.LockModeType;

public interface SensorRepository extends JpaRepository<Sensor, String> {

	/** Every sensor in a building with its space and floor loaded: floor by floor, rooms then desks. */
	@Query("""
			select s from Sensor s join fetch s.space p join fetch p.floor f
			where f.building.id = :buildingId
			order by f.level, p.type desc, p.name
			""")
	List<Sensor> findByBuilding(Long buildingId);

	/** How many sensors each building has: [building id, count]. */
	@Query("select s.space.floor.building.id, count(s) from Sensor s group by s.space.floor.building.id")
	List<Object[]> countByBuilding();

	/** Locked until the transaction ends, so a sensor's messages are handled one at a time. */
	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("select s from Sensor s where s.deviceId = :deviceId")
	Optional<Sensor> findForUplink(String deviceId);

}
