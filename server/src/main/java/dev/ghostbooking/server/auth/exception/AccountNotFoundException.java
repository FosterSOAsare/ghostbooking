package dev.ghostbooking.server.auth.exception;

import org.springframework.http.HttpStatus;

import dev.ghostbooking.server.common.exception.ApiException;

/** 401: the token is valid but its account no longer exists, so the client should sign in again. */
public class AccountNotFoundException extends ApiException {

	public AccountNotFoundException() {
		super(HttpStatus.UNAUTHORIZED, "This account no longer exists.");
	}

}
