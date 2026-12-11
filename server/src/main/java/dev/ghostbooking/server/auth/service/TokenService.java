package dev.ghostbooking.server.auth.service;

import java.time.Instant;

import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;

import dev.ghostbooking.server.config.JwtProperties;
import dev.ghostbooking.server.user.entity.AppUser;

/** Signs the access token (a JWT) that the client sends with each request. */
@Service
public class TokenService {

	static final String ISSUER = "ghostbooking";

	private final JwtEncoder encoder;

	private final JwtProperties properties;

	public TokenService(JwtEncoder encoder, JwtProperties properties) {
		this.encoder = encoder;
		this.properties = properties;
	}

	public String issue(AppUser user) {
		var now = Instant.now();
		var claims = JwtClaimsSet.builder()
			.issuer(ISSUER)
			.subject(user.getUsername())
			.issuedAt(now)
			.expiresAt(now.plus(properties.ttl()))
			.claim("uid", user.getId())
			// Read back as the ROLE_USER or ROLE_ADMIN authority (see SecurityConfig).
			.claim("role", user.getRole().name())
			.build();
		var header = JwsHeader.with(MacAlgorithm.HS256).build();
		return encoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
	}

	/** How long a token lasts, in seconds. */
	public long ttlSeconds() {
		return properties.ttl().toSeconds();
	}

}
