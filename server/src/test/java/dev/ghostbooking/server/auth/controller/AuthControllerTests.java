package dev.ghostbooking.server.auth.controller;

import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.emptyString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

/** Runs against the local database; each test is rolled back, so no test accounts are left behind. */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class AuthControllerTests {

	@Autowired
	MockMvc mvc;

	private ResultActions postJson(String path, String json) throws Exception {
		return mvc.perform(post(path).contentType(MediaType.APPLICATION_JSON).content(json));
	}

	@Test
	void registerCreatesAUserAndSignsThemIn() throws Exception {
		postJson("/api/auth/register", """
				{"username": "  Nora ", "email": "Nora@Example.com", "password": "correct-horse"}
				""")
			.andExpect(status().isCreated())
			.andExpect(jsonPath("$.token", not(emptyString())))
			.andExpect(jsonPath("$.tokenType").value("Bearer"))
			.andExpect(jsonPath("$.user.username").value("nora"))
			.andExpect(jsonPath("$.user.email").value("nora@example.com"))
			.andExpect(jsonPath("$.user.role").value("USER"))
			.andExpect(jsonPath("$.user.passwordHash").doesNotExist());
	}

	@Test
	void registerRejectsInvalidFields() throws Exception {
		postJson("/api/auth/register", """
				{"username": "", "email": "not-an-email", "password": "short"}
				""")
			.andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.errors.username").value("Username is required."))
			.andExpect(jsonPath("$.errors.email").value("Enter a valid email."))
			.andExpect(jsonPath("$.errors.password").value("Between 8 and 72 characters."));
	}

	@Test
	void registerRejectsATakenUsername() throws Exception {
		postJson("/api/auth/register", """
				{"username": "LEA", "email": "someone@example.com", "password": "correct-horse"}
				""")
			.andExpect(status().isConflict())
			.andExpect(jsonPath("$.errors.username").value("This username is taken."));
	}

	@Test
	void registerRejectsATakenEmail() throws Exception {
		postJson("/api/auth/register", """
				{"username": "someone", "email": "lea@ghostbooking.dev", "password": "correct-horse"}
				""")
			.andExpect(status().isConflict())
			.andExpect(jsonPath("$.errors.email").value("An account already uses this email."));
	}

	@Test
	void loginReturnsATokenWithTheRole() throws Exception {
		postJson("/api/auth/login", """
				{"username": "Admin", "password": "password"}
				""")
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.token", not(emptyString())))
			.andExpect(jsonPath("$.user.role").value("ADMIN"));
	}

	@Test
	void loginRejectsAWrongPasswordOrUnknownUser() throws Exception {
		postJson("/api/auth/login", """
				{"username": "admin", "password": "wrong-password"}
				""")
			.andExpect(status().isUnauthorized())
			.andExpect(jsonPath("$.detail").value("Wrong username or password."));
		postJson("/api/auth/login", """
				{"username": "nobody", "password": "password"}
				""")
			.andExpect(status().isUnauthorized())
			.andExpect(jsonPath("$.detail").value("Wrong username or password."));
	}

	@Test
	void loginRejectsMissingFields() throws Exception {
		postJson("/api/auth/login", "{}")
			.andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.errors.username").value("Username is required."))
			.andExpect(jsonPath("$.errors.password").value("Password is required."));
	}

	private String tokenFor(String username) throws Exception {
		String body = postJson("/api/auth/login", "{\"username\": \"" + username + "\", \"password\": \"password\"}")
			.andReturn()
			.getResponse()
			.getContentAsString();
		return body.replaceAll(".*\"token\":\"([^\"]+)\".*", "$1");
	}

	@Test
	void meReturnsTheSignedInUser() throws Exception {
		mvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + tokenFor("hugo")))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.username").value("hugo"))
			.andExpect(jsonPath("$.email").value("hugo@ghostbooking.dev"))
			.andExpect(jsonPath("$.role").value("USER"))
			.andExpect(jsonPath("$.passwordHash").doesNotExist());
	}

	@Test
	void meNeedsAValidToken() throws Exception {
		mvc.perform(get("/api/auth/me")).andExpect(status().isUnauthorized());
		mvc.perform(get("/api/auth/me").header("Authorization", "Bearer not.a.token")).andExpect(status().isUnauthorized());
	}

	@Test
	void otherEndpointsNeedTheToken() throws Exception {
		mvc.perform(get("/api/anything")).andExpect(status().isUnauthorized());
		mvc.perform(get("/api/health")).andExpect(status().isOk());

		String token = tokenFor("lea");

		// With a valid token the request gets past security: 404 because the endpoint does not exist yet.
		mvc.perform(get("/api/anything").header("Authorization", "Bearer " + token)).andExpect(status().isNotFound());
		// A USER token is refused on admin endpoints.
		mvc.perform(get("/api/admin/anything").header("Authorization", "Bearer " + token))
			.andExpect(status().isForbidden());
	}

}
