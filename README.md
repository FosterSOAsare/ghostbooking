# Ghost Booking

Auto-releasing ghost bookings with live occupancy data.

```
client/   React + TypeScript (Vite)
server/   Java 21 + Spring Boot (Maven)
```

## Run it

With Docker, everything at once on http://localhost:3000:

```sh
docker compose up --build
```

Sign in as `admin`, `lea` or `hugo`; the password is `password`.

Or each part on its own, with your own PostgreSQL and a `server/.env` (copy `server/.env.example`).

Server (port 8080):

```sh
cd server
./mvnw spring-boot:run
```

Client (port 5173, proxies `/api` to the server):

```sh
cd client
npm install
npm run dev
```

## Test

```sh
cd server && ./mvnw test
cd client && npm run build && npm run lint
```
