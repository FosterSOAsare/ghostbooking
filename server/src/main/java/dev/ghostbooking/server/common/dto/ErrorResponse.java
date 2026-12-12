package dev.ghostbooking.server.common.dto;

/** The body of every error response, e.g. {"message": "This username is taken."}. */
public record ErrorResponse(String message) {
}
