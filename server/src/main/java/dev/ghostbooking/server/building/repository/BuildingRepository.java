package dev.ghostbooking.server.building.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import dev.ghostbooking.server.building.entity.Building;

public interface BuildingRepository extends JpaRepository<Building, Long> {
}
