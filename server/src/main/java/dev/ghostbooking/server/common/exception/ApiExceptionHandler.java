package dev.ghostbooking.server.common.exception;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

import dev.ghostbooking.server.common.dto.ErrorResponse;

/** Every error answers {"message": "..."}. */
@RestControllerAdvice
public class ApiExceptionHandler extends ResponseEntityExceptionHandler {

	@ExceptionHandler(ApiException.class)
	ResponseEntity<ErrorResponse> handleApi(ApiException ex) {
		return ResponseEntity.status(ex.getStatus()).body(new ErrorResponse(ex.getMessage()));
	}

	// An empty field fails several rules; "required" is the message to show.
	@Override
	protected ResponseEntity<Object> handleMethodArgumentNotValid(MethodArgumentNotValidException ex,
			HttpHeaders headers, HttpStatusCode status, WebRequest request) {
		var errors = ex.getBindingResult().getAllErrors();
		var error = errors.stream().filter((e) -> "NotBlank".equals(e.getCode())).findFirst().orElse(errors.get(0));
		return ResponseEntity.badRequest().headers(headers).body(new ErrorResponse(error.getDefaultMessage()));
	}

	// Spring's own errors (unreadable JSON, wrong method...) come as Problem Details.
	@Override
	protected ResponseEntity<Object> createResponseEntity(Object body, HttpHeaders headers, HttpStatusCode statusCode,
			WebRequest request) {
		String message = body instanceof ProblemDetail problem && problem.getDetail() != null ? problem.getDetail()
				: HttpStatus.valueOf(statusCode.value()).getReasonPhrase();
		return ResponseEntity.status(statusCode).headers(headers).body(new ErrorResponse(message));
	}

}
