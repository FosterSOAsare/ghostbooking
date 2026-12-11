package dev.ghostbooking.server.auth.dto;

import dev.ghostbooking.server.user.entity.AppUser;

/** The signed-in person, without the password hash. */
public record UserResponse(Long id, String username, String email, AppUser.Role role) {

	public static UserResponse from(AppUser user) {
		return new UserResponse(user.getId(), user.getUsername(), user.getEmail(), user.getRole());
	}

}
