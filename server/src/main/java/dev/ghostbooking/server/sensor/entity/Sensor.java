package dev.ghostbooking.server.sensor.entity;

import java.time.Instant;

import dev.ghostbooking.server.building.entity.Space;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;

/**
 * A sensor on one space. A space without a sensor uses QR check-in. The fields after kind come from the
 * latest uplink; offline is worked out from lastSeenAt (no message for 30 minutes).
 */
@Entity
public class Sensor {

	/** PRESENCE says occupied or not; PEOPLE_COUNTER also says how many people. */
	public enum Kind {
		PRESENCE, PEOPLE_COUNTER
	}

	@Id
	@Column(name = "device_id")
	private String deviceId;

	@OneToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "space_id")
	private Space space;

	@Enumerated(EnumType.STRING)
	private Kind kind;

	private Integer battery;

	private Integer rssi;

	private Double snr;

	@Column(name = "last_seen_at")
	private Instant lastSeenAt;

	@Column(name = "last_f_cnt")
	private Integer lastFCnt;

	private Boolean occupied;

	/** When occupied last changed, so "nobody there for 30 minutes" can be checked. */
	@Column(name = "occupied_changed_at")
	private Instant occupiedChangedAt;

	protected Sensor() {
	}

	public Sensor(String deviceId, Space space, Kind kind) {
		this.deviceId = deviceId;
		this.space = space;
		this.kind = kind;
	}

	/** Keeps the latest state from an uplink. A late, older message must not call this. */
	public void update(Uplink uplink) {
		if (occupied == null || occupied != uplink.isOccupied()) {
			occupiedChangedAt = uplink.getReceivedAt();
		}
		occupied = uplink.isOccupied();
		battery = uplink.getBattery();
		rssi = uplink.getRssi();
		snr = uplink.getSnr();
		lastSeenAt = uplink.getReceivedAt();
		lastFCnt = uplink.getFCnt();
	}

	public String getDeviceId() {
		return deviceId;
	}

	public Space getSpace() {
		return space;
	}

	public Kind getKind() {
		return kind;
	}

	public Integer getBattery() {
		return battery;
	}

	public Integer getRssi() {
		return rssi;
	}

	public Double getSnr() {
		return snr;
	}

	public Instant getLastSeenAt() {
		return lastSeenAt;
	}

	public Integer getLastFCnt() {
		return lastFCnt;
	}

	public Boolean getOccupied() {
		return occupied;
	}

	public Instant getOccupiedChangedAt() {
		return occupiedChangedAt;
	}

}
