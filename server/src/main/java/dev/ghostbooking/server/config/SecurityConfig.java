package dev.ghostbooking.server.config;

import java.util.Base64;
import java.util.stream.Stream;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.security.oauth2.server.resource.web.BearerTokenResolver;
import org.springframework.security.oauth2.server.resource.web.DefaultBearerTokenResolver;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.servlet.util.matcher.PathPatternRequestMatcher;
import org.springframework.security.web.util.matcher.OrRequestMatcher;
import org.springframework.security.web.util.matcher.RequestMatcher;

/**
 * Stateless token auth: register and login return a signed JWT, and every other request sends it as a Bearer
 * token. No sessions or cookies, so no CSRF token is needed. /api/admin/** and the list of bookings are for
 * ADMIN only.
 */
@Configuration
@EnableConfigurationProperties(JwtProperties.class)
public class SecurityConfig {

	@Bean
	SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
		return http
			.csrf(csrf -> csrf.disable())
			.sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
			.authorizeHttpRequests(auth -> auth
				.requestMatchers(HttpMethod.POST, "/api/auth/register", "/api/auth/login").permitAll()
				.requestMatchers(SITE).permitAll()
				.requestMatchers(HttpMethod.GET, "/api/health", "/api/stream").permitAll()
				.requestMatchers("/error").permitAll()
				.requestMatchers("/api/admin/**").hasRole("ADMIN")
				// It says who booked what
				.requestMatchers(HttpMethod.GET, "/api/bookings").hasRole("ADMIN")
				.anyRequest().authenticated())
			.oauth2ResourceServer(server -> server.bearerTokenResolver(siteIgnoresToken())
				.jwt(jwt -> jwt.jwtAuthenticationConverter(roleConverter())))
			.httpBasic(basic -> basic.disable())
			.formLogin(form -> form.disable())
			.logout(logout -> logout.disable())
			.build();
	}

	/** Buildings, floors and spaces: anyone can read them, signed in or not. */
	private static final RequestMatcher SITE = new OrRequestMatcher(
			Stream.of("/api/buildings", "/api/buildings/*", "/api/buildings/*/floors/*/spaces", "/api/spaces", "/api/spaces/*")
				.map(path -> (RequestMatcher) PathPatternRequestMatcher.withDefaults().matcher(HttpMethod.GET, path))
				.toList());

	/**
	 * An expired token left in the browser would otherwise make these public reads fail with 401. ?mine=true is the
	 * exception: it needs to know who is asking.
	 */
	private static BearerTokenResolver siteIgnoresToken() {
		var resolver = new DefaultBearerTokenResolver();
		return request -> SITE.matches(request) && !"true".equals(request.getParameter("mine")) ? null
				: resolver.resolve(request);
	}

	/** bcrypt, the same format as the seeded accounts. */
	@Bean
	PasswordEncoder passwordEncoder() {
		return new BCryptPasswordEncoder();
	}

	@Bean
	JwtEncoder jwtEncoder(JwtProperties properties) {
		return NimbusJwtEncoder.withSecretKey(key(properties)).build();
	}

	@Bean
	JwtDecoder jwtDecoder(JwtProperties properties) {
		return NimbusJwtDecoder.withSecretKey(key(properties)).macAlgorithm(MacAlgorithm.HS256).build();
	}

	/** The token's "role" claim becomes the ROLE_USER or ROLE_ADMIN authority. */
	private static JwtAuthenticationConverter roleConverter() {
		var authorities = new JwtGrantedAuthoritiesConverter();
		authorities.setAuthoritiesClaimName("role");
		authorities.setAuthorityPrefix("ROLE_");
		var converter = new JwtAuthenticationConverter();
		converter.setJwtGrantedAuthoritiesConverter(authorities);
		return converter;
	}

	private static SecretKey key(JwtProperties properties) {
		byte[] bytes = Base64.getDecoder().decode(properties.secret());
		if (bytes.length < 32) {
			throw new IllegalStateException("JWT_SECRET must be at least 32 bytes once base64-decoded");
		}
		return new SecretKeySpec(bytes, "HmacSHA256");
	}

}
