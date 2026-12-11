package dev.ghostbooking.server.auth.dto;

/**
 * Returned by register and login. Send the token on later requests as "Authorization: Bearer {token}".
 * expiresIn is in seconds.
 */
public record AuthResponse(String token, String tokenType, long expiresIn, UserResponse user) {

	public AuthResponse(String token, long expiresIn, UserResponse user) {
		this(token, "Bearer", expiresIn, user);
	}

}
