-- A person can have one active booking of a space a day. Released and ended ones no longer count, so they can book it
-- again after checking out or missing check-in.
DROP INDEX booking_one_per_space_a_day;

CREATE UNIQUE INDEX booking_one_active_per_space_a_day
    ON booking (user_id, space_id, ((start_at AT TIME ZONE 'Europe/Paris')::date))
    WHERE status IN ('BOOKED', 'CHECKED_IN');
