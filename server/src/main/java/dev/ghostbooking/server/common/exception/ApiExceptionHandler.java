package dev.ghostbooking.server.common.exception;

import java.util.LinkedHashMap;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

/**
 * Every error is a Problem Details body (RFC 9457): status, title, detail. Validation errors add "errors", one
 * message per field, e.g. {"errors": {"email": "Enter a valid email."}}, for the client to show under each field.
 */
@RestControllerAdvice
public class ApiExceptionHandler extends ResponseEntityExceptionHandler {

	@Override
	protected ResponseEntity<Object> handleMethodArgumentNotValid(MethodArgumentNotValidException ex,
			HttpHeaders headers, HttpStatusCode status, WebRequest request) {
		var errors = new LinkedHashMap<String, String>();
		// One message per field. An empty field fails several rules; "required" is the one to show.
		for (var error : ex.getBindingResult().getFieldErrors()) {
			if ("NotBlank".equals(error.getCode()) || !errors.containsKey(error.getField())) {
				errors.put(error.getField(), error.getDefaultMessage());
			}
		}
		var problem = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "Some fields are not valid.");
		problem.setTitle("Invalid request");
		problem.setProperty("errors", errors);
		return handleExceptionInternal(ex, problem, headers, HttpStatus.BAD_REQUEST, request);
	}

}
