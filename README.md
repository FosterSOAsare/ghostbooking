# Ghost Booking

**Desks and meeting rooms get booked, and nobody shows up. Ghost Booking releases those bookings automatically, using QR check-in or occupancy sensors, and keeps every open page up to date live.**

▶ **[2-minute demo video](https://drive.google.com/file/d/10j5YSHH9YhnXgJ080bq9vSteh_o4uTqq/view?usp=sharing)**

![The map of the six buildings](docs/map.png)

```
client/   React + TypeScript (Vite, Tailwind CSS, TanStack Query)
server/   Java 21 + Spring Boot, PostgreSQL, Flyway
```

## What it does

- **Book a desk or a meeting room** for a time slot today, from a floor plan or a list. Rooms are booked whole and have a capacity.
- **No double-booking, ever.** Two people booking the same space at the same moment: one gets it, the other gets a clear message.
- **Check in by QR code or by sensor.** Each space has a printable QR code. Scanning it opens a page to check in, and later to check out. A space with a presence sensor checks you in on its own when you arrive.
- **Ghost bookings are released.** If nobody checks in within 15 minutes of the start, the booking is released and the space is free again.
- **Empty desks are freed too.** If a sensor sees nobody for 15 minutes after check-in, the booking ends. A short break doesn't lose the space.
- **Live updates.** Every open page sees a space change status the moment it changes. No refresh.
- **Admin pages:** a dashboard for today, 7 or 30 days (bookings, check-in rate, ghost bookings), all of today's bookings, buildings and floors with their QR codes, and sensors with their latest readings. Admins only.
- **Works on phones, tablets and computers.**

## Screenshots

The buildings and spaces are the demo ones. The bookings and numbers are made up for the pictures.

**A floor, live.** Yellow is booked, grey is checked in. The QR label marks the desks without a sensor.

![A floor plan with its rooms and desks](docs/floor.png)

**Booking a desk.** The bar shows when it is already taken today.

![The booking form for a desk](docs/booking.png)

**On a phone.** The map, a floor, your own bookings, and the page a QR code opens.

<p>
  <img src="docs/phone-map.png" width="24%" alt="The map on a phone">
  <img src="docs/phone-floor.png" width="24%" alt="A floor on a phone">
  <img src="docs/phone-mine.png" width="24%" alt="Your bookings on a phone">
  <img src="docs/phone-checkin.png" width="24%" alt="Checking in on a phone, with 10 minutes left">
</p>

**The admin dashboard.**

![The dashboard with the check-in rate, ghost bookings and the day's chart](docs/dashboard.png)

**The sensors and QR codes.**

<p>
  <img src="docs/sensors.png" width="49%" alt="The sensors of a building and their bookings">
  <img src="docs/qr.png" width="49%" alt="The QR code of a desk, ready to print">
</p>

## How it works

```
 Browser ──HTTP──▶ Spring Boot API ──▶ PostgreSQL
    ▲                    │
    └──── SSE ◀──────────┘   after each commit: "space 12 is now CHECKED_IN"

 Sensor ─LoRa─▶ Gateway ─▶ Network server ─HTTP POST─▶ /api/admin/uplinks
                                  (simulated in this project)
```

- **Actions go over HTTP** (book, cancel, check in, check out), so they get validation, status codes and tests.
- **Broadcasts go over server-sent events** (`GET /api/stream`). Changes only flow from server to browsers, so SSE is enough; WebSockets would add nothing.

### Booking lifecycle

```
BOOKED ──(QR code or sensor, within 15 min)──▶ CHECKED_IN ──▶ ENDED
   │                                        (check-out, end time reached,
   │                                         or sensor sees nobody for 15 min)
   └──(no check-in within 15 min)──▶ RELEASED   ← ghost booking
```

The same lifecycle serves both kinds of space; only the source of the check-in differs (`QR` or `SENSOR`, stored on the booking).

A space without a sensor can't tell when someone leaves. If they forget to check out, it stays taken until the end time.

## Design decisions

- **Double-booking is blocked by the database, not the code.** An exclusion constraint on `tstzrange(start_at, end_at)` per space (`btree_gist`) rejects any overlap among active bookings. A unique key on a time slot would not be enough: 10:00–11:00 and 10:30–11:30 are different slots that still overlap. The API turns the database error into a 409 with a readable message.
- **One active booking of a space per person per day**, as a partial unique index. Released and ended bookings don't count, so you can book again after missing check-in.
- **A space's status is worked out, not stored.** It comes from the bookings and the time, so the two can't disagree. A space counts as taken from the quarter hour before its booking: at 17:05, one booked for 17:15 is no use to anyone else.
- **Events are sent after the transaction commits** (`@TransactionalEventListener`), so a browser never shows a booking that was rolled back. One sender thread keeps two changes to the same space in order.
- **Reconnects refetch.** If the event stream drops, the client fetches the current state again when it reconnects, so no change is lost.
- **The stream never says who booked**, only the space and its new status.
- **Sensor messages can be repeated or late.** Device ID + frame counter is unique, so duplicates (retries, several gateways) are ignored. A late message with an older frame counter is stored but does not overwrite newer state.
- **Presence only, never identity.** Sensors report occupied or not; nothing in a message identifies a person. Who booked a space is shown to admins only.
- **A vacant reading doesn't end a booking at once.** Sensors can report "vacant" when someone sits still or steps away, so the booking is marked as away and ends after 15 minutes. Coming back clears it, and repeated "vacant" messages don't restart the 15 minutes.
- **A QR code is not proof of being there.** It is a fixed link, so someone who saved it could check in from home. A sensor doesn't have that problem.
- **Time is injected (`Clock`)**, so the 15-minute rules are tested without waiting. Bookings use 15-minute slots, and the release job runs on each quarter hour.
- **The schema is written by hand.** Flyway runs the SQL migrations and Hibernate only checks that the entities match, as JPA annotations can't express the overlap rule.

## What is real and what is simulated

| Part | Status |
|---|---|
| Booking API, database rules, live updates | Real |
| QR check-in and check-out | Real: scan a printed code with a phone that can reach the app |
| Sensor messages | Simulated: an admin sends them from the Sensors page to `/api/admin/uplinks`, as JSON modelled on what a LoRaWAN network server (e.g. ChirpStack) sends |
| Sensors, gateways, radio | Not part of this project |

## API

| Method | Path | |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | Sign up, sign in (JWT) |
| GET | `/api/buildings`, `/api/buildings/{id}/floors/{floorId}/spaces` | Site and floor plan |
| GET | `/api/spaces`, `/api/spaces/status`, `/api/spaces/{id}` | Spaces and their status |
| GET | `/api/check-in/{buildingId}/{level}/{name}` | The space behind a QR code |
| POST / DELETE | `/api/bookings`, `/api/bookings/{id}` | Book, cancel |
| POST | `/api/bookings/{id}/check-in`, `/api/bookings/{id}/check-out` | Check in and check out |
| GET | `/api/stream` | Live updates (server-sent events) |
| GET | `/api/bookings` | Everyone's bookings today (admins) |
| POST | `/api/admin/uplinks` | A sensor message (admins) |
| GET | `/api/admin/stats`, `/api/admin/buildings/{id}/sensors` | Dashboard, sensors (admins) |

## Run it

With Docker, everything at once on http://localhost:3000:

```sh
docker compose up --build
```

Sign in as `admin`, `lea` or `hugo`; the password is `password`. To start again from an empty database: `docker compose down -v`.

Or each part on its own. You need Java 21 or later, Node 24, and an empty PostgreSQL database called `ghostbooking` with a user of the same name. Copy `server/.env.example` to `server/.env` and fill in the database password and a JWT secret, then:

```sh
cd server && ./mvnw spring-boot:run      # port 8080
cd client && npm install && npm run dev   # port 5173, proxies /api to the server
```

## Try it

1. Open the map in two windows, signed in as `lea` in one and `admin` in a private one.
2. As `lea`, book a desk that has no QR label on the map: those have a sensor. It changes in the other window too. The form takes bookings between 08:00 and 20:00.
3. Once the booking has started, find the desk as `admin` under **Admin > Sensors** and simulate a person arriving. The booking is checked in.
4. Simulate the person leaving. The desk stays checked in, shown to admins as away, and is freed 15 minutes later unless you simulate them coming back.
5. Book another desk and do nothing. 15 minutes after its start, it is released.

## Test

```sh
cd server && ./mvnw test                  # needs PostgreSQL: the booking rules are database constraints
cd client && npm run build && npm run lint
```

GitHub Actions runs both on every push to `main`.

## Known limitations and next steps

- **A silent sensor** (no message for 30 minutes) should show its space as "unknown", not "free".
- **Sensor messages need their own API key.** Today only a signed-in admin can send them, which is fine for simulating. With real sensors, a program (the network server) would send them, and it shouldn't have an admin's access to everyone's bookings. It should get a key that only allows sending sensor messages, and that can be replaced without affecting anyone's account.
- **A simulator** posting readings on its own (normal day, duplicates and late messages, a failing sensor), with a fast-forward clock.
- **Sensor health:** warn an admin about a weak signal, and list every message with the repeated and late ones marked.
- **Several server instances** would need a broker (e.g. Redis pub/sub) so every instance receives every event.
- **Analytics:** send booked-vs-used data to a warehouse such as Snowflake for reporting.
