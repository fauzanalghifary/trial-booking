INSERT INTO students (id, name, age, initials, color) VALUES
  ('maya', 'Maya', 10, 'MA', 'yellow'),
  ('leo', 'Leo', 8, 'LE', 'coral'),
  ('ava', 'Ava', 9, 'AV', 'yellow'),
  ('noah', 'Noah', 11, 'NO', 'coral'),
  ('zoe', 'Zoe', 8, 'ZO', 'yellow'),
  ('liam', 'Liam', 10, 'LI', 'coral'),
  ('ella', 'Ella', 9, 'EL', 'yellow'),
  ('finn', 'Finn', 11, 'FI', 'coral');

INSERT INTO trial_classes (
  id, title, topic, starts_at, duration_minutes, teacher, capacity, icon, color
) VALUES
  ('volcano-lab', 'Volcano Lab', 'Chemistry', '2026-08-22T10:00:00+07:00', 60, 'Ms Emma', 4, 'volcano', 'coral'),
  ('mission-to-mars', 'Mission to Mars', 'Space science', '2026-08-23T14:00:00+07:00', 60, 'Mr Alex', 4, 'orbit', 'blue'),
  ('secret-life-of-plants', 'Secret Life of Plants', 'Biology', '2026-08-23T16:00:00+07:00', 60, 'Ms Priya', 4, 'leaf', 'mint');

-- Volcano Lab has exactly three confirmed students: the required last-seat case.
INSERT INTO bookings (id, student_id, trial_class_id, status, created_at, updated_at) VALUES
  ('seed-volcano-ava', 'ava', 'volcano-lab', 'confirmed', '2026-08-01T09:00:00Z', '2026-08-01T09:01:00Z'),
  ('seed-volcano-noah', 'noah', 'volcano-lab', 'confirmed', '2026-08-01T09:02:00Z', '2026-08-01T09:03:00Z'),
  ('seed-volcano-zoe', 'zoe', 'volcano-lab', 'confirmed', '2026-08-01T09:04:00Z', '2026-08-01T09:05:00Z'),
  ('seed-mars-liam', 'liam', 'mission-to-mars', 'confirmed', '2026-08-01T09:06:00Z', '2026-08-01T09:07:00Z'),
  ('seed-plants-ava', 'ava', 'secret-life-of-plants', 'confirmed', '2026-08-01T09:08:00Z', '2026-08-01T09:09:00Z'),
  ('seed-plants-noah', 'noah', 'secret-life-of-plants', 'confirmed', '2026-08-01T09:10:00Z', '2026-08-01T09:11:00Z'),
  ('seed-plants-ella', 'ella', 'secret-life-of-plants', 'confirmed', '2026-08-01T09:12:00Z', '2026-08-01T09:13:00Z'),
  ('seed-plants-finn', 'finn', 'secret-life-of-plants', 'confirmed', '2026-08-01T09:14:00Z', '2026-08-01T09:15:00Z'),
  ('seed-failed-payment', 'leo', 'mission-to-mars', 'payment_failed', '2026-08-01T09:16:00Z', '2026-08-01T09:17:00Z');

INSERT INTO payment_attempts (id, booking_id, outcome, failure_reason, recorded_at) VALUES
  ('seed-payment-volcano-ava', 'seed-volcano-ava', 'succeeded', NULL, '2026-08-01T09:01:00Z'),
  ('seed-payment-volcano-noah', 'seed-volcano-noah', 'succeeded', NULL, '2026-08-01T09:03:00Z'),
  ('seed-payment-volcano-zoe', 'seed-volcano-zoe', 'succeeded', NULL, '2026-08-01T09:05:00Z'),
  ('seed-payment-mars-liam', 'seed-mars-liam', 'succeeded', NULL, '2026-08-01T09:07:00Z'),
  ('seed-payment-plants-ava', 'seed-plants-ava', 'succeeded', NULL, '2026-08-01T09:09:00Z'),
  ('seed-payment-plants-noah', 'seed-plants-noah', 'succeeded', NULL, '2026-08-01T09:11:00Z'),
  ('seed-payment-plants-ella', 'seed-plants-ella', 'succeeded', NULL, '2026-08-01T09:13:00Z'),
  ('seed-payment-plants-finn', 'seed-plants-finn', 'succeeded', NULL, '2026-08-01T09:15:00Z'),
  ('seed-payment-failed', 'seed-failed-payment', 'failed', 'card_declined', '2026-08-01T09:17:00Z');
