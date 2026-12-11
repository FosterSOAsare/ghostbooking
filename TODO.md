# To do

The frontend is mapped out with sample data in an in-memory store (`client/src/features/shared/data/store.ts`)
and the clock frozen at 10:20. Everything below waits on the server.

## Server

- [ ] Docker Compose: Spring Boot, PostgreSQL and the React client in one command
- [ ] Data model: space, sensor, booking, uplink, space_state, daily_usage
- [ ] Accounts: register and sign in (the client keeps the user in memory for now)
- [ ] `POST /bookings`: 409 Conflict on double-booking (unique constraint on space + time slot), with a JUnit test where two requests race
- [ ] `DELETE /bookings/{id}`, `POST /bookings/{id}/check-in` and `/check-out` (QR)
- [ ] `POST /uplinks`: dedupe on device ID + fCnt, keep the latest state when messages arrive late
- [ ] Scheduled job every minute:
  - [ ] release bookings with no check-in within 15 minutes of the start (ghost bookings)
  - [ ] end checked-in bookings whose sensor has seen nobody for 30 minutes
  - [ ] mark sensors with no message for 30 minutes as offline
- [ ] `GET /spaces`, `GET /sensors`, `GET /usage?from=&to=`
- [ ] `GET /stream`: server-sent events for live updates
- [ ] Simulator posting uplinks: normal, chaos and sensor-failure scenarios, fast-forward clock, fixed seed
- [ ] Tests: duplicate, late message, silent sensor, person sitting still

## Frontend, once the server is up

- [ ] Replace `store.ts` and the sample data with API calls, and use `/stream` for live updates
- [ ] Real clock instead of `now = '10:20'`
- [ ] Booking modal: show the 409 message when someone else got the space first
- [ ] Wire the Check in, Check out and Cancel buttons in "Your bookings"
- [ ] Sensors tab: send the simulated reading to `POST /uplinks`
- [ ] Sensor health: offline alert ("unknown", not "free"), low battery (under 15%), weak signal from rssi
- [ ] Sensor feed tab: log of uplinks with duplicates and late messages flagged
- [ ] Usage insights: "booked 80%, actually used 52%", no-shows, auto-releases, from `/usage`
- [ ] Lazy-load the admin pages (the build warns the bundle is over 500 kB)

## To decide

- [ ] People counting in rooms: simulated count, or people scanning a QR code as they enter

## Before outreach

- [ ] README: pitch, architecture diagram, design decisions, how to run, tests
- [ ] GitHub Actions running the tests
- [ ] 2-minute demo video
