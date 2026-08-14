import "server-only";

import { randomUUID } from "node:crypto";
import type {
  BookingApiResource,
  PaymentAttemptApiResource,
  PaymentAttemptResultApiResource,
  PaymentOutcome,
} from "@/lib/api-types";
import { database } from "./client";

export type RecordPaymentConflict =
  | "booking_not_found"
  | "booking_not_payable";

export class RecordPaymentError extends Error {
  constructor(public readonly reason: RecordPaymentConflict) {
    super(reason);
    this.name = "RecordPaymentError";
  }
}

export type RecordPaymentResult =
  | { kind: "recorded"; data: PaymentAttemptResultApiResource }
  | { kind: "class_full" };

type BookingRow = {
  id: string;
  student_id: string;
  trial_class_id: string;
  status: BookingApiResource["status"];
  created_at: string;
  updated_at: string;
};

type CapacityRow = {
  capacity: number;
  confirmed_seats: number;
};

function toBookingResource(row: BookingRow): BookingApiResource {
  return {
    id: row.id,
    studentId: row.student_id,
    trialClassId: row.trial_class_id,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const recordPaymentTransaction = database.transaction(
  (bookingId: string, outcome: PaymentOutcome): RecordPaymentResult => {
    const booking = database
      .prepare(`
        SELECT id, student_id, trial_class_id, status, created_at, updated_at
        FROM bookings
        WHERE id = ?
      `)
      .get(bookingId) as BookingRow | undefined;

    if (!booking) {
      throw new RecordPaymentError("booking_not_found");
    }

    if (booking.status !== "pending_payment") {
      throw new RecordPaymentError("booking_not_payable");
    }

    const paymentAttempt: PaymentAttemptApiResource = {
      id: randomUUID(),
      bookingId,
      outcome,
      failureReason: outcome === "failed" ? "card_declined" : null,
      recordedAt: new Date().toISOString(),
    };

    if (outcome === "failed") {
      database
        .prepare(`
          INSERT INTO payment_attempts (
            id, booking_id, outcome, failure_reason, recorded_at
          ) VALUES (?, ?, 'failed', ?, ?)
        `)
        .run(
          paymentAttempt.id,
          bookingId,
          paymentAttempt.failureReason,
          paymentAttempt.recordedAt,
        );

      database
        .prepare(`
          UPDATE bookings
          SET status = 'payment_failed', updated_at = ?
          WHERE id = ?
        `)
        .run(paymentAttempt.recordedAt, bookingId);

      return {
        kind: "recorded",
        data: {
          booking: {
            ...toBookingResource(booking),
            status: "payment_failed",
            updatedAt: paymentAttempt.recordedAt,
          },
          paymentAttempt,
        },
      };
    }

    const capacity = database
      .prepare(`
        SELECT
          tc.capacity,
          COUNT(confirmed.id) AS confirmed_seats
        FROM trial_classes AS tc
        LEFT JOIN bookings AS confirmed
          ON confirmed.trial_class_id = tc.id
         AND confirmed.status = 'confirmed'
        WHERE tc.id = ?
        GROUP BY tc.id
      `)
      .get(booking.trial_class_id) as CapacityRow;

    if (capacity.confirmed_seats >= capacity.capacity) {
      database
        .prepare(`
          INSERT INTO payment_attempts (
            id, booking_id, outcome, failure_reason, recorded_at
          ) VALUES (?, ?, 'failed', 'class_full', ?)
        `)
        .run(paymentAttempt.id, bookingId, paymentAttempt.recordedAt);

      database
        .prepare(`
          UPDATE bookings
          SET status = 'class_full', updated_at = ?
          WHERE id = ?
        `)
        .run(paymentAttempt.recordedAt, bookingId);

      return { kind: "class_full" };
    }

    database
      .prepare(`
        INSERT INTO payment_attempts (
          id, booking_id, outcome, failure_reason, recorded_at
        ) VALUES (?, ?, 'succeeded', NULL, ?)
      `)
      .run(paymentAttempt.id, bookingId, paymentAttempt.recordedAt);

    database
      .prepare(`
        UPDATE bookings
        SET status = 'confirmed', updated_at = ?
        WHERE id = ?
      `)
      .run(paymentAttempt.recordedAt, bookingId);

    return {
      kind: "recorded",
      data: {
        booking: {
          ...toBookingResource(booking),
          status: "confirmed",
          updatedAt: paymentAttempt.recordedAt,
        },
        paymentAttempt,
      },
    };
  },
);

export function recordPaymentAttempt(
  bookingId: string,
  outcome: PaymentOutcome,
): RecordPaymentResult {
  // BEGIN IMMEDIATE serializes the capacity recheck and confirmation write.
  return recordPaymentTransaction.immediate(bookingId, outcome);
}
