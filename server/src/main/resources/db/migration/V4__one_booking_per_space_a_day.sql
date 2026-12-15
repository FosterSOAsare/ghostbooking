-- A person can book a space once a day. Every status counts; a cancelled booking is deleted, so it doesn't.
-- The day is the one in Paris, like ghostbooking.zone in TimeConfig.
CREATE UNIQUE INDEX booking_one_per_space_a_day
    ON booking (user_id, space_id, ((start_at AT TIME ZONE 'Europe/Paris')::date));
