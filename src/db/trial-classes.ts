import "server-only";

import type { TrialClassApiResource } from "@/lib/api-types";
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

export function listTrialClasses(
  connection: DatabaseConnection = getDatabase(),
): TrialClassApiResource[] {
  const rows = connection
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
      GROUP BY tc.id
      ORDER BY tc.starts_at, tc.id
    `,
    )
    .all() as TrialClassRow[];

  return rows.map((row) => {
    const availableSeats = Math.max(0, row.capacity - row.confirmed_seats);

    return {
      id: row.id,
      title: row.title,
      topic: row.topic,
      startsAt: row.starts_at,
      durationMinutes: row.duration_minutes,
      teacher: row.teacher,
      capacity: row.capacity,
      confirmedSeats: row.confirmed_seats,
      availableSeats,
      isFull: availableSeats === 0,
      icon: row.icon,
      color: row.color,
    };
  });
}
