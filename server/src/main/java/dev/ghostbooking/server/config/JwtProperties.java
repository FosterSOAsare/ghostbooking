package dev.ghostbooking.server.config;

import java.time.Duration;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

/**
 * ghostbooking.jwt.*: the key that signs tokens (base64, at least 32 bytes, from JWT_SECRET in .env) and how long
 * a token lasts.
 */
@Validated
@ConfigurationProperties("ghostbooking.jwt")
public record JwtProperties(@NotBlank String secret, @NotNull Duration ttl) {
}
