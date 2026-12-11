package dev.ghostbooking.server.auth.dto;

import java.util.Locale;

import jakarta.validation.constraints.NotBlank;

/** POST /api/auth/login. The username is trimmed and lowercased, as when the account was created. */
public record LoginRequest(

		@NotBlank(message = "Username is required.")
		String username,

		@NotBlank(message = "Password is required.")
		String password) {

	public LoginRequest {
		username = username == null ? null : username.trim().toLowerCase(Locale.ROOT);
	}

}
