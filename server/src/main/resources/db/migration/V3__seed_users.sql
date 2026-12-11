-- Demo accounts for the prototype. Every password is "password": local use only.
-- Hashed with bcrypt by pgcrypto, the same format Spring Security's BCryptPasswordEncoder checks.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

INSERT INTO app_user (username, email, password_hash, role) VALUES
    ('admin', 'admin@ghostbooking.dev', crypt('password', gen_salt('bf', 10)), 'ADMIN'),
    ('lea',   'lea@ghostbooking.dev',   crypt('password', gen_salt('bf', 10)), 'USER'),
    ('hugo',  'hugo@ghostbooking.dev',  crypt('password', gen_salt('bf', 10)), 'USER');
