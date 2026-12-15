package dev.ghostbooking.server.stream.service;

import java.io.IOException;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.Executor;
import java.util.concurrent.Executors;

import org.springframework.context.event.ContextClosedEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import dev.ghostbooking.server.booking.event.BookingChanged;
import dev.ghostbooking.server.building.service.SiteService;

/**
 * Server-sent events to every open page. "space" carries a space whose booking changed, with its new status and
 * never who booked it. "slot" says a new 15-minute slot started, so any space may have changed.
 */
@Service
public class StreamService {

	private final Set<SseEmitter> emitters = ConcurrentHashMap.newKeySet();

	// One thread, so two changes to a space are read and sent in order, and nobody waits for it while booking.
	private final Executor sender = Executors.newSingleThreadExecutor(Thread.ofVirtual().name("stream").factory());

	private final SiteService site;

	public StreamService(SiteService site) {
		this.site = site;
	}

	public SseEmitter open() throws IOException {
		// 0: no timeout. If the connection drops, the page connects again.
		var emitter = new SseEmitter(0L);
		emitters.add(emitter);
		emitter.onCompletion(() -> emitters.remove(emitter));
		emitter.onError(ex -> emitters.remove(emitter));
		// Nothing reaches the browser until something is sent, so it would not know it is connected.
		emitter.send(SseEmitter.event().comment("connected"));
		return emitter;
	}

	/** Runs after the commit, so the status read here includes the change. */
	@TransactionalEventListener
	void bookingChanged(BookingChanged event) {
		sender.execute(() -> send("space", site.getSpaceWithStatus(event.spaceId())));
	}

	/** Bookings start and end on the quarter hour. One second past it, so the old slot is surely over. */
	@Scheduled(cron = "1 0/15 * * * *")
	void slotStarted() {
		sender.execute(() -> send("slot", "started"));
	}

	/** Open streams would otherwise hold up the server's shutdown. */
	@EventListener(ContextClosedEvent.class)
	void close() {
		emitters.forEach(SseEmitter::complete);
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
