package dev.ghostbooking.server.sensor.repository;

import java.util.Collection;
import java.util.Set;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import dev.ghostbooking.server.sensor.entity.Sensor;

public interface SensorRepository extends JpaRepository<Sensor, String> {

	/** Which of these spaces have a sensor; the others use QR check-in. */
	@Query("select s.space.id from Sensor s where s.space.id in :spaceIds")
	Set<Long> findSpaceIdsWithSensor(Collection<Long> spaceIds);

}
