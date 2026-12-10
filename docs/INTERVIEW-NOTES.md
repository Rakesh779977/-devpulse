# DevPulse — technical walkthrough notes

Use these as preparation prompts, not as a memorised script. Be able to open the relevant files and explain each flow in your own words.

## 90-second project explanation

“DevPulse is a small engineering-operations dashboard built with the MERN stack. It helps a team keep incident response and deployment activity in one place. The React client calls an Express REST API; Express validates incoming payloads, invokes controllers, and uses Mongoose to persist incidents and deployments in MongoDB. The dashboard combines counts and a small aggregation to show unresolved work by severity. I focused on validation, consistent API errors, readable separation of concerns and testing the important workflows. I intentionally kept authentication and real cloud/CI integrations out of scope and documented those limitations.”

## Trace a complete incident creation request

1. `IncidentModal.jsx` collects the form values and performs immediate user-facing checks.
2. `App.jsx` calls `saveIncident` and serialises the payload as JSON.
3. `client/src/lib/api.js` builds the request and handles network / non-2xx errors.
4. `server/src/routes/incidentRoutes.js` maps `POST /api/incidents` to the validation middleware and controller.
5. `server/src/middleware/validate.js` uses the Zod schema and returns a controlled 400 response for invalid input.
6. `incidentController.js` calls `Incident.create(req.body)`.
7. `models/Incident.js` defines the MongoDB document shape, enums, defaults and timestamps.
8. The API returns `{ success: true, data: incident }`; React reloads the list and dashboard summary.

## Why validate with both Zod and Mongoose?

Zod validates the HTTP request boundary and produces structured, user-facing field errors before database work. Mongoose validates the persistence model as a second line of defence, including when documents are created outside the HTTP path. The two schemas overlap intentionally but serve different boundaries.

## Why use an Express error middleware?

Controllers should focus on request handling. Express 5 forwards rejected promises from async route handlers to the error middleware automatically. One final error middleware maps known failures (validation, cast errors, duplicate keys, malformed JSON and 404s) to a consistent JSON shape. This avoids repeating `try/catch` and response formatting in every controller.

## Why use MongoDB / Mongoose?

Incidents and deployments are document-shaped records with flexible text fields and well-defined enums. Mongoose adds schemas, casting, validation and query helpers. The app does not need relational joins for its current scope. If service ownership or release-to-incident relationships became important, I would model a separate Service collection and reference it by ObjectId.

## Dashboard summary query

`dashboardController.js` runs independent counts and a grouped aggregation in `Promise.all`. This avoids waiting for each query sequentially. The aggregation matches unresolved incidents and groups by severity. For a larger dataset I would examine query plans, refine indexes, cache frequently requested aggregates and introduce pagination.

## Security and reliability choices

- `helmet()` sets common HTTP security headers.
- CORS is restricted to `CLIENT_URL` rather than allowing every origin.
- Rate limiting constrains API request volume.
- JSON bodies are capped at 20 KB.
- Zod validates enum values, lengths and required fields.
- `.env` is ignored by Git; only `.env.example` is committed.
- Errors avoid exposing stack traces or raw internals in production.

These controls are a baseline for a demo, not a complete production security programme. Authentication, authorisation, audit logging, monitoring and secret rotation would be required before multi-user production use.

## Code0 prompts to run and document

Use Code0 with the repository open. Save the actual prompt, response, changed files (if any), and your own verification in `CODE0-DEVELOPMENT-LOG.md`.

**1 — Understand the architecture (read-only)**

> Explore this repository and map the request lifecycle for creating an incident, from the React form to the MongoDB document. Identify the exact files and responsibilities. Do not edit files. Point out any unclear or duplicated responsibilities.

**2 — Validation and edge-case review (plan first)**

> Review the incident and deployment request validation and controllers. List edge cases involving missing fields, whitespace, invalid enum values, invalid MongoDB IDs, nonexistent records and malformed query parameters. Propose a minimal fix plan first; do not modify files until I approve it.

**3 — Testing (plan and execute only after review)**

> Inspect the current backend tests. Identify missing tests for incident create, list/filter, partial update, delete, deployment status update, invalid IDs and dashboard aggregation. Propose the smallest useful test additions. Do not change unrelated application code.

**4 — Frontend/API contract review**

> Trace the incident and deployment forms through the API client and backend. Check that field names, enum values, HTTP methods, response parsing and loading/error states agree across the stack. Report concrete mismatches with file references before proposing edits.

**5 — Final code review**

> Review the current working-tree diff as a careful senior engineer. Prioritise correctness, data loss, security, input validation, async error handling and test coverage. Separate confirmed defects from optional improvements. Do not rewrite files wholesale. For every finding, state how I can reproduce or verify it.

## Questions you should be ready to answer

- What is the difference between PUT and PATCH? Why is PATCH used for partial updates?
- What does Mongoose's `runValidators: true` do during `findByIdAndUpdate`?
- Why is `lean()` used for list queries? What functionality do you give up compared with hydrated Mongoose documents?
- Why is the React API URL configurable through `VITE_API_URL`?
- What does CORS protect against, and what does it not protect against?
- Why should API validation happen on the backend even when the form validates input?
- What are the trade-offs of regex search and a 100-record cap? How would you implement pagination for a larger dataset?
- How would you add authentication and role-based authorisation?
- How would you connect deployments to CI/CD and prevent a user from marking a deployment successful without evidence?
- What would you monitor in production: request latency, error rate, database availability, failed deployments and incident resolution time?

## Scope decisions to explain honestly

- No authentication: acceptable only for the assessment prototype; not acceptable for a shared production workspace.
- Manual deployment entry: demonstrates the data workflow without pretending to integrate with a real CI/CD provider.
- Text service names: fast for a small demo; a `Service` collection and references would become valuable once ownership, environments and service-level history matter.
- 100-record cap: bounds response size; pagination should replace it before real operational use.
