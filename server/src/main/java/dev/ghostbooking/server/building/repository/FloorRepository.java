package dev.ghostbooking.server.building.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import dev.ghostbooking.server.building.entity.Floor;

public interface FloorRepository extends JpaRepository<Floor, Long> {
}
