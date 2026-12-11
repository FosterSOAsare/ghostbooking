package dev.ghostbooking.server.auth.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.ErrorResponseException;

/** 409: the username or email already belongs to an account. */
public class AccountExistsException extends ErrorResponseException {

	public AccountExistsException(String field, String message) {
		super(HttpStatus.CONFLICT, problem(field, message), null);
	}

	private static ProblemDetail problem(String field, String message) {
		var problem = ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, message);
		problem.setTitle("Account already exists");
		// Same shape as validation errors, so the client can show it under the field.
		problem.setProperty("errors", java.util.Map.of(field, message));
		return problem;
	}

}
