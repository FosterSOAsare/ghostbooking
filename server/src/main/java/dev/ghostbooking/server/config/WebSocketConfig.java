package dev.ghostbooking.server.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

/**
 * STOMP over WebSocket at /ws. Pages subscribe to topics and get a small message when something there changes,
 * then refetch what they show. Anyone can connect; a token in the CONNECT frame signs the session in
 * (StompAuthInterceptor).
 *
 * TODO:
 * - /topic/buildings/{id}: bookings in that building changed (bookings list, map)
 * - /topic/spaces/{id}: that space's booked times changed (booking modal)
 * - /user/queue/bookings: the signed-in person's own bookings changed (Your bookings)
 * - send them after the commit, from BookingChanged, then remove the SSE stream
 */
@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

	private final StompAuthInterceptor auth;

	public WebSocketConfig(StompAuthInterceptor auth) {
		this.auth = auth;
	}

	// In development the page is served by Vite on another port, which forwards /ws here.
	@Override
	public void registerStompEndpoints(StompEndpointRegistry registry) {
		registry.addEndpoint("/ws").setAllowedOriginPatterns("http://localhost:[*]");
	}

	// Spring's in-memory broker; with several servers this becomes a shared one (e.g. RabbitMQ).
	@Override
	public void configureMessageBroker(MessageBrokerRegistry registry) {
		registry.enableSimpleBroker("/topic", "/queue");
		registry.setUserDestinationPrefix("/user");
	}

	// Every frame from a browser passes through here; the interceptor reads the token on CONNECT.
	@Override
	public void configureClientInboundChannel(ChannelRegistration registration) {
		registration.interceptors(this.auth);
	}

}
