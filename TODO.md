# To do

The map, the bookings pages, check-in and the admin pages all run on the server, with live updates.

## Next

- [ ] Usage insights: "booked 80%, actually used 52%", no-shows, auto-releases

## To decide

- [ ] Random code in each QR link, so nobody can check in from home
- [ ] People counting in rooms: simulated count, or people scanning a QR code as they enter

## Sensors

- [ ] Offline alert: no message for 30 minutes shows as "unknown", not "free"
- [ ] Weak signal warning from rssi
- [ ] Sensor feed: log of uplinks with duplicates and late messages flagged
- [ ] Simulator posting uplinks on its own: normal, chaos and sensor-failure scenarios, fast-forward clock, fixed seed

## Client

- [ ] Booking form: say a time is taken as soon as it is chosen, not only on Confirm

## Tests

- [ ] Client tests: there is no test setup yet

## Before outreach

- [ ] Docker Compose: Spring Boot, PostgreSQL and the React client in one command
- [ ] README: pitch, architecture diagram, design decisions
- [ ] GitHub Actions running the tests
- [ ] 2-minute demo video

## Done

- [x] Accounts: register, sign in, admin role
- [x] Bookings: create with no double-booking, one active booking of a space per person a day, cancel, QR check-in and
      check-out
- [x] Missed bookings released 15 minutes after the start
- [x] Live updates from `GET /api/stream`
- [x] Sensor readings: check in on arrival, end on leaving, duplicates and late messages handled
- [x] Admin: dashboard, bookings, buildings and QR codes, sensors with simulated readings, for admins only
- [x] Server tests for all of the above, except the live update stream
