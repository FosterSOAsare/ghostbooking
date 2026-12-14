package dev.ghostbooking.server.building.entity;

import dev.ghostbooking.server.sensor.entity.Sensor;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;

/** A desk or a meeting room. Both are booked, checked in and released the same way. */
@Entity
public class Space {

	public enum Type {
		DESK, ROOM
	}

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "floor_id")
	private Floor floor;

	/** Says where it is, e.g. "D-04" or "Atlas". Unique on its floor. */
	private String name;

	@Enumerated(EnumType.STRING)
	private Type type;

	/** Seats, for rooms only; null for desks. */
	private Integer capacity;

	/**
	 * Null for a space that uses QR check-in. Hibernate loads this side of a one-to-one straight away, one query
	 * per space, so queries that load spaces join-fetch it.
	 */
	@OneToOne(mappedBy = "space", fetch = FetchType.LAZY)
	private Sensor sensor;

	protected Space() {
	}

	public static Space desk(Floor floor, String name) {
		var space = new Space();
		space.floor = floor;
		space.name = name;
		space.type = Type.DESK;
		return space;
	}

	public static Space room(Floor floor, String name, int capacity) {
		var space = new Space();
		space.floor = floor;
		space.name = name;
		space.type = Type.ROOM;
		space.capacity = capacity;
		return space;
	}

	public Long getId() {
		return id;
	}

	public Floor getFloor() {
		return floor;
	}

	public String getName() {
		return name;
	}

	public Type getType() {
		return type;
	}

	public Integer getCapacity() {
		return capacity;
	}

	public Sensor getSensor() {
		return sensor;
	}

}
