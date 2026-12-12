package dev.ghostbooking.server.common.exception;

import org.springframework.http.HttpStatus;

/** An error whose message is safe to show to the user as is. */
public class ApiException extends RuntimeException {

	private final HttpStatus status;

	public ApiException(HttpStatus status, String message) {
		super(message);
		this.status = status;
	}

	public HttpStatus getStatus() {
		return status;
	}

}
