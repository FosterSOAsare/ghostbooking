# To do

The map, the bookings pages, check-in and the admin pages all run on the server, with live updates.

## Before outreach

- [ ] Docker Compose: Spring Boot, PostgreSQL and the React client in one command
- [ ] README: pitch, architecture diagram, design decisions
- [ ] GitHub Actions running the tests
- [ ] 2-minute demo video

## Open questions

Left out for now: they depend on how the real sensors behave.

- After how long without a message should a space show as "unknown" instead of free?
- How weak should a sensor's signal (rssi) get before an admin is warned?
- Would admins use a log of every message, with duplicates and late ones marked?
- Is sending readings by hand enough, or should a simulator play out a whole day, with messy data and failing sensors?

## Done

- [x] Accounts: register, sign in, admin role
- [x] Bookings: create with no double-booking, one active booking of a space per person a day, cancel, QR check-in and
      check-out
- [x] Booking form says a time is taken as soon as it is chosen
- [x] Missed bookings released 15 minutes after the start, checked-in ones ended at their end time
- [x] Live updates from `GET /api/stream`
- [x] Sensor readings: check in on arrival, end 15 minutes after leaving, duplicates and late messages handled
- [x] Admin: dashboard for today, 7 or 30 days, bookings, buildings and QR codes, sensors with simulated readings, for admins only
- [x] Admin pages downloaded only when opened
- [x] Every page works on phones and tablets
- [x] Server tests for all of the above, except the live update stream and the 7 and 30 day numbers
