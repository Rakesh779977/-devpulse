# Manual test checklist

Record the date, browser, result and any bug found for each workflow before submission.

## Application startup

- [ ] MongoDB connection succeeds.
- [ ] `GET /api/health` returns HTTP 200 and `{ success: true }`.
- [ ] React app loads without console errors.
- [ ] API unavailable state displays a readable error instead of a blank page.

## Incidents

- [ ] Create an incident with all fields populated.
- [ ] Create an incident with optional description/assignee blank.
- [ ] Empty or too-short title is rejected in the UI.
- [ ] API rejects missing/invalid required fields with HTTP 400.
- [ ] Incident persists after browser refresh.
- [ ] Search matches title, service and assignee.
- [ ] Status filter works independently and with search.
- [ ] Severity filter works independently and with status.
- [ ] Update title, severity, status and assignee.
- [ ] Delete an incident after confirmation.
- [ ] Invalid ObjectId and nonexistent incident return controlled errors.

## Deployments

- [ ] Record a deployment in development, staging and production.
- [ ] Missing service/version is rejected.
- [ ] Change deployment status to succeeded.
- [ ] Change deployment status to failed and rolled back.
- [ ] Updated status persists after refresh.
- [ ] Dashboard deployment count and latest list update.

## Quality checks

- [ ] `npm test` passes in `server/`.
- [ ] `npm run build` passes in `client/`.
- [ ] No MongoDB URI, password, token or `.env` file is committed.
- [ ] Responsive layout checked at desktop and mobile widths.
- [ ] README setup instructions followed from a clean clone.
- [ ] Code0 activity log contains 3–5 genuine activities and independent verification.
