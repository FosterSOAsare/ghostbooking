-- Since when the sensor has seen nobody at a checked-in booking. Null while the person is there. After 15 minutes the
-- booking ends.
ALTER TABLE booking ADD COLUMN away_since TIMESTAMPTZ;
