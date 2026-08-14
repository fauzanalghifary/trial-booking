# Ottodot Trial Booking

A reliable trial-booking slice for parents and teachers. Regular enrollment is intentionally out of scope.

## What I built

- Parent booking flow at `/`
- Teacher roster at `/roster`
- Mock payment result recording
- Booking status feedback
- Confirmed-only roster data
- Duplicate and overbooking protection
- SQLite schema and deterministic seed data
- Unit tests and GitHub Actions CI

## Stack

- Next.js 16, React 19, TypeScript
- Tailwind CSS 4
- SQLite with `better-sqlite3`
- Vitest

## Run locally

Requirements:

- Node.js 24
- npm

Install and start with fresh seed data:

```bash
npm ci
npm run dev:fresh
```

- Parent flow: [http://localhost:3000](http://localhost:3000)
- Teacher roster: [http://localhost:3000/roster](http://localhost:3000/roster)
- Preserve existing data on later runs: `npm run dev`
- Reset without starting Next.js: `npm run db:reset`
- Default database: `data/trial-booking.db`
- Optional database override: `DATABASE_PATH=/path/to/database.db`

Stop the server before resetting an existing database connection.

## Verify

Run all local checks:

```bash
npm run test
npm run lint
npm run prettier:check
npm run typecheck
npm run build
```

CI runs tests, lint, Prettier, and typecheck on every push and pull request.

### Last-seat demonstration

Terminal 1:

```bash
npm run dev:fresh
```

Terminal 2:

```bash
npm run demo:last-seat-race
```

The script proves:

- User A and User B both hold `pending_payment` bookings at 3/4 capacity.
- User B pays first and becomes `confirmed`.
- User A pays afterward and receives `409 class_full_after_payment`.
- The class ends at 4/4, not 5/4.
- Only User B joins the roster.

The script changes demo data. Run `npm run dev:fresh` afterward to restore the fixtures. Use `BASE_URL` for a different local port.

## Seed data

`npm run db:reset` applies:

- [`src/db/schema.sql`](src/db/schema.sql)
- [`src/db/seed.sql`](src/db/seed.sql)

Included cases:

- Volcano Lab at exactly 3/4 confirmed students
- Mission to Mars with available seats
- Secret Life of Plants at 4/4
- A failed payment attempt
- Students for existing rosters

Maya and Leo represent one synthetic parent's children. There is no `parents` table because authentication and account ownership are outside this slice.

## API

| Method | Endpoint                                    | Purpose                            |
| ------ | ------------------------------------------- | ---------------------------------- |
| `GET`  | `/api/students`                             | List the current parent's children |
| `GET`  | `/api/trial-classes`                        | List classes and seat counts       |
| `POST` | `/api/bookings`                             | Create a pending booking           |
| `POST` | `/api/bookings/:bookingId/payment-attempts` | Record a mock payment result       |
| `GET`  | `/api/trial-classes/:trialClassId/roster`   | List confirmed students            |

Response conventions:

- Success: `{ "data": ... }`
- Failure: `{ "error": { "code": ..., "message": ... } }`
- Dynamic booking responses: `Cache-Control: no-store`

## Backend design

### Data model

- `students`: child profile data
- `trial_classes`: schedule, teacher, and capacity
- `bookings`: student/class relationship and status
- `payment_attempts`: immutable payment-result history
- Foreign keys connect students and classes to bookings, then bookings to payment attempts.
- SQLite `STRICT` tables and `CHECK` constraints reject invalid values.

### Booking statuses

- `pending_payment`: booking created; no confirmed seat yet
- `confirmed`: payment succeeded and capacity was available
- `payment_failed`: mock payment failed
- `class_full`: the final seat was taken before confirmation
- `cancelled`: modeled but not implemented

Only `confirmed` bookings count toward capacity or appear on rosters.

### Core invariants

- **Duplicate booking:** a partial unique index allows only one `pending_payment` or `confirmed` booking per student and class.
- **Payment failure:** payment-attempt creation and the transition to `payment_failed` happen in one transaction.
- **Roster accuracy:** roster queries select only `confirmed` bookings.
- **Capacity:** the backend rechecks confirmed seats when payment is processed; UI availability is advisory only.

### Last-seat race

Approach:

1. Start a SQLite `BEGIN IMMEDIATE` transaction.
2. Verify the booking is still `pending_payment`.
3. Recount confirmed students for the class.
4. Confirm atomically if capacity remains.
5. Otherwise record `class_full` and reject confirmation.

Why:

- The write reservation is acquired before the capacity read.
- Competing writers cannot both claim the same final seat.

Tradeoffs:

- SQLite serializes all writers, including unrelated classes.
- This is acceptable for a local take-home demo.
- Production would use Postgres and lock the class row with `SELECT ... FOR UPDATE`.
- A real payment flow would authorize, claim the seat, then capture or void the authorization.
- Provider webhooks and idempotency keys would protect retries.

### Responsibility boundaries

- **UI:** selection guidance, visibly full states, progress, and actionable errors
- **API/backend:** request validation, error mapping, and state-transition orchestration
- **Database:** foreign keys, valid states, duplicate protection, and atomic capacity enforcement
- **Background jobs:** omitted; production jobs would expire stale bookings and reconcile payments

### Architecture choices

- REST API separates browser workflows from database access.
- Domain-focused database modules keep queries small.
- Injectable connections allow isolated in-memory tests.
- Direct parameterized SQL keeps constraints and transactions visible.
- Payment attempts are separate from booking state for auditability.
- Correctness-sensitive responses are not cached.

## Assumptions

- One synthetic, already-identified parent
- Trial-class capacity fixed at four
- Fixed mock price and card display
- Trusted mock payment outcomes; no card data processed
- Class display timezone: `Asia/Jakarta`
- One local application instance and SQLite database

## Deliberately cut

- Regular enrollment
- Authentication and role authorization
- Parent/guardian account modeling
- Real payments, webhooks, refunds, and idempotency
- Seat holds and pending-booking expiry
- Cancellation and rescheduling
- Notifications
- Migration tooling and hosted persistence
- Browser end-to-end and multi-process concurrency tests

## What I would monitor

- `duplicate_booking`, `class_full`, and `class_full_after_payment` rates
- Any class where confirmed count exceeds capacity
- Stale `pending_payment` bookings
- Payment results that disagree with booking status
- Roster changes close to class start
- SQLite busy timeouts and transaction latency
- API errors and booking-funnel completion

Logs would use booking/class IDs and stable error codes without payment details or unnecessary child data.

## With more time

- Add authenticated parent and staff roles.
- Move production persistence to Postgres with migrations.
- Integrate payment authorization/capture, webhooks, and idempotency.
- Expire stale bookings and add cancellation.
- Add API, browser, and multi-connection concurrency tests.
- Add audit history and roster-correction tools.

## Time spent

- Approximately 2.5 hours based on development history
- Estimate only; work was built incrementally rather than timed separately
