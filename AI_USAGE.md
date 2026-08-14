# AI Usage

## AI tools used

I used OpenAI Codex throughout this take-home as a coding and design collaborator.

## What I used AI for

I used Codex to help with:

- breaking the assignment into incremental product and engineering slices
- bootstrapping and evolving the Next.js application
- exploring frontend layout and interaction options
- implementing the SQLite schema, seed data, API routes, and database services
- reasoning about duplicate bookings and the last-seat race
- writing and refining unit tests
- diagnosing a React hydration mismatch
- configuring Vitest, Prettier, TypeScript checks, and GitHub Actions
- reviewing the booking and roster interfaces in a browser at desktop and mobile sizes
- drafting implementation documentation

I reviewed each increment, questioned design choices, and decided whether to accept, revise, or defer the proposed direction before continuing.

## Where AI helped me move faster

AI was especially useful when implementing the confirmed-only roster slice. It helped carry one decision through the full stack: define the response type, write the parameterized SQLite query, expose the REST endpoint, add the teacher-facing page, and cover confirmed, pending, failed, empty, and missing roster cases with tests. Keeping those layers in one working context reduced the time normally spent switching between schema, API, UI, and test concerns.

AI also accelerated verification by running the same checks later used in CI and by inspecting the local application in the browser after implementation.

## Where I corrected or rejected AI output

I rejected the initial suggestion that the booking page could query SQLite directly from a Next.js Server Component without an API endpoint. Although that would have been a valid shortcut for a small application, I wanted an explicit API layer because the assignment evaluates backend design and because a resource boundary is useful for other clients and future workflows.

That correction led to REST-oriented resources:

- `GET /api/students`
- `GET /api/trial-classes`
- `POST /api/bookings`
- `POST /api/bookings/:bookingId/payment-attempts`
- `GET /api/trial-classes/:trialClassId/roster`

I also challenged whether a `parents` table was useful. We deliberately omitted it because authentication and account ownership were out of scope and the demo represents one synthetic current family. Adding the table without a real identity boundary would have made the model look more complete without enforcing anything meaningful.

During UI review, I corrected language that sounded like internal demo controls rather than a real parent-facing product. Failure simulation remained available through the API contract and tests instead of being presented as a parent-facing control.

## What I would change about my AI workflow

If I repeated the exercise, I would establish the backend contract and invariants before spending as much time on the first frontend pass. A short written checkpoint covering resources, statuses, database constraints, payment semantics, and the concurrency strategy would have reduced later refactoring.

I would also introduce formatting configuration before creating most of the UI. Adding Prettier later produced a large mechanical diff that then needed to be separated carefully from functional changes.

Finally, I would ask AI to maintain a concise decision log while building. The important corrections were captured in the conversation, but recording them as they happened would make the final documentation step faster and more precise.

## How I verified the final implementation

I did not treat generated code as verified solely because it compiled. I used several levels of checking:

1. **Database-focused unit tests** use a fresh in-memory SQLite database and the real schema and seed files.
2. **Booking tests** cover availability, duplicate active bookings, full classes, failed payments, and two pending bookings competing for the last seat.
3. **Roster tests** verify confirmed-only membership and empty or missing classes.
4. **Static checks** run ESLint, Prettier verification, and `tsc --noEmit`.
5. **Production compilation** runs `next build`.
6. **Browser review** checks the booking and roster pages, navigation, class switching, responsive layouts, and browser console errors.
7. **GitHub Actions** repeats tests, linting, formatting checks, and type checking on pushes and pull requests.

The final local verification commands are:

```bash
npm run test
npm run lint
npm run prettier:check
npm run typecheck
npm run build
```

AI produced and modified code, but the final scope, architecture choices, tradeoffs, and acceptance decisions were directed and reviewed by me.
