package dev.ghostbooking.server.common.exception;

import org.springframework.http.HttpStatus;

/** 404, e.g. new NotFoundException("Space", 42) gives "Space 42 not found." */
public class NotFoundException extends ApiException {

	public NotFoundException(String what, Object id) {
		super(HttpStatus.NOT_FOUND, what + " " + id + " not found.");
	}

}
