package dev.ghostbooking.server.config;

import java.time.Clock;
import java.time.ZoneId;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * The clock for "now" and "today". The offices are in Lille, so days start at midnight Paris time. Tests swap in
 * a fixed clock; a fast-forward demo clock can replace it later.
 */
@Configuration
public class TimeConfig {

	@Bean
	Clock clock(@Value("${ghostbooking.zone:Europe/Paris}") String zone) {
		return Clock.system(ZoneId.of(zone));
	}

}
