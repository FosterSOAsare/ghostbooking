package dev.ghostbooking.server.sensor.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import dev.ghostbooking.server.sensor.entity.Uplink;

public interface UplinkRepository extends JpaRepository<Uplink, Long> {

	@Query("select count(u) > 0 from Uplink u where u.sensor.deviceId = :deviceId and u.fCnt = :fCnt")
	boolean isReceived(String deviceId, int fCnt);

}
