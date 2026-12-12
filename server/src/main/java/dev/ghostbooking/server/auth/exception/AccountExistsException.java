package dev.ghostbooking.server.auth.exception;

import org.springframework.http.HttpStatus;

import dev.ghostbooking.server.common.exception.ApiException;

/** 409: the username or email already belongs to an account. */
public class AccountExistsException extends ApiException {

	public AccountExistsException(String message) {
		super(HttpStatus.CONFLICT, message);
	}

}
