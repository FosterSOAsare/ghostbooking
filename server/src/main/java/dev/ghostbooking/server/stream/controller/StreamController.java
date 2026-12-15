package dev.ghostbooking.server.stream.controller;

import java.io.IOException;

import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import dev.ghostbooking.server.stream.service.StreamService;

/** Public, like the bookings list, so a browser EventSource (which cannot send a token) can open it. */
@RestController
public class StreamController {

	private final StreamService stream;

	public StreamController(StreamService stream) {
		this.stream = stream;
	}

	@GetMapping(path = "/api/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
	public SseEmitter stream() throws IOException {
		return stream.open();
	}

}
