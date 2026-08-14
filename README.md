# Ottodot Trial Booking

A reliable trial-booking slice for parents and teachers. Regular enrollment is intentionally out of scope.

## What I built

- **Product flows**
  - Parent booking flow
  - Confirmed roster list
- **Backend and reliability**
  - Duplicate and overbooking protection
  - SQLite schema and deterministic seed data
- **Verification**
  - Executable last-seat race demonstration
  - Unit tests and GitHub Actions CI
- **Stack**
  - Next.js 16, React 19, TypeScript
  - Tailwind CSS 4
  - SQLite with `better-sqlite3`
  - Vitest

## Time spent

- Approximately 4 hours

## How to run the solution

### Quick start

Prerequisites:

- Node.js 24
- npm

```bash
npm ci
npm run dev:fresh
```

- **Parent flow:** [http://localhost:3000](http://localhost:3000)
- **Teacher roster:** [http://localhost:3000/roster](http://localhost:3000/roster)

### Development commands

- **Fresh start:** `npm run dev:fresh`
  - Recreates the seeded database, then starts Next.js.
- **Preserve data:** `npm run dev`
  - Starts Next.js without resetting existing bookings.
- **Reset only:** `npm run db:reset`
  - Recreates the database without starting Next.js.
  - Stop the server first so it does not retain the old SQLite connection.

### Run the checks

```bash
npm run test
npm run lint
npm run prettier:check
npm run typecheck
npm run build
```

- Tests use in-memory SQLite with the real schema and seed files.
- CI repeats tests and static checks on every push and pull request.

### Demonstrate the last-seat race

Start `npm run dev:fresh`, then run this in a second terminal:

```bash
npm run demo:last-seat-race
```

The script verifies:

- User A and User B both reach payment at 3/4 capacity.
- User B pays first and becomes `confirmed`.
- User A pays afterward and receives `409 class_full_after_payment`.
- The class ends at 4/4, not 5/4.
- Only User B appears on the confirmed roster.

The script changes demo data. Run `npm run dev:fresh` afterward to restore it.

## Assumptions

- **User and account scope**
  - One synthetic, already-identified parent
  - No `parents` table because authentication and ownership are out of scope
- **Booking and payment scope**
  - Trial-class capacity fixed at four
  - Fixed mock price and card display
  - Trusted mock payment outcomes; no card data processed

## Key architecture and backend decisions

### API

| Method | Endpoint                                    | Purpose                            |
| ------ | ------------------------------------------- | ---------------------------------- |
| `GET`  | `/api/students`                             | List the current parent's children |
| `GET`  | `/api/trial-classes`                        | List classes and seat counts       |
| `POST` | `/api/bookings`                             | Create a pending booking           |
| `POST` | `/api/bookings/:bookingId/payment-attempts` | Record a mock payment result       |
| `GET`  | `/api/trial-classes/:trialClassId/roster`   | List confirmed students            |

### Data model and fixtures

- **Entities**
- `students`: children available for trial booking
- `trial_classes`: classes available for trial booking
  - `bookings`: student/class relationship and status
  - `payment_attempts`: payment-result history
- **Integrity**
  - SQLite `STRICT` tables, foreign keys, and `CHECK` constraints reject invalid states.
  - Transactional records use UUIDs; readable IDs identify stable students and classes.
  - Payment attempts remain separate from booking state so failure history is retained.
- **Seed setup**
  - [`src/db/schema.sql`](src/db/schema.sql) defines the model.
  - [`src/db/seed.sql`](src/db/seed.sql) provides available, 3/4, full, and failed-payment cases.
  - `npm run db:reset` recreates the database from both files.

### Booking lifecycle and invariants

- **Statuses**
  - `pending_payment`: booking created; no confirmed seat yet
  - `confirmed`: payment succeeded and capacity remained
  - `payment_failed`: mock payment failed
  - `class_full`: another booking took the final seat
  - `cancelled`: modeled but not implemented
- **Invariants**
  - Only `confirmed` bookings count toward capacity or appear on rosters.
  - A partial unique index permits one active booking per student/class.
  - Failed payment recording and the `payment_failed` transition are atomic.
  - Capacity is rechecked at payment time; UI availability is advisory.

### Last-seat concurrency

- **Decision:** use pessimistic locking with SQLite `BEGIN IMMEDIATE`.
- **Reason:** seat confirmation is short and correctness-critical; competing writers must serialize before reading capacity.
- **Transaction**
  1. Start a SQLite `BEGIN IMMEDIATE` transaction.
  2. Verify the booking is still `pending_payment`.
  3. Recount confirmed students.
  4. Confirm atomically if capacity remains.
  5. Otherwise record `class_full` and reject confirmation.

- **Guarantee:** the capacity read and confirmation write are atomic, so stale bookings cannot claim a filled seat.
- **Tradeoff:** SQLite serializes all writers, including unrelated classes; acceptable for this portable demo.
- **Production direction:** Postgres with `SELECT ... FOR UPDATE` on the class row.
- **Real payment direction:** authorize, claim the seat, then capture or void; use webhooks and idempotency for retries.

## What I deliberately cut

- **Product scope**
  - Regular enrollment
  - Cancellation and rescheduling
  - Notifications
- **Accounts and payments**
  - Authentication, role authorization, and parent accounts
  - Real payments, webhooks, refunds, and idempotency
  - Seat holds and pending-booking expiry

## What I would monitor after release

- **Booking integrity**
  - Duplicate and class-full booking attempts
  - Any confirmed count exceeding class capacity
  - Stale pending bookings and late roster changes
- **Payment consistency**
  - Payment results that disagree with booking status
  - Payments that succeed after a class becomes full
- **Reliability and product health**
  - API error rates and booking-funnel completion
  - SQLite busy timeouts and transaction latency

Logs would use booking and class IDs with stable error codes, while excluding payment details and unnecessary child data.

## What I would do next with more time

- **Production foundation**
  - Add authenticated parent and staff roles
  - Move persistence to Postgres with migrations
  - Add API, browser, and multi-connection concurrency tests
- **Booking lifecycle**
  - Integrate payment authorization, capture, webhooks, and idempotency
  - Expire stale bookings and support cancellation
- **Operations**
  - Add audit history and roster-correction tools
