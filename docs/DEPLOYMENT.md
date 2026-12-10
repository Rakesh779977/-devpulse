# Optional deployment guide

Keep the project working locally before attempting deployment. Do not put secrets in GitHub.

## 1. MongoDB Atlas

1. Create a small MongoDB Atlas cluster and a database user with a strong password.
2. Add the deployment platform's outbound IPs to the Atlas IP access list. For a short assessment demo, use a narrowly scoped temporary rule only if you understand the exposure; remove it after evaluation.
3. Copy the Node.js connection string and set the database name to `devpulse`.
4. Keep the connection string only in the backend hosting provider's environment variables.

## 2. Deploy the API to Render

Create a **Web Service** connected to the public GitHub repository.

- Root directory: `server`
- Runtime: Node
- Build command: `npm install`
- Start command: `npm start`

Set environment variables:

```env
NODE_ENV=production
MONGODB_URI=<your Atlas connection string>
CLIENT_URL=<your deployed Vercel frontend origin>
```

Render supplies `PORT`; the API also defaults to `5000` for local development. Once deployed, verify `https://<your-api-host>/api/health` returns a successful JSON response.

## 3. Deploy the React app to Vercel

Import the same GitHub repository as a separate Vercel project.

- Root directory: `client`
- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`

Set this environment variable before building:

```env
VITE_API_URL=https://<your-api-host>/api
```

After the frontend is deployed, set the backend's `CLIENT_URL` to the exact Vercel origin (for example, `https://devpulse-demo.vercel.app`) and redeploy the API.

## 4. Verify the live demo

- Open the Vercel URL in a private/incognito browser window.
- Confirm the dashboard loads and the browser console has no CORS or network errors.
- Create an incident and verify it remains after a page refresh.
- Record a deployment and update its status.
- Test search and filters.
- Verify the API health endpoint separately.
- Add only URLs you have tested to the main README and assessment email.

Do not describe the project as production-ready. It is a portfolio assessment prototype without authentication, role-based access control, automated CI/CD integration or an audit log.
