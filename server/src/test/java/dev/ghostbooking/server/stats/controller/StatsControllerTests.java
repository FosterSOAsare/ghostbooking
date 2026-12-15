package dev.ghostbooking.server.stats.controller;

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

/** What the numbers are is in StatsServiceTests. */
@SpringBootTest
@AutoConfigureMockMvc
class StatsControllerTests {

	@Autowired
	MockMvc mvc;

	private String tokenFor(String username) throws Exception {
		String body = mvc
			.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
				.content("{\"username\": \"" + username + "\", \"password\": \"password\"}"))
			.andReturn()
			.getResponse()
			.getContentAsString();
		return body.replaceAll(".*\"token\":\"([^\"]+)\".*", "$1");
	}

	@Test
	void onlyAdminsCanSeeTheStats() throws Exception {
		mvc.perform(get("/api/admin/stats")).andExpect(status().isUnauthorized());
		mvc.perform(get("/api/admin/stats").header("Authorization", "Bearer " + tokenFor("lea")))
			.andExpect(status().isForbidden());
		mvc.perform(get("/api/admin/stats").header("Authorization", "Bearer " + tokenFor("admin")))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.bookings.released").isNumber())
			.andExpect(jsonPath("$.buildings.length()").value(6))
			.andExpect(jsonPath("$.sensors").value(231))
			.andExpect(jsonPath("$.day[0].time").value("08:00"));
	}

}
