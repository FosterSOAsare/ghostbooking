package dev.ghostbooking.server.sensor.entity;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;

/**
 * One message from a sensor, as the network server posts it. Device ID + frame counter is unique, so a
 * duplicate is rejected by the database.
 */
@Entity
public class Uplink {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "device_id")
	private Sensor sensor;

	/** Frame counter: goes up by one with each message from the sensor. */
	@Column(name = "f_cnt")
	private int fCnt;

	@Column(name = "gateway_id")
	private String gatewayId;

	@Column(name = "received_at")
	private Instant receivedAt;

	private boolean occupied;

	private Integer battery;

	/** Signal strength (dBm) and signal-to-noise ratio (dB). */
	private Integer rssi;

	private Double snr;

	/** People counters only. */
	@Column(name = "people_count")
	private Integer peopleCount;

	protected Uplink() {
	}

	public Uplink(Sensor sensor, int fCnt, String gatewayId, Instant receivedAt, boolean occupied, Integer battery,
			Integer rssi, Double snr, Integer peopleCount) {
		this.sensor = sensor;
		this.fCnt = fCnt;
		this.gatewayId = gatewayId;
		this.receivedAt = receivedAt;
		this.occupied = occupied;
		this.battery = battery;
		this.rssi = rssi;
		this.snr = snr;
		this.peopleCount = peopleCount;
	}

	public Long getId() {
		return id;
	}

	public Sensor getSensor() {
		return sensor;
	}

	public int getFCnt() {
		return fCnt;
	}

	public String getGatewayId() {
		return gatewayId;
	}

	public Instant getReceivedAt() {
		return receivedAt;
	}

	public boolean isOccupied() {
		return occupied;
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

	public Integer getPeopleCount() {
		return peopleCount;
	}

}
