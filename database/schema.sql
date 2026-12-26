-- CampusEvents PostgreSQL Schema
-- Run this in your Neon SQL editor or via psql.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- USERS
-- ============================================================
CREATE TABLE users (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  email       TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role        TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
  department  TEXT,
  year        SMALLINT,
  avatar_url  TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);

-- ============================================================
-- EVENTS
-- ============================================================
CREATE TABLE events (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title            TEXT NOT NULL,
  description      TEXT NOT NULL,
  long_description TEXT NOT NULL DEFAULT '',
  category         TEXT NOT NULL CHECK (category IN ('Academic','Cultural','Sports','Tech','Workshop','Social','Career','Arts')),
  start_at         TIMESTAMPTZ NOT NULL,
  end_at           TIMESTAMPTZ NOT NULL,
  location         TEXT NOT NULL,
  building         TEXT NOT NULL DEFAULT '',
  capacity         INTEGER NOT NULL CHECK (capacity > 0),
  price            NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (price >= 0),
  image_url        TEXT NOT NULL DEFAULT '',
  tags             TEXT[] NOT NULL DEFAULT '{}',
  organizer        TEXT NOT NULL,
  featured         BOOLEAN NOT NULL DEFAULT FALSE,
  status           TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming','ongoing','past','cancelled')),
  created_by       UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_events_category  ON events(category);
CREATE INDEX idx_events_start_at  ON events(start_at);
CREATE INDEX idx_events_status    ON events(status);
CREATE INDEX idx_events_featured  ON events(featured);

-- ============================================================
-- REGISTRATIONS
-- ============================================================
CREATE TABLE registrations (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id       UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status         TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed','waitlisted','cancelled')),
  ticket_code    TEXT NOT NULL UNIQUE,
  attended       BOOLEAN NOT NULL DEFAULT FALSE,
  registered_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  -- Prevent duplicate active registrations
  CONSTRAINT unique_active_registration UNIQUE (event_id, user_id)
);

CREATE INDEX idx_registrations_event   ON registrations(event_id);
CREATE INDEX idx_registrations_user    ON registrations(user_id);
CREATE INDEX idx_registrations_status  ON registrations(status);

-- ============================================================
-- FAVOURITES
-- ============================================================
CREATE TABLE favourites (
  user_id   UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  event_id  UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, event_id)
);

-- ============================================================
-- HELPER: auto-update updated_at
-- ============================================================
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_events_updated_at
  BEFORE UPDATE ON events
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER trg_registrations_updated_at
  BEFORE UPDATE ON registrations
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================
-- VIEWS
-- ============================================================

-- Live registration count per event (use in API instead of denormalised column)
CREATE VIEW event_registration_counts AS
  SELECT event_id, COUNT(*) FILTER (WHERE status = 'confirmed') AS confirmed_count
  FROM registrations
  GROUP BY event_id;
