package dev.ghostbooking.server.building.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

@Entity
public class Building {

	/** How the building is drawn on the site map. */
	public enum Kind {
		TOWER, STATION, WORKSHOP, MILL, LAB, HOUSE
	}

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	private String name;

	/** Part of town, e.g. "Euralille". */
	private String area;

	/** Position on the site map, in % of its width and height. */
	@Column(name = "map_x")
	private int mapX;

	@Column(name = "map_y")
	private int mapY;

	@Enumerated(EnumType.STRING)
	private Kind kind;

	protected Building() {
	}

	public Building(String name, String area, int mapX, int mapY, Kind kind) {
		this.name = name;
		this.area = area;
		this.mapX = mapX;
		this.mapY = mapY;
		this.kind = kind;
	}

	public Long getId() {
		return id;
	}

	public String getName() {
		return name;
	}

	public String getArea() {
		return area;
	}

	public int getMapX() {
		return mapX;
	}

	public int getMapY() {
		return mapY;
	}

	public Kind getKind() {
		return kind;
	}

}
