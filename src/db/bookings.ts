import "server-only";

import { randomUUID } from "node:crypto";
import type { BookingApiResource } from "@/lib/api-types";
import { getDatabase } from "./client";
import type { DatabaseConnection } from "./types";

export type CreateBookingConflict =
  "student_not_found" | "trial_class_not_found" | "class_full" | "duplicate_booking";

export class CreateBookingError extends Error {
  constructor(public readonly reason: CreateBookingConflict) {
    super(reason);
    this.name = "CreateBookingError";
  }
}

type TrialClassAvailabilityRow = {
  capacity: number;
  confirmed_seats: number;
};

function hasSqliteCode(error: unknown, code: string): boolean {
  return Boolean(error && typeof error === "object" && "code" in error && error.code === code);
}

export function createPendingBooking(
  studentId: string,
  trialClassId: string,
  connection: DatabaseConnection = getDatabase(),
): BookingApiResource {
  const studentExists = connection.prepare("SELECT 1 FROM students WHERE id = ?").get(studentId);

  if (!studentExists) {
    throw new CreateBookingError("student_not_found");
  }

  const trialClass = connection
    .prepare(
      `
      SELECT
        tc.capacity,
        COUNT(b.id) AS confirmed_seats
      FROM trial_classes AS tc
      LEFT JOIN bookings AS b
        ON b.trial_class_id = tc.id
       AND b.status = 'confirmed'
      WHERE tc.id = ?
      GROUP BY tc.id
    `,
    )
    .get(trialClassId) as TrialClassAvailabilityRow | undefined;

  if (!trialClass) {
    throw new CreateBookingError("trial_class_not_found");
  }

  if (trialClass.confirmed_seats >= trialClass.capacity) {
    throw new CreateBookingError("class_full");
  }

  const id = randomUUID();
  const timestamp = new Date().toISOString();

  try {
    connection
      .prepare(
        `
        INSERT INTO bookings (
          id,
          student_id,
          trial_class_id,
          status,
          created_at,
          updated_at
        ) VALUES (?, ?, ?, 'pending_payment', ?, ?)
      `,
      )
      .run(id, studentId, trialClassId, timestamp, timestamp);
  } catch (error) {
    if (hasSqliteCode(error, "SQLITE_CONSTRAINT_UNIQUE")) {
      throw new CreateBookingError("duplicate_booking");
    }

    throw error;
  }

  return {
    id,
    studentId,
    trialClassId,
    status: "pending_payment",
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}
