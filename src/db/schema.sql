PRAGMA foreign_keys = ON;

CREATE TABLE students (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  age INTEGER NOT NULL CHECK (age BETWEEN 4 AND 18),
  initials TEXT NOT NULL,
  color TEXT NOT NULL CHECK (color IN ('yellow', 'coral'))
) STRICT;

CREATE TABLE trial_classes (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  topic TEXT NOT NULL,
  starts_at TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL CHECK (duration_minutes > 0),
  teacher TEXT NOT NULL,
  capacity INTEGER NOT NULL DEFAULT 4 CHECK (capacity = 4),
  icon TEXT NOT NULL CHECK (icon IN ('volcano', 'orbit', 'leaf')),
  color TEXT NOT NULL CHECK (color IN ('coral', 'blue', 'mint'))
) STRICT;

CREATE TABLE bookings (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES students(id) ON DELETE RESTRICT,
  trial_class_id TEXT NOT NULL REFERENCES trial_classes(id) ON DELETE RESTRICT,
  status TEXT NOT NULL CHECK (
    status IN ('pending_payment', 'confirmed', 'payment_failed', 'class_full', 'cancelled')
  ),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
) STRICT;

CREATE TABLE payment_attempts (
  id TEXT PRIMARY KEY,
  booking_id TEXT NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  outcome TEXT NOT NULL CHECK (outcome IN ('succeeded', 'failed')),
  failure_reason TEXT,
  recorded_at TEXT NOT NULL,
  CHECK (
    (outcome = 'succeeded' AND failure_reason IS NULL)
    OR (outcome = 'failed' AND failure_reason IS NOT NULL)
  )
) STRICT;

-- A failed, full, or cancelled booking may be retried. A student may have only
-- one active booking for the same class at a time.
CREATE UNIQUE INDEX bookings_one_active_per_student_class
  ON bookings(student_id, trial_class_id)
  WHERE status IN ('pending_payment', 'confirmed');

CREATE INDEX bookings_roster_lookup
  ON bookings(trial_class_id, status);

CREATE INDEX payment_attempts_booking_lookup
  ON payment_attempts(booking_id, recorded_at);
