import "server-only";

import type {
  RosterStudentApiResource,
  TrialClassApiResource,
  TrialClassRosterApiResource,
} from "@/lib/api-types";
import { getDatabase } from "./client";
import type { DatabaseConnection } from "./types";

type TrialClassRow = {
  id: string;
  title: string;
  topic: string;
  starts_at: string;
  duration_minutes: number;
  teacher: string;
  capacity: number;
  confirmed_seats: number;
  icon: TrialClassApiResource["icon"];
  color: TrialClassApiResource["color"];
};

type RosterStudentRow = {
  id: string;
  name: string;
  age: number;
  initials: string;
  color: RosterStudentApiResource["color"];
  booking_id: string;
  confirmed_at: string;
};

export function getTrialClassRoster(
  trialClassId: string,
  connection: DatabaseConnection = getDatabase(),
): TrialClassRosterApiResource | null {
  const trialClassRow = connection
    .prepare(
      `
      SELECT
        tc.id,
        tc.title,
        tc.topic,
        tc.starts_at,
        tc.duration_minutes,
        tc.teacher,
        tc.capacity,
        tc.icon,
        tc.color,
        COUNT(b.id) AS confirmed_seats
      FROM trial_classes AS tc
      LEFT JOIN bookings AS b
        ON b.trial_class_id = tc.id
       AND b.status = 'confirmed'
      WHERE tc.id = ?
      GROUP BY tc.id
    `,
    )
    .get(trialClassId) as TrialClassRow | undefined;

  if (!trialClassRow) return null;

  const students = connection
    .prepare(
      `
      SELECT
        s.id,
        s.name,
        s.age,
        s.initials,
        s.color,
        b.id AS booking_id,
        b.updated_at AS confirmed_at
      FROM bookings AS b
      JOIN students AS s ON s.id = b.student_id
      WHERE b.trial_class_id = ?
        AND b.status = 'confirmed'
      ORDER BY s.name, s.id
    `,
    )
    .all(trialClassId) as RosterStudentRow[];

  const availableSeats = Math.max(0, trialClassRow.capacity - trialClassRow.confirmed_seats);

  return {
    trialClass: {
      id: trialClassRow.id,
      title: trialClassRow.title,
      topic: trialClassRow.topic,
      startsAt: trialClassRow.starts_at,
      durationMinutes: trialClassRow.duration_minutes,
      teacher: trialClassRow.teacher,
      capacity: trialClassRow.capacity,
      confirmedSeats: trialClassRow.confirmed_seats,
      availableSeats,
      isFull: availableSeats === 0,
      icon: trialClassRow.icon,
      color: trialClassRow.color,
    },
    students: students.map((student) => ({
      id: student.id,
      name: student.name,
      age: student.age,
      initials: student.initials,
      color: student.color,
      bookingId: student.booking_id,
      confirmedAt: student.confirmed_at,
    })),
  };
}
