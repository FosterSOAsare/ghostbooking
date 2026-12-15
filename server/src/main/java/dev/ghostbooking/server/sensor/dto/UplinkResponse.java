package dev.ghostbooking.server.sensor.dto;

/** What a sensor's message did. */
public record UplinkResponse(Result result) {

	public enum Result {
		/** Someone arrived: the waiting booking is checked in. */
		CHECKED_IN,
		/** Someone left: the checked-in booking is over and the space is free. */
		ENDED,
		STILL_THERE, NOT_ARRIVED,
		/** Someone arrived more than 15 minutes after the start. */
		TOO_LATE,
		NO_BOOKING,
		/** Received before: ignored. */
		DUPLICATE,
		/** A newer message was handled first: stored, but changes nothing. */
		OUT_OF_ORDER
	}

}
