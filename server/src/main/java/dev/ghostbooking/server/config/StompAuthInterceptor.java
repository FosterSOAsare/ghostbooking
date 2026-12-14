package dev.ghostbooking.server.config;

import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.stereotype.Component;

/**
 * Reads the sign-in token from the STOMP CONNECT frame, as a browser WebSocket cannot send an Authorization
 * header. No token, or a bad one, connects as a guest: guests still get the public topics, only /user/queue/**
 * needs the user.
 */
@Component
public class StompAuthInterceptor implements ChannelInterceptor {

	private final JwtDecoder decoder;

	private final JwtAuthenticationConverter converter;

	public StompAuthInterceptor(JwtDecoder decoder, JwtAuthenticationConverter converter) {
		this.decoder = decoder;
		this.converter = converter;
	}

	/**
	 * Entry point: runs on every frame a browser sends (CONNECT, SUBSCRIBE, ...) before Spring handles it. Only
	 * CONNECT is looked at; the user set there stays with the connection.
	 */
	@Override
	public Message<?> preSend(Message<?> message, MessageChannel channel) {
		var stomp = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
		if (stomp == null || stomp.getCommand() != StompCommand.CONNECT) {
			return message;
		}
		String header = stomp.getFirstNativeHeader("Authorization");
		if (header != null && header.startsWith("Bearer ")) {
			try {
				// The session's user from now on; its name is the username, the token's subject.
				stomp.setUser(converter.convert(decoder.decode(header.substring(7))));
			}
			catch (JwtException ex) {
				// Expired or invalid: stay a guest.
			}
		}
		return message;
	}

}
