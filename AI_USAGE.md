# AI Usage

## Tool used

- OpenAI Codex
- Used as a coding, design, debugging, and review collaborator
- Final scope and architecture decisions were directed and reviewed by me

## What I used AI for

- Breaking the assignment into incremental slices
- Building the Next.js UI and API
- Designing the SQLite schema and seed data
- Reasoning about duplicate bookings and the last-seat race
- Writing and refining unit tests
- Diagnosing a React hydration mismatch
- Configuring Vitest, Prettier, TypeScript, and GitHub Actions
- Reviewing desktop and mobile UI states in the browser
- Drafting documentation

## Where AI helped me move faster

- Carried the roster feature through types, SQL, API, UI, and tests in one context
- Reduced context switching between frontend, backend, database, and verification
- Repeated local CI checks and browser review after changes

## Where I corrected or rejected AI output

- **API boundary:** rejected direct SQLite access from a Server Component and chose an explicit REST API.
- **Data model:** rejected a `parents` table because authentication and ownership were out of scope.
- **Product language:** removed internal/demo wording from the parent-facing UI.
- **Fixture IDs:** aligned seeded booking/payment IDs with runtime UUID formatting.

The API correction resulted in:

- `GET /api/students`
- `GET /api/trial-classes`
- `POST /api/bookings`
- `POST /api/bookings/:bookingId/payment-attempts`
- `GET /api/trial-classes/:trialClassId/roster`

## What I would change next time

- Define API contracts, statuses, constraints, and concurrency strategy before the first UI pass.
- Add formatting configuration before creating most files.
- Maintain a short decision log during implementation.
- Keep functional and mechanical formatting commits separate from the start.

## How I verified the result

- In-memory SQLite tests use the real schema and seed files.
- Booking tests cover availability, duplicates, full classes, failed payments, and the final seat.
- Roster tests cover confirmed-only, empty, and missing rosters.
- ESLint, Prettier, and TypeScript checks pass.
- `next build` passes.
- Desktop/mobile browser review covered navigation, class switching, layout, and console errors.
- GitHub Actions repeats tests and static checks on pushes and pull requests.
- `npm run demo:last-seat-race` verifies the required race through the real API.

Local verification:

```bash
npm run test
npm run lint
npm run prettier:check
npm run typecheck
npm run build
```
