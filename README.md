# Ghost Booking

Offices look full on paper and half empty in real life: people book a desk or a meeting room, then don't come. Those are
ghost bookings.

This prototype gives the space back. You have 15 minutes to check in, by sensor or by scanning a QR code. If nobody does,
the booking is released and everyone sees the space turn free, without refreshing the page.

![The map of the six buildings](docs/map.png)

## What it does

**For everyone**

- A live map of 6 buildings, down to each floor's rooms and desks: free, booked or checked in
- Book a desk or a room for today, and cancel it until you check in
- Check in and out by scanning the QR code on the desk or door
- Works on phones, tablets and computers

**For admins**

- A dashboard of bookings, check-in rate and ghost bookings, for today, the last 7 days or the last 30
- Every booking of the day, and who made it
- QR codes to print for each space
- Every sensor with its bookings, and a way to simulate its readings

There is no real hardware behind it. An admin sends a sensor's message from the Sensors page, in the kind of JSON a
LoRaWAN network server would post.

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

## How a booking goes

```mermaid
stateDiagram-v2
    [*] --> BOOKED
    BOOKED --> CHECKED_IN: sensor or QR code, within 15 minutes
    BOOKED --> RELEASED: nobody checked in (a ghost booking)
    BOOKED --> [*]: cancelled
    CHECKED_IN --> ENDED: end time, QR check-out, or the sensor sees the person leave
    RELEASED --> [*]
    ENDED --> [*]
```

A space without a sensor can't tell when someone leaves. If they forget to check out, it stays taken until the end time.

## Architecture

```mermaid
flowchart LR
    browser["Browser<br/>React + TypeScript"]
    server["Server<br/>Java 21 + Spring Boot"]
    jobs["Jobs, every 15 minutes<br/>release and end bookings"]
    db[("PostgreSQL")]
    sensor["Sensor message<br/>(simulated)"]

    browser -- "REST, /api" --> server
    server -- "live updates, /api/stream" --> browser
    sensor -- "POST /api/admin/uplinks" --> server
    jobs --> server
    server --> db
```

| Part | Built with |
|---|---|
| Client | React 19, TypeScript, Vite, Tailwind CSS, TanStack Query, Recharts |
| Server | Java 21, Spring Boot 4, Spring Security (JWT), Spring Data JPA, Flyway |
| Database | PostgreSQL 18 |

## Design decisions

**The database prevents double-booking.** Checking for a free slot and then saving leaves a gap where two people can both
get it. Instead, a PostgreSQL exclusion constraint refuses any active booking that overlaps another on the same space. The
second person gets a `409 Conflict` with a clear message. A test makes two people book the same space at the same moment.

**One active booking per person, per space, per day.** This is a unique index that only covers active bookings, so you can
book the space again once yours has ended or been released.

**A space's status is worked out, not stored.** It comes from the bookings and the time, so the two can't disagree. A space
counts as taken from the quarter hour before its booking: at 17:05, one booked for 17:15 is no use to anyone else.

**Live updates use server-sent events.** Only the server has news to send, so WebSockets would add nothing. A change is sent
after its transaction commits, so the page never shows something that was rolled back.

**Sensor messages can be repeated or late.** Each one has a device ID and a counter. A repeat is ignored. A message older
than the last one is kept but changes nothing.

**Sensors see presence, not people.** A sensor only says whether someone is there. Who booked a space is shown to admins
only, and is never in the public pages or the live updates.

**A QR code is not proof of being there.** It is a fixed link, so someone who saved it could check in from home. A sensor
doesn't have that problem.

**The schema is written by hand.** Flyway runs the SQL migrations and Hibernate only checks that the entities match. The
overlap rule above can't be expressed with JPA annotations.

## Run it

### With Docker

```sh
docker compose up --build
```

Then open http://localhost:3000. The first start creates the tables, the buildings and three demo accounts, all with the
password `password`:

| Username | Role |
|---|---|
| `admin` | Admin |
| `lea`, `hugo` | User |

To start again from an empty database: `docker compose down -v`.

### Without Docker

You need Java 21 or later, Node 24, and an empty PostgreSQL database called `ghostbooking` with a user of the same name.

1. Copy `server/.env.example` to `server/.env` and fill in the database password and a JWT secret.
2. Start the server, on port 8080:

   ```sh
   cd server
   ./mvnw spring-boot:run
   ```

3. Start the client, on http://localhost:5173:

   ```sh
   cd client
   npm install
   npm run dev
   ```

## Try it

1. Open the map in two windows, signed in as `lea` in one and `admin` in a private one.
2. As `lea`, book a desk that has no QR label on the map: those have a sensor. It changes in the other window too. The
   form takes bookings between 08:00 and 20:00.
3. Once the booking has started, find the desk as `admin` under **Admin > Sensors** and simulate a person arriving. The
   booking is checked in.
4. Book another desk and do nothing. 15 minutes after its start, it is released.

## Tests

```sh
cd server
./mvnw test
```

They run against the PostgreSQL database in `server/.env`, not an in-memory one, because the booking rules live there. They
clean up what they create.

The client has no tests yet. `npm run build` and `npm run lint` check its types and style.

## Main endpoints

| Endpoint | What it does | Who |
|---|---|---|
| `GET /api/buildings/{id}/floors/{floorId}/spaces` | A floor's spaces and their status now | Anyone |
| `GET /api/stream` | Live updates | Anyone |
| `POST /api/bookings` | Book a space | Signed in |
| `DELETE /api/bookings/{id}` | Cancel your booking | Signed in |
| `POST /api/bookings/{id}/check-in` and `/check-out` | Check in and out | Signed in |
| `GET /api/bookings` | Everyone's bookings today | Admin |
| `GET /api/admin/stats?days=7` | The dashboard's numbers | Admin |
| `POST /api/admin/uplinks` | A sensor's message | Admin |

## Open questions

These depend on how the real sensors behave:

- **Silent sensors:** after how long without a message should a space show as "unknown" instead of free?
- **Weak signal:** how weak should it get before an admin is warned?
- **Message log:** would admins use a list of every message, with the repeated and late ones marked?
- **Simulation:** is sending readings by hand enough, or should a program play out a whole day, with messy data and failing
  sensors?
