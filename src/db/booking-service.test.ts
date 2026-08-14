import Database from "better-sqlite3";
import { readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { CreateBookingError, createPendingBooking } from "./bookings";
import { RecordPaymentError, recordPaymentAttempt } from "./payment-attempts";
import { listCurrentStudents } from "./students";
import { listTrialClasses } from "./trial-classes";

const schema = readFileSync(path.join(process.cwd(), "src", "db", "schema.sql"), "utf8");
const seed = readFileSync(path.join(process.cwd(), "src", "db", "seed.sql"), "utf8");

function captureError(action: () => void): unknown {
  try {
    action();
    return undefined;
  } catch (error) {
    return error;
  }
}

describe("trial booking service", () => {
  let connection: Database.Database;

  beforeEach(() => {
    connection = new Database(":memory:");
    connection.pragma("foreign_keys = ON");
    connection.exec(schema);
    connection.exec(seed);
  });

  afterEach(() => {
    connection.close();
  });

  it("returns only the synthetic current user's children and accurate availability", () => {
    expect(listCurrentStudents(connection).map((student) => student.id)).toEqual(["maya", "leo"]);

    expect(
      listTrialClasses(connection).map((trialClass) => ({
        id: trialClass.id,
        confirmedSeats: trialClass.confirmedSeats,
        availableSeats: trialClass.availableSeats,
        isFull: trialClass.isFull,
      })),
    ).toEqual([
      {
        id: "volcano-lab",
        confirmedSeats: 3,
        availableSeats: 1,
        isFull: false,
      },
      {
        id: "mission-to-mars",
        confirmedSeats: 1,
        availableSeats: 3,
        isFull: false,
      },
      {
        id: "secret-life-of-plants",
        confirmedSeats: 4,
        availableSeats: 0,
        isFull: true,
      },
    ]);
  });

  it("rejects duplicate active bookings and classes that are already full", () => {
    createPendingBooking("maya", "volcano-lab", connection);

    const duplicateError = captureError(() =>
      createPendingBooking("maya", "volcano-lab", connection),
    );
    expect(duplicateError).toBeInstanceOf(CreateBookingError);
    expect((duplicateError as CreateBookingError).reason).toBe("duplicate_booking");

    const fullClassError = captureError(() =>
      createPendingBooking("maya", "secret-life-of-plants", connection),
    );
    expect(fullClassError).toBeInstanceOf(CreateBookingError);
    expect((fullClassError as CreateBookingError).reason).toBe("class_full");
  });

  it("records a failed payment without adding the student to the roster", () => {
    const booking = createPendingBooking("maya", "mission-to-mars", connection);
    const result = recordPaymentAttempt(booking.id, "failed", connection);

    expect(result).toMatchObject({
      kind: "recorded",
      data: {
        booking: { status: "payment_failed" },
        paymentAttempt: { outcome: "failed", failureReason: "card_declined" },
      },
    });
    expect(
      connection
        .prepare(
          "SELECT COUNT(*) AS count FROM bookings WHERE trial_class_id = ? AND status = 'confirmed'",
        )
        .get("mission-to-mars"),
    ).toEqual({ count: 1 });
  });

  it("allows only one pending booking to take the final seat", () => {
    const first = createPendingBooking("maya", "volcano-lab", connection);
    const second = createPendingBooking("leo", "volcano-lab", connection);

    expect(recordPaymentAttempt(first.id, "succeeded", connection)).toMatchObject({
      kind: "recorded",
      data: {
        booking: { status: "confirmed" },
        paymentAttempt: { outcome: "succeeded" },
      },
    });
    expect(recordPaymentAttempt(second.id, "succeeded", connection)).toEqual({
      kind: "class_full",
    });

    expect(
      connection
        .prepare(
          "SELECT COUNT(*) AS count FROM bookings WHERE trial_class_id = ? AND status = 'confirmed'",
        )
        .get("volcano-lab"),
    ).toEqual({ count: 4 });
    expect(
      connection
        .prepare("SELECT outcome, failure_reason FROM payment_attempts WHERE booking_id = ?")
        .get(second.id),
    ).toEqual({ outcome: "failed", failure_reason: "class_full" });
    const repeatedPaymentError = captureError(() =>
      recordPaymentAttempt(first.id, "succeeded", connection),
    );
    expect(repeatedPaymentError).toBeInstanceOf(RecordPaymentError);
    expect((repeatedPaymentError as RecordPaymentError).reason).toBe("booking_not_payable");
  });
});
