package dev.ghostbooking.server.auth.controller;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import dev.ghostbooking.server.auth.dto.AuthResponse;
import dev.ghostbooking.server.auth.dto.LoginRequest;
import dev.ghostbooking.server.auth.dto.RegisterRequest;
import dev.ghostbooking.server.auth.dto.UserResponse;
import dev.ghostbooking.server.auth.service.AuthService;
import jakarta.validation.Valid;

/** Create an account and sign in (both open), and read who is signed in (needs the token they return). */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

	private final AuthService auth;

	public AuthController(AuthService auth) {
		this.auth = auth;
	}

	@PostMapping("/register")
	@ResponseStatus(HttpStatus.CREATED)
	public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
		return auth.register(request);
	}

	@PostMapping("/login")
	public AuthResponse login(@Valid @RequestBody LoginRequest request) {
		return auth.login(request);
	}

	/** The signed-in person. The token's subject is their username. */
	@GetMapping("/me")
	public UserResponse me(@AuthenticationPrincipal Jwt jwt) {
		return auth.currentUser(jwt.getSubject());
	}

}
