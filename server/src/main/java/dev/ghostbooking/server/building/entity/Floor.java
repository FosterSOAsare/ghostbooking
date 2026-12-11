package dev.ghostbooking.server.building.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;

@Entity
public class Floor {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "building_id")
	private Building building;

	/** "Floor 3" or "Ground floor". */
	private String name;

	/** Sort order: 0 is the ground floor. */
	private int level;

	protected Floor() {
	}

	public Floor(Building building, String name, int level) {
		this.building = building;
		this.name = name;
		this.level = level;
	}

	public Long getId() {
		return id;
	}

	public Building getBuilding() {
		return building;
	}

	public String getName() {
		return name;
	}

	public int getLevel() {
		return level;
	}

}
