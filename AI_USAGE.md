# AI Usage

## Tool used

- OpenAI Codex
  - Used as a coding, design, debugging, and review collaborator
  - Final scope and architecture decisions were directed and reviewed by me

## What I used AI for

- Planning and implementing the frontend, API, and database layers
- Reasoning about edge cases, debugging issues, and writing tests
- Configuring project tooling, verifying the result, and drafting documentation

## Where AI helped me move faster

- **Scaffolding:** AI drafted repetitive project structure, types, components, and route boilerplate. This gave me more time to focus on product and technical decisions.
- **Verification:** AI repeatedly ran tests, linting, type checks, production builds, and browser checks after each increment. This shortened the feedback loop while I reviewed the results.

## Where I corrected or rejected AI output

- **SQLite instead of Postgres:** AI initially leaned toward the production stack. I chose SQLite because it keeps the take-home portable and quick to run, while documenting Postgres as the production direction.
- **Parent data model:** AI considered adding a `parents` table from the suggested model. I omitted it because authentication and ownership were out of scope, so it would not enforce a meaningful relationship.
- **API boundary:** AI initially suggested reading SQLite directly from a Server Component. I chose an explicit REST API so the backend contract remained visible and reusable.

## What I would change next time

- Use Codex's grilling skill before coding to challenge assumptions about scope, data modeling, API boundaries, payment semantics, and concurrency.
- Save the agreed decisions in a short technical brief and give it to AI during each implementation step.
- Ask AI to perform a final requirement-to-evidence audit before polishing the submission.

## How I verified the result

- **Automated tests:** Vitest uses an in-memory SQLite database with the real schema and seed data. Tests cover availability, duplicates, full classes, failed payments, the last seat, and confirmed-only rosters.
- **Static checks:** ESLint, Prettier, and TypeScript validate code quality, formatting, and types.
- **Build and CI:** `next build` verifies the production build. GitHub Actions repeats tests and static checks on pushes and pull requests.
- **Functional review:** Browser checks cover desktop/mobile layouts, navigation, class switching, and console errors. `npm run demo:last-seat-race` verifies the required race through the real API.

Local verification:

```bash
npm run test
npm run lint
npm run prettier:check
npm run typecheck
npm run build
```
