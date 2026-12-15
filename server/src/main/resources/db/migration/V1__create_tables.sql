-- Where things are: building > floor > space. A meeting room is a space of type ROOM.

CREATE TABLE building (
    id     BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name   VARCHAR(100) NOT NULL UNIQUE,
    area   VARCHAR(100) NOT NULL,
    -- Where the building sits and how it is drawn on the site map (x and y in % of the map).
    map_x  INTEGER      NOT NULL CHECK (map_x BETWEEN 0 AND 100),
    map_y  INTEGER      NOT NULL CHECK (map_y BETWEEN 0 AND 100),
    kind   VARCHAR(20)  NOT NULL CHECK (kind IN ('TOWER', 'STATION', 'WORKSHOP', 'MILL', 'LAB', 'HOUSE'))
);

CREATE TABLE floor (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    building_id BIGINT       NOT NULL REFERENCES building (id) ON DELETE CASCADE,
    name        VARCHAR(50)  NOT NULL,
    -- Sort order: 0 is the ground floor.
    level       INTEGER      NOT NULL,
    UNIQUE (building_id, level)
);

CREATE TABLE space (
    id        BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    floor_id  BIGINT      NOT NULL REFERENCES floor (id) ON DELETE CASCADE,
    -- Says where it is, e.g. "D-04" or "Atlas".
    name      VARCHAR(50) NOT NULL,
    type      VARCHAR(10) NOT NULL CHECK (type IN ('DESK', 'ROOM')),
    -- Seats, for rooms only.
    capacity  INTEGER     CHECK (capacity > 0),
    UNIQUE (floor_id, name),
    CHECK ((type = 'ROOM') = (capacity IS NOT NULL))
);

-- Who books. USER books spaces; ADMIN also sees every booking, the buildings and the sensors.

CREATE TABLE app_user (
    id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    username      VARCHAR(50)  NOT NULL UNIQUE,
    email         VARCHAR(254) NOT NULL UNIQUE,
    password_hash VARCHAR(100) NOT NULL,
    role          VARCHAR(10)  NOT NULL DEFAULT 'USER' CHECK (role IN ('USER', 'ADMIN')),
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

-- BOOKED -> CHECKED_IN -> ENDED, or BOOKED -> RELEASED when nobody checks in within 15 minutes (a ghost booking).

CREATE TABLE booking (
    id               BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    space_id         BIGINT      NOT NULL REFERENCES space (id) ON DELETE CASCADE,
    user_id          BIGINT      NOT NULL REFERENCES app_user (id) ON DELETE CASCADE,
    start_at         TIMESTAMPTZ NOT NULL,
    end_at           TIMESTAMPTZ NOT NULL,
    status           VARCHAR(12) NOT NULL DEFAULT 'BOOKED'
                         CHECK (status IN ('BOOKED', 'CHECKED_IN', 'RELEASED', 'ENDED')),
    checked_in_at    TIMESTAMPTZ,
    check_in_source  VARCHAR(10) CHECK (check_in_source IN ('SENSOR', 'QR')),
    -- When it was released, checked out, or ended because the sensor saw nobody.
    ended_at         TIMESTAMPTZ,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (end_at > start_at),
    CHECK ((checked_in_at IS NULL) = (check_in_source IS NULL))
);

-- No double-booking: two active bookings on one space may not overlap in time. A unique key on the
-- time slot is not enough, as 10:00-11:00 and 10:30-11:30 are different slots that still overlap.
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- This  uses a GiST index to exclude overlapping bookings on the same space. 
-- The WHERE clause makes it apply only to active bookings, so that ended or released bookings do not block new ones.
ALTER TABLE booking ADD CONSTRAINT booking_no_overlap
    EXCLUDE USING gist (space_id WITH =, tstzrange(start_at, end_at) WITH &&)
    WHERE (status IN ('BOOKED', 'CHECKED_IN'));

CREATE INDEX booking_user_idx ON booking (user_id, start_at);

-- Sensors. A space without a sensor uses QR check-in.

CREATE TABLE sensor (
    device_id            VARCHAR(50) PRIMARY KEY,
    space_id             BIGINT      NOT NULL UNIQUE REFERENCES space (id) ON DELETE CASCADE,
    kind                 VARCHAR(20) NOT NULL DEFAULT 'PRESENCE' CHECK (kind IN ('PRESENCE', 'PEOPLE_COUNTER')),
    -- From the latest uplink. Offline is worked out from last_seen_at (no message for 30 minutes).
    battery              INTEGER     CHECK (battery BETWEEN 0 AND 100),
    rssi                 INTEGER,
    snr                  DOUBLE PRECISION,
    last_seen_at         TIMESTAMPTZ,
    last_f_cnt           INTEGER,
    occupied             BOOLEAN,
    -- When occupied last changed, so "nobody there for 30 minutes" can be checked.
    occupied_changed_at  TIMESTAMPTZ
);

-- Every message the network server posts. Device ID + frame counter is unique, which rejects duplicates.

CREATE TABLE uplink (
    id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    device_id     VARCHAR(50) NOT NULL REFERENCES sensor (device_id) ON DELETE CASCADE,
    f_cnt         INTEGER     NOT NULL,
    gateway_id    VARCHAR(50) NOT NULL,
    received_at   TIMESTAMPTZ NOT NULL,
    occupied      BOOLEAN     NOT NULL,
    battery       INTEGER     CHECK (battery BETWEEN 0 AND 100),
    rssi          INTEGER,
    snr           DOUBLE PRECISION,
    -- People counters only.
    people_count  INTEGER     CHECK (people_count >= 0),
    UNIQUE (device_id, f_cnt)
);

CREATE INDEX uplink_received_idx ON uplink (received_at);
