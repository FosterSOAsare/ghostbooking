package dev.ghostbooking.server.auth.exception;

import org.springframework.http.HttpStatus;

import dev.ghostbooking.server.common.exception.ApiException;

/** 401: wrong username or password. Never says which, so usernames cannot be guessed. */
public class InvalidCredentialsException extends ApiException {

	public InvalidCredentialsException() {
		super(HttpStatus.UNAUTHORIZED, "Wrong username or password.");
	}

}
