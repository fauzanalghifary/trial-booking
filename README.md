# Ottodot Trial Booking

A small, reliable trial-booking slice for Ottodot. A parent can choose a child and an available science class, create a booking, complete a mock payment, and see the resulting status. Teachers can view confirmed students on a class roster.

The implementation prioritizes booking invariants and the last-seat race over feature breadth. Regular enrollment is intentionally out of scope.

## What is included

- Responsive parent booking flow at `/`
- Teacher roster view at `/roster`
- Mock successful and failed payment-result handling
- SQLite schema and deterministic seed data
- Duplicate active-booking prevention
- Transactional capacity recheck before confirmation
- Confirmed-only class rosters
- Unit tests for booking, payment, capacity, and roster behavior
- GitHub Actions checks for tests, linting, formatting, and TypeScript

## Tech stack

- Next.js 16 App Router
- React 19 and TypeScript
- Tailwind CSS 4
- SQLite through `better-sqlite3`
- Vitest

## Run locally

### Prerequisites

- Node.js 24
- npm

Install dependencies and start with a fresh seeded database:

```bash
npm ci
npm run dev:fresh
```

Open [http://localhost:3000](http://localhost:3000). Use **Class roster** in the top-right corner to open the teacher view.

`dev:fresh` deletes and recreates the local database before starting Next.js. For subsequent runs where existing bookings should be preserved, use:

```bash
npm run dev
```

To reset the data independently, stop the development server first and run:

```bash
npm run db:reset
```

The database is created at `data/trial-booking.db`. A different path can be supplied to the application with `DATABASE_PATH`.

## Verification

Run the same checks used by CI:

```bash
npm run test
npm run lint
npm run prettier:check
npm run typecheck
npm run build
```

The tests use an isolated in-memory SQLite database. They cover:

- availability derived from confirmed bookings
- duplicate active bookings
- booking an already-full class
- failed payment exclusion from the roster
- two pending bookings competing for the final seat
- confirmed-only, empty, and missing class rosters

### Demonstrate the last-seat race

Start the application from clean seed data in one terminal:

```bash
npm run dev:fresh
```

Then run the API-level simulation in a second terminal:

```bash
npm run demo:last-seat-race
```

The script creates pending bookings for User A (Maya) and User B (Leo) against the seeded 3/4 Volcano Lab. User B completes payment first, then User A attempts payment from the stale pending booking. The script verifies that:

- User B becomes `confirmed`
- User A receives `409 class_full_after_payment`
- the class finishes at 4/4 rather than 5/4
- only the winning student appears on the confirmed roster

The simulation changes local demo data. Run `npm run dev:fresh` afterward to restore the original fixtures. Set `BASE_URL` to target a server on a different local port.

## Seed data

The reset command applies [`src/db/schema.sql`](src/db/schema.sql) and [`src/db/seed.sql`](src/db/seed.sql). The fixtures include:

- a class with three of four seats confirmed
- a class with available seats
- a full class
- a failed payment attempt
- students used as existing roster members

Maya and Leo represent the current parent's children. Authentication is not part of this slice, so that parent scope is explicit synthetic data rather than a `parents` table or session-derived relationship.

## API

All responses use either `{ "data": ... }` or `{ "error": { "code": ..., "message": ... } }`. Dynamic booking data is returned with `Cache-Control: no-store`.

| Method | Endpoint                                    | Purpose                                               |
| ------ | ------------------------------------------- | ----------------------------------------------------- |
| `GET`  | `/api/students`                             | List the current synthetic parent's children          |
| `GET`  | `/api/trial-classes`                        | List classes with confirmed and available seat counts |
| `POST` | `/api/bookings`                             | Create a `pending_payment` booking                    |
| `POST` | `/api/bookings/:bookingId/payment-attempts` | Record a mock payment result and update the booking   |
| `GET`  | `/api/trial-classes/:trialClassId/roster`   | Return the class and confirmed students only          |

Create a booking:

```bash
curl -X POST http://localhost:3000/api/bookings \
  -H 'Content-Type: application/json' \
  -d '{"studentId":"maya","trialClassId":"mission-to-mars"}'
```

Record a successful mock payment result using the returned booking ID:

```bash
curl -X POST http://localhost:3000/api/bookings/BOOKING_ID/payment-attempts \
  -H 'Content-Type: application/json' \
  -d '{"outcome":"succeeded"}'
```

The payment endpoint also accepts `{ "outcome": "failed" }` to record a declined mock payment.

## Backend and data design

### Data model

```mermaid
erDiagram
    STUDENTS ||--o{ BOOKINGS : makes
    TRIAL_CLASSES ||--o{ BOOKINGS : receives
    BOOKINGS ||--o{ PAYMENT_ATTEMPTS : records

    STUDENTS {
        text id PK
        text name
        integer age
    }
    TRIAL_CLASSES {
        text id PK
        integer capacity
        text starts_at
        text teacher
    }
    BOOKINGS {
        text id PK
        text student_id FK
        text trial_class_id FK
        text status
    }
    PAYMENT_ATTEMPTS {
        text id PK
        text booking_id FK
        text outcome
        text failure_reason
    }
```

The model intentionally has no `parents` table. With no authentication requirement and one synthetic current family, a parent record would add structure without enforcing a meaningful boundary. In a production system, authenticated accounts, guardians, and guardian-student relationships would be modeled explicitly.

SQLite `STRICT` tables, foreign keys, `CHECK` constraints, and targeted indexes keep malformed states out of the database. Class capacity is constrained to four for this assignment.

### Booking states

```text
create booking
    -> pending_payment
        -> confirmed       payment succeeds and capacity remains
        -> payment_failed  mock payment fails
        -> class_full      another booking takes the final seat first
        -> cancelled       modeled, but cancellation is not implemented
```

Only `confirmed` bookings count toward capacity or appear on rosters. Failed, full, and cancelled bookings do not block a later retry. The database permits at most one `pending_payment` or `confirmed` booking for the same student and class through a partial unique index.

### Duplicate bookings

The backend performs friendly existence and capacity checks, but correctness does not depend on UI state or a read-before-write check. A partial unique database index on `(student_id, trial_class_id)` for active statuses rejects competing duplicate inserts. The API converts that constraint failure into a `409 duplicate_booking` response.

### Payment failure

A failed result and the booking's transition to `payment_failed` are written in one transaction. Since only confirmed bookings are counted or selected by the roster query, a failed payment cannot consume a seat or add a student to the roster.

### Last-seat race

Seat selection does not reserve capacity. Capacity is rechecked when payment is processed, because that is the point where a booking becomes roster-eligible.

Payment processing runs in a SQLite `BEGIN IMMEDIATE` transaction:

1. Verify the booking is still `pending_payment`.
2. Count confirmed bookings for its class.
3. If capacity remains, record the successful attempt and confirm the booking atomically.
4. If the class is full, record a `class_full` failure and move the booking to `class_full`.

`BEGIN IMMEDIATE` obtains SQLite's write reservation before the capacity read. Competing payment transactions therefore cannot both observe and claim the same final seat: one completes first, then the other reads the updated confirmed count.

This choice is compact and deterministic for a local, single-database take-home. The tradeoff is coarse write serialization: SQLite allows one writer at a time, even for unrelated classes. For production and multiple application instances, I would use Postgres and keep the same invariant inside a transaction, locking the relevant class row with `SELECT ... FOR UPDATE` before rechecking capacity and confirming the booking.

With a real payment provider, I would authorize first, claim the seat transactionally, then capture after confirmation. If the seat were lost, the authorization would be voided. Provider webhooks and idempotency keys would make retries safe.

### Responsibility boundaries

| Layer           | Responsibilities                                                                                                                                           |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| UI              | Guide selection, disable visibly full classes, display progress and actionable errors. UI checks improve experience but are never trusted for correctness. |
| API/backend     | Validate request shape, map domain conflicts to stable HTTP errors, and orchestrate booking/payment transitions.                                           |
| Database        | Enforce foreign keys, valid status/outcome values, one active booking per student/class, and atomic last-seat confirmation.                                |
| Background jobs | None in this slice. Production jobs would expire stale pending bookings, reconcile payment-provider events, and alert on invariant violations.             |

## Architecture choices

- **REST API between UI and data layer:** the browser consumes explicit API resources rather than importing database code.
- **Small domain-focused database modules:** booking, payment, students, classes, and rosters have separate query/service files.
- **Injectable database connection:** production code defaults to the application connection; tests inject an in-memory connection.
- **Recorded payment attempts:** payment history is separate from booking state so failures are observable rather than overwritten.
- **No ORM:** direct parameterized SQL keeps the small schema and transaction boundaries visible. An ORM would add limited value at this size.
- **No response caching:** seat availability, payment status, and rosters are correctness-sensitive and fetched fresh.

## Assumptions

- The UI represents one already-identified synthetic parent with two children.
- Trial classes always have a capacity of four.
- Currency and price are fixed for the mock payment UI.
- The payment endpoint receives a trusted mock outcome; no card data is processed.
- Class times are displayed in `Asia/Jakarta`.
- The demo runs as one application instance against one local SQLite database.

## Deliberately cut

- Regular enrollment
- Authentication and parent/teacher/admin authorization
- Parent and guardian account modeling
- Real payment-provider integration, webhooks, refunds, and idempotency keys
- Seat holds and pending-booking expiration
- Cancellation and rescheduling workflows
- Email or messaging notifications
- Database migration tooling and hosted persistence
- Full browser end-to-end and multi-process concurrency tests

## What I would monitor after release

- `duplicate_booking`, `class_full`, and `class_full_after_payment` conflict rates
- confirmed bookings compared with capacity, with an alert for any over-capacity class
- stale `pending_payment` bookings and payment attempts without a matching terminal state
- payment authorization/capture outcomes compared with booking status
- roster counts and changes close to class start time
- SQLite busy timeouts, transaction latency, and API error rates
- booking funnel completion from class selection through confirmation

Logs would include booking and class IDs plus stable error codes, while avoiding payment details and unnecessary child data.

## With more time

1. Add authenticated parent and staff roles with server-side authorization on every resource.
2. Move production persistence to Postgres and introduce versioned migrations.
3. Integrate a payment provider with authorization/capture, signed webhooks, and idempotency.
4. Add stale-booking expiry and explicit cancellation flows.
5. Add API contract tests, browser end-to-end tests, and a real multi-connection concurrency test.
6. Add audit history and operational tools for roster corrections.

## Time spent

Approximately 2.5 hours of implementation time, based on the development history. The work was built incrementally, so this is an estimate rather than a separately tracked timer.
