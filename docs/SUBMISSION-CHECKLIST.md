# Frigga Cloud assessment submission checklist

Use this as the final gate. A feature is not complete until you can demonstrate it and explain the code path.

## Before pushing to GitHub

- [ ] Install dependencies from a clean checkout.
- [ ] Configure MongoDB and run the optional seed script.
- [ ] Confirm `/api/health` responds successfully.
- [ ] Create, edit, filter and delete an incident.
- [ ] Create a deployment and change its status.
- [ ] Confirm dashboard metrics update after writes.
- [ ] Run backend tests and frontend production build; save the actual output.
- [ ] Complete 3–5 Code0 activity entries with real prompts and independent verification.
- [ ] Review `git diff` and remove experimental files and secrets.
- [ ] Check `.env` files and credentials are not staged.
- [ ] Take clean, readable screenshots of dashboard, incidents and deployments.
- [ ] Update README with actual screenshots and a verified demo URL (if deployed).
- [ ] Re-clone the public repository into a separate folder and follow the README from scratch.

## Submission contents

- Public GitHub repository URL.
- Live demo URL, only if the whole workflow was tested end-to-end.
- Optional short screen-recording URL.
- README with setup, architecture, screenshots, tests, limitations and Code0 activity log.

## Suggested use of the 72-hour window

1. **First block:** install Code0 and a supported coding agent; install dependencies; configure MongoDB; get the app running locally.
2. **Second block:** walk every feature manually; fix defects; run tests and production build; document Code0 activities as they happen.
3. **Third block:** deploy only after local verification; capture screenshots; rehearse the technical explanation and likely follow-up questions.
4. **Final block:** test a clean clone, verify the public repository and demo links, then submit before the deadline. Leave a buffer for deployment or email issues.

Do not spend the final hours adding optional features. A stable application and a precise walkthrough are more valuable than unfinished scope.

## Publish the repository

Create a **public** empty repository on GitHub named `devpulse` (do not initialise it with a README or licence), then run these commands from the project root:

```powershell
git init
git add .
git commit -m "Build DevPulse incident and deployment dashboard"
git branch -M main
git remote add origin https://github.com/<your-github-username>/devpulse.git
git push -u origin main
```

Replace the placeholder with your own GitHub username. Confirm the repository visibility is Public and open the README while signed out to verify it is readable.
