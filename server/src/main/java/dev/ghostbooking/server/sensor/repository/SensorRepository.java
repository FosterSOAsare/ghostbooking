package dev.ghostbooking.server.sensor.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import dev.ghostbooking.server.sensor.entity.Sensor;

public interface SensorRepository extends JpaRepository<Sensor, String> {

}
