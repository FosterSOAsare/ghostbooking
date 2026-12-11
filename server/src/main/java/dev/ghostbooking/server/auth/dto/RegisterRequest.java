package dev.ghostbooking.server.auth.dto;

import java.util.Locale;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * POST /api/auth/register. The same rules as the client's register form. Username and email are trimmed and
 * lowercased before validation, so "Lea " and "lea" are the same account.
 */
public record RegisterRequest(

		@NotBlank(message = "Username is required.")
		@Size(min = 3, max = 50, message = "Between 3 and 50 characters.")
		String username,

		@NotBlank(message = "Email is required.")
		@Email(message = "Enter a valid email.")
		@Size(max = 254, message = "At most 254 characters.")
		String email,

		// bcrypt only reads the first 72 bytes of a password.
		@NotBlank(message = "Password is required.")
		@Size(min = 8, max = 72, message = "Between 8 and 72 characters.")
		String password) {

	public RegisterRequest {
		username = username == null ? null : username.trim().toLowerCase(Locale.ROOT);
		email = email == null ? null : email.trim().toLowerCase(Locale.ROOT);
	}

}
