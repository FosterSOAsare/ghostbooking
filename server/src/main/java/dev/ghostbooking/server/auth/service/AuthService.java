package dev.ghostbooking.server.auth.service;

import org.hibernate.exception.ConstraintViolationException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import dev.ghostbooking.server.auth.dto.AuthResponse;
import dev.ghostbooking.server.auth.dto.LoginRequest;
import dev.ghostbooking.server.auth.dto.RegisterRequest;
import dev.ghostbooking.server.auth.dto.UserResponse;
import dev.ghostbooking.server.auth.exception.AccountExistsException;
import dev.ghostbooking.server.auth.exception.AccountNotFoundException;
import dev.ghostbooking.server.auth.exception.InvalidCredentialsException;
import dev.ghostbooking.server.user.entity.AppUser;
import dev.ghostbooking.server.user.repository.AppUserRepository;

/** Creates accounts and signs people in. Both return a token, so a new account is signed in straight away. */
@Service
public class AuthService {

	private final AppUserRepository users;

	private final PasswordEncoder passwordEncoder;

	private final TokenService tokens;

	/** Checked when the username does not exist, so a wrong username takes as long as a wrong password. */
	private final String dummyHash;

	public AuthService(AppUserRepository users, PasswordEncoder passwordEncoder, TokenService tokens) {
		this.users = users;
		this.passwordEncoder = passwordEncoder;
		this.tokens = tokens;
		this.dummyHash = passwordEncoder.encode("not-a-real-password");
	}

	/**
	 * New accounts are always USER; admins are created in the database. Taken usernames and emails are caught by
	 * the UNIQUE constraints, not checked first, so two sign-ups at the same moment cannot both get through.
	 */
	@Transactional
	public AuthResponse register(RegisterRequest request) {
		var user = new AppUser(request.username(), request.email(), passwordEncoder.encode(request.password()),
				AppUser.Role.USER);
		try {
			// Flush now so the INSERT, and any constraint error, happens here rather than at commit.
			user = users.saveAndFlush(user);
		}
		catch (DataIntegrityViolationException ex) {
			throw taken(ex);
		}
		return respond(user);
	}

	/** Says which field is taken from the constraint that failed (names from V1__create_tables.sql). */
	private static RuntimeException taken(DataIntegrityViolationException ex) {
		String constraint = ex.getCause() instanceof ConstraintViolationException cve ? cve.getConstraintName() : null;
		if ("app_user_email_key".equals(constraint)) {
			return new AccountExistsException("email", "An account already uses this email.");
		}
		if ("app_user_username_key".equals(constraint)) {
			return new AccountExistsException("username", "This username is taken.");
		}
		return ex;
	}

	@Transactional(readOnly = true)
	public AuthResponse login(LoginRequest request) {
		var user = users.findByUsername(request.username()).orElse(null);
		var hash = user != null ? user.getPasswordHash() : dummyHash;
		if (!passwordEncoder.matches(request.password(), hash) || user == null) {
			throw new InvalidCredentialsException();
		}
		return respond(user);
	}

	/** The signed-in person, read fresh from the database (the token only names them). */
	@Transactional(readOnly = true)
	public UserResponse currentUser(String username) {
		return users.findByUsername(username).map(UserResponse::from).orElseThrow(AccountNotFoundException::new);
	}

	private AuthResponse respond(AppUser user) {
		return new AuthResponse(tokens.issue(user), tokens.ttlSeconds(), UserResponse.from(user));
	}

}
