package dev.ghostbooking.server.booking.entity;

import java.time.Instant;

import dev.ghostbooking.server.building.entity.Space;
import dev.ghostbooking.server.user.entity.AppUser;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;

/**
 * One person's booking of a space for a time range. The database rejects a booking that overlaps another
 * active one on the same space (see booking_no_overlap in the migration).
 */
@Entity
public class Booking {

	/**
	 * BOOKED -> CHECKED_IN -> ENDED (end time, QR check-out, or the sensor sees nobody for 15 minutes).
	 * BOOKED -> RELEASED when nobody checks in within 15 minutes of the start: a ghost booking.
	 */
	public enum Status {
		BOOKED, CHECKED_IN, RELEASED, ENDED
	}

	/** A sensor reading or a QR scan both count as checking in. */
	public enum CheckInSource {
		SENSOR, QR
	}

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "space_id")
	private Space space;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "user_id")
	private AppUser user;

	@Column(name = "start_at")
	private Instant startAt;

	@Column(name = "end_at")
	private Instant endAt;

	@Enumerated(EnumType.STRING)
	private Status status;

	@Column(name = "checked_in_at")
	private Instant checkedInAt;

	@Enumerated(EnumType.STRING)
	@Column(name = "check_in_source")
	private CheckInSource checkInSource;

	/** Since when the sensor has seen nobody there; null while the person is there. */
	@Column(name = "away_since")
	private Instant awaySince;

	/** When it was released, checked out, or ended because the sensor saw nobody for 15 minutes. */
	@Column(name = "ended_at")
	private Instant endedAt;

	@Column(name = "created_at", insertable = false, updatable = false)
	private Instant createdAt;

	protected Booking() {
	}

	public Booking(Space space, AppUser user, Instant startAt, Instant endAt) {
		this.space = space;
		this.user = user;
		this.startAt = startAt;
		this.endAt = endAt;
		this.status = Status.BOOKED;
	}

	public void checkIn(Instant at, CheckInSource source) {
		this.status = Status.CHECKED_IN;
		this.checkedInAt = at;
		this.checkInSource = source;
	}

	/** Nobody checked in within 15 minutes of the start. */
	public void release(Instant at) {
		this.status = Status.RELEASED;
		this.endedAt = at;
	}

	/** Checked out, its time is over, or the sensor saw nobody for 15 minutes. */
	public void end(Instant at) {
		this.status = Status.ENDED;
		this.endedAt = at;
	}

	public void leave(Instant at) {
		this.awaySince = at;
	}

	public void comeBack() {
		this.awaySince = null;
	}

	public Long getId() {
		return id;
	}

	public Space getSpace() {
		return space;
	}

	public AppUser getUser() {
		return user;
	}

	public Instant getStartAt() {
		return startAt;
	}

	public Instant getEndAt() {
		return endAt;
	}

	public Status getStatus() {
		return status;
	}

	public Instant getCheckedInAt() {
		return checkedInAt;
	}

	public CheckInSource getCheckInSource() {
		return checkInSource;
	}

	public Instant getAwaySince() {
		return awaySince;
	}

	public Instant getEndedAt() {
		return endedAt;
	}

	public Instant getCreatedAt() {
		return createdAt;
	}

}
