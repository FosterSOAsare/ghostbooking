package dev.ghostbooking.server.stream.service;

import java.io.IOException;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.stereotype.Service;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import dev.ghostbooking.server.booking.event.BookingChanged;

/**
 * Server-sent events to every open page. Events only say what changed; pages then refetch what they show.
 * Sent after the commit, so a page that refetches sees the change.
 */
@Service
public class StreamService {

	private final Set<SseEmitter> emitters = ConcurrentHashMap.newKeySet();

	public SseEmitter open() {
		// 0: no timeout. If the connection drops, the browser reconnects on its own.
		var emitter = new SseEmitter(0L);
		emitters.add(emitter);
		emitter.onCompletion(() -> emitters.remove(emitter));
		emitter.onError(ex -> emitters.remove(emitter));
		return emitter;
	}

	@TransactionalEventListener
	void bookingChanged(BookingChanged event) {
		send("bookings", event);
	}

	private void send(String name, Object data) {
		for (var emitter : emitters) {
			try {
				emitter.send(SseEmitter.event().name(name).data(data));
			}
			catch (IOException | IllegalStateException ex) {
				emitters.remove(emitter);
			}
		}
	}

}
