package dev.ghostbooking.server.config;

import static org.assertj.core.api.Assertions.assertThat;

import java.lang.reflect.Type;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.TimeUnit;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.messaging.converter.StringMessageConverter;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.messaging.simp.stomp.StompFrameHandler;
import org.springframework.messaging.simp.stomp.StompHeaders;
import org.springframework.messaging.simp.stomp.StompSession;
import org.springframework.messaging.simp.stomp.StompSessionHandlerAdapter;
import org.springframework.web.socket.WebSocketHttpHeaders;
import org.springframework.web.socket.client.standard.StandardWebSocketClient;
import org.springframework.web.socket.messaging.WebSocketStompClient;

import dev.ghostbooking.server.auth.service.TokenService;
import dev.ghostbooking.server.user.repository.AppUserRepository;

/** Connects to /ws on a real port, as the browser does. */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class WebSocketTests {

	@LocalServerPort
	int port;

	@Autowired
	SimpMessagingTemplate messages;

	@Autowired
	TokenService tokens;

	@Autowired
	AppUserRepository users;

	private StompSession connect(String token) throws Exception {
		var client = new WebSocketStompClient(new StandardWebSocketClient());
		client.setMessageConverter(new StringMessageConverter());
		var headers = new StompHeaders();
		if (token != null) {
			headers.add("Authorization", "Bearer " + token);
		}
		return client
			.connectAsync("ws://localhost:" + port + "/ws", new WebSocketHttpHeaders(), headers,
					new StompSessionHandlerAdapter() {
					})
			.get(5, TimeUnit.SECONDS);
	}

	private BlockingQueue<String> subscribe(StompSession session, String destination) throws Exception {
		BlockingQueue<String> received = new LinkedBlockingQueue<>();
		session.subscribe(destination, new StompFrameHandler() {
			@Override
			public Type getPayloadType(StompHeaders headers) {
				return String.class;
			}

			@Override
			public void handleFrame(StompHeaders headers, Object payload) {
				received.add((String) payload);
			}
		});
		return received;
	}

	private String tokenFor(String username) {
		return tokens.issue(users.findByUsername(username).orElseThrow());
	}

	@Test
	void anyoneCanConnectWithoutAToken() throws Exception {
		StompSession guest = connect(null);
		assertThat(guest.isConnected()).isTrue();
		guest.disconnect();
	}

	@Test
	void aBadTokenConnectsAsAGuest() throws Exception {
		StompSession guest = connect("expired.or.bad");
		assertThat(guest.isConnected()).isTrue();
		guest.disconnect();
	}

	@Test
	void theTokenSignsTheSessionInForPersonalMessages() throws Exception {
		StompSession lea = connect(tokenFor("lea"));
		StompSession hugo = connect(tokenFor("hugo"));
		BlockingQueue<String> leas = subscribe(lea, "/user/queue/test");
		BlockingQueue<String> hugos = subscribe(hugo, "/user/queue/test");

		// Subscriptions are registered asynchronously and the simple broker sends no receipts: resend until one arrives.
		String got = null;
		for (int i = 0; i < 50 && got == null; i++) {
			messages.convertAndSendToUser("lea", "/queue/test", "for lea");
			got = leas.poll(100, TimeUnit.MILLISECONDS);
		}

		assertThat(got).isEqualTo("for lea");
		assertThat(hugos.poll(500, TimeUnit.MILLISECONDS)).isNull();
		lea.disconnect();
		hugo.disconnect();
	}

}
