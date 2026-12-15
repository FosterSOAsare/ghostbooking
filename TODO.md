# To do

The map, the bookings pages, check-in and the admin pages all run on the server, with live updates.

## Next

- [ ] Usage insights on the dashboard: share of the day booked and share actually used ("booked 80%, used 52%"), for the
      chosen period

## To decide

- [ ] Random code in each QR link, so nobody can check in from home
- [ ] People counting in rooms: simulated count, or people scanning a QR code as they enter

## Sensors

- [ ] Offline alert: no message for 30 minutes shows as "unknown", not "free"
- [ ] Weak signal warning from rssi
- [ ] Sensor feed: log of uplinks with duplicates and late messages flagged
- [ ] Simulator posting uplinks on its own: normal, chaos and sensor-failure scenarios, fast-forward clock, fixed seed

## Tests

- [ ] Dashboard numbers for the last 7 and 30 days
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
- [x] Booking form says a time is taken as soon as it is chosen
- [x] Missed bookings released 15 minutes after the start, checked-in ones ended at their end time
- [x] Live updates from `GET /api/stream`
- [x] Sensor readings: check in on arrival, end on leaving, duplicates and late messages handled
- [x] Admin: dashboard for today, 7 or 30 days, bookings, buildings and QR codes, sensors with simulated readings, for admins only
- [x] Admin pages downloaded only when opened
- [x] Server tests for all of the above, except the live update stream and the 7 and 30 day numbers
