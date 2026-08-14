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
  ('10000000-0000-4000-8000-000000000001', 'ava', 'volcano-lab', 'confirmed', '2026-08-01T09:00:00Z', '2026-08-01T09:01:00Z'),
  ('10000000-0000-4000-8000-000000000002', 'noah', 'volcano-lab', 'confirmed', '2026-08-01T09:02:00Z', '2026-08-01T09:03:00Z'),
  ('10000000-0000-4000-8000-000000000003', 'zoe', 'volcano-lab', 'confirmed', '2026-08-01T09:04:00Z', '2026-08-01T09:05:00Z'),
  ('10000000-0000-4000-8000-000000000004', 'liam', 'mission-to-mars', 'confirmed', '2026-08-01T09:06:00Z', '2026-08-01T09:07:00Z'),
  ('10000000-0000-4000-8000-000000000005', 'ava', 'secret-life-of-plants', 'confirmed', '2026-08-01T09:08:00Z', '2026-08-01T09:09:00Z'),
  ('10000000-0000-4000-8000-000000000006', 'noah', 'secret-life-of-plants', 'confirmed', '2026-08-01T09:10:00Z', '2026-08-01T09:11:00Z'),
  ('10000000-0000-4000-8000-000000000007', 'ella', 'secret-life-of-plants', 'confirmed', '2026-08-01T09:12:00Z', '2026-08-01T09:13:00Z'),
  ('10000000-0000-4000-8000-000000000008', 'finn', 'secret-life-of-plants', 'confirmed', '2026-08-01T09:14:00Z', '2026-08-01T09:15:00Z'),
  ('10000000-0000-4000-8000-000000000009', 'leo', 'mission-to-mars', 'payment_failed', '2026-08-01T09:16:00Z', '2026-08-01T09:17:00Z');

INSERT INTO payment_attempts (id, booking_id, outcome, failure_reason, recorded_at) VALUES
  ('20000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'succeeded', NULL, '2026-08-01T09:01:00Z'),
  ('20000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000002', 'succeeded', NULL, '2026-08-01T09:03:00Z'),
  ('20000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000003', 'succeeded', NULL, '2026-08-01T09:05:00Z'),
  ('20000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000004', 'succeeded', NULL, '2026-08-01T09:07:00Z'),
  ('20000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000005', 'succeeded', NULL, '2026-08-01T09:09:00Z'),
  ('20000000-0000-4000-8000-000000000006', '10000000-0000-4000-8000-000000000006', 'succeeded', NULL, '2026-08-01T09:11:00Z'),
  ('20000000-0000-4000-8000-000000000007', '10000000-0000-4000-8000-000000000007', 'succeeded', NULL, '2026-08-01T09:13:00Z'),
  ('20000000-0000-4000-8000-000000000008', '10000000-0000-4000-8000-000000000008', 'succeeded', NULL, '2026-08-01T09:15:00Z'),
  ('20000000-0000-4000-8000-000000000009', '10000000-0000-4000-8000-000000000009', 'failed', 'card_declined', '2026-08-01T09:17:00Z');
