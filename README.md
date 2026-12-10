# DevPulse — Engineering Operations Dashboard

DevPulse is a MERN-stack engineering operations application for tracking service incidents and deployment activity. It gives a small software team a single place to review incident severity and status, record deployments, and see a summary of current operational activity.

> **Project:** Software Developer Intern technical assessment — Frigga Cloud
> **Status:** Runs locally with MongoDB Atlas. A public repository and hosted demo URL should be added after they are created and verified.

## Features

### Incident management

- Create, list, view, update and delete incidents.
- Record title, description, affected service, severity, status and assignee.
- Search by incident title, service or assignee.
- Filter by incident status and severity.
- Validate request data in the API before database writes.
- Confirm deletion in the user interface before sending the delete request.

### Deployment tracking

- Record a deployment's service, version, target environment, status, owner and notes.
- Track `development`, `staging` and `production` environments.
- Track `in-progress`, `succeeded`, `failed` and `rolled-back` statuses.
- Filter deployment records by environment and status.
- Update a deployment's status.

### Operations overview

- Display open, investigating, resolved and critical incident metrics.
- Show deployments created during the API server's current calendar day.
- Display the unresolved incident distribution by severity (open and investigating incidents).
- Show recent incidents and the latest deployment activity.

### Engineering practices

- Separate React client and Express API.
- Keep route definitions, controllers, Mongoose models and Zod schemas in separate modules.
- Use a consistent JSON success/error response format.
- Apply Helmet security headers, a CORS origin allow-list, request-size limits and API rate limiting.
- Include backend integration tests using Node's test runner, Supertest and `mongodb-memory-server`.

## Screenshots

These screenshots were captured while running the application locally. They demonstrate the dashboard and the incident update/delete workflow. Deployment workflow screenshots can be added after that workflow has been manually verified.

### Overview dashboard

![DevPulse overview dashboard](docs/screenshots/overview-dashboard.webp)

### Incident updated

![Incident status updated to Investigating](docs/screenshots/incident-updated.webp)

### Delete confirmation

![Browser confirmation before deleting a test incident](docs/screenshots/incident-delete-confirmation.webp)

### Incident list after deletion

![Incident list after the test incident was deleted](docs/screenshots/incidents-after-delete.webp)

## Technology stack

| Layer               | Technology                                            |
| ------------------- | ----------------------------------------------------- |
| Frontend            | React 19, Vite 8, JavaScript, CSS                     |
| Backend             | Node.js, Express 5                                    |
| Database            | MongoDB, Mongoose 9                                   |
| Request validation  | Zod 4 and Mongoose schema validation                  |
| Security middleware | Helmet, CORS, express-rate-limit                      |
| Tests               | Node.js test runner, Supertest, mongodb-memory-server |

**Node.js requirement:** `>=20.19.0` (Node.js 22 is suitable). npm is used to install dependencies.

## Architecture

```text
Browser
  React UI (Vite, default http://localhost:5173)
       |
       | HTTP + JSON, using VITE_API_URL
       v
  Express API (default http://localhost:5000)
       |
       +-- /api/health
       +-- /api/incidents
       +-- /api/deployments
       +-- /api/dashboard/summary
       |
       +-- Zod request-validation middleware
       +-- Controllers
       +-- Mongoose models
       |
       v
  MongoDB (database: devpulse)
```

The React application does **not** connect directly to MongoDB. It calls the Express API. The API validates incoming request bodies, invokes the relevant controller, and uses Mongoose to read or write MongoDB documents.

### Incident creation request flow

1. The user submits the incident form in `client/src/components/IncidentModal.jsx`.
2. The frontend calls the API helper in `client/src/lib/api.js` with `POST /api/incidents`.
3. `server/src/routes/incidentRoutes.js` attaches the create-incident Zod validation middleware.
4. `server/src/middleware/validate.js` validates and normalises the request body. Invalid data is passed to the central error handler as an HTTP 400 response.
5. `server/src/controllers/incidentController.js` calls `Incident.create()`.
6. Mongoose persists the document in MongoDB. The API responds with HTTP 201 and the created record.
7. The frontend refreshes its data from the API; the record remains after a browser refresh because it is stored in MongoDB.

## Project structure

```text
devpulse/
├── client/
│   ├── src/
│   │   ├── components/       # Incident/deployment modals and status badge
│   │   ├── lib/api.js        # API fetch helper and query-string helper
│   │   ├── App.jsx           # Main views, state and workflows
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── .env.example
│   └── package.json
├── server/
│   ├── src/
│   │   ├── config/           # MongoDB connection
│   │   ├── controllers/      # Incident, deployment and dashboard handlers
│   │   ├── middleware/       # Request validation and error handling
│   │   ├── models/           # Mongoose schemas and indexes
│   │   ├── routes/           # REST API routes
│   │   ├── schemas/          # Zod request schemas
│   │   ├── scripts/          # Demo-data seed script
│   │   ├── app.js
│   │   └── server.js
│   ├── test/                 # API integration tests
│   ├── .env.example
│   └── package.json
├── docs/
│   ├── screenshots/
│   ├── CODE0-DEVELOPMENT-LOG.md
│   ├── DEPLOYMENT.md
│   ├── INTERVIEW-NOTES.md
│   ├── SUBMISSION-CHECKLIST.md
│   └── TEST-CHECKLIST.md
├── .gitignore
└── README.md
```

## Local setup

### Prerequisites

- Node.js `20.19.0` or newer.
- npm.
- A MongoDB database: MongoDB Atlas or a local MongoDB server.
- VS Code (recommended).

Open the project root (`devpulse`) in VS Code. Use **two terminals** so the backend and frontend can run at the same time.

### 1. Configure and install the backend

In terminal 1, from the project root:

```powershell
cd server
Copy-Item .env.example .env
npm install
```

Open `server/.env`. For MongoDB Atlas, set `MONGODB_URI` to your private Atlas connection string and include the database name `devpulse` in the URI path. A typical configuration is:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<database-user>:<url-encoded-password>@<cluster-host>/devpulse?retryWrites=true&w=majority&appName=Cluster0
CLIENT_URL=http://localhost:5173
```

For a local MongoDB instance, the URI can instead be:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/devpulse
```

Do not commit `.env` or paste credentials into screenshots, issue reports or the README. If a database password contains URI-reserved characters (for example `@`), URL-encode those characters before placing the password in the URI.

### 2. Seed sample data (optional)

Still in `server/`:

```powershell
npm run seed
```

The seed script inserts the example incidents and deployments only when the corresponding collections are empty. It preserves existing records; it is not a database reset command.

### 3. Start the backend

In terminal 1:

```powershell
npm run dev
```

Expected startup messages include a successful MongoDB connection and the API listening on port `5000` (unless `PORT` is changed).

Verify the health endpoint:

- `http://localhost:5000/api/health`

The root URL `http://localhost:5000/` is not a homepage; the API returns a route-not-found response there. Use `/api/health` to check the service.

### 4. Configure and start the frontend

Open terminal 2, from the project root:

```powershell
cd client
Copy-Item .env.example .env
npm install
```

Confirm `client/.env` contains:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```powershell
npm run dev
```

Open the URL printed by Vite, normally:

- `http://localhost:5173`

Keep both terminals running while using the application.

## API reference

All successful responses follow this shape:

```json
{
  "success": true,
  "data": {}
}
```

Errors follow this shape:

```json
{
  "success": false,
  "error": {
    "message": "A readable error message",
    "details": []
  }
}
```

### Endpoints

| Method   | Endpoint                 | Description                                                            |
| -------- | ------------------------ | ---------------------------------------------------------------------- |
| `GET`    | `/api/health`            | Health check                                                           |
| `GET`    | `/api/dashboard/summary` | Dashboard metrics and latest deployments                               |
| `GET`    | `/api/incidents`         | List incidents; supports `q`, `status` and `severity` query parameters |
| `POST`   | `/api/incidents`         | Create an incident                                                     |
| `GET`    | `/api/incidents/:id`     | Retrieve one incident                                                  |
| `PATCH`  | `/api/incidents/:id`     | Partially update an incident                                           |
| `DELETE` | `/api/incidents/:id`     | Delete an incident                                                     |
| `GET`    | `/api/deployments`       | List deployments; supports `environment` and `status` query parameters |
| `POST`   | `/api/deployments`       | Record a deployment                                                    |
| `PATCH`  | `/api/deployments/:id`   | Update a deployment's status                                           |

### Incident fields and allowed values

- `title`: required, 3–100 characters.
- `service`: required, 2–60 characters.
- `description`: optional, up to 1,000 characters.
- `severity`: `P0`, `P1`, `P2` or `P3`.
- `status`: `open`, `investigating` or `resolved`.
- `assignee`: optional, up to 80 characters; defaults to `Unassigned`.

### Deployment fields and allowed values

- `service`: required, 2–60 characters.
- `version`: required, 1–40 characters.
- `environment`: `development`, `staging` or `production`.
- `status`: `in-progress`, `succeeded`, `failed` or `rolled-back`.
- `deployedBy`: optional, up to 80 characters; defaults to `Engineering team`.
- `notes`: optional, up to 500 characters.

## Testing and production build

Run backend integration tests from the `server/` directory:

```powershell
npm test
```

The test suite covers the health endpoint, incident validation and creation, incident filtering, partial update and deletion, invalid/missing incident handling, deployment creation/status update, dashboard summary and unknown-route handling. Tests use `mongodb-memory-server`; on first use it may need to download a MongoDB test binary.

Build the frontend from the `client/` directory:

```powershell
npm run build
```

The generated production assets are written to `client/dist/`.

**Before submitting:** record the actual test and build results from your machine. Do not describe a check as passing until you have run it successfully.

## Code0 and AI-assisted development

Code0 was used during development to review the codebase and support engineering analysis. The review prompt covered five areas:

1. **Architecture review:** identify the client, API, route, controller, model and database layers.
2. **Request-flow tracing:** follow incident creation from the React form through the API to MongoDB.
3. **Validation and error handling:** review Zod schemas, validation middleware and API error responses.
4. **CRUD edge cases:** identify input, ID, missing-record, update and delete cases to verify.
5. **Security and maintainability:** review CORS, Helmet, rate limiting, validation boundaries and the lack of authentication.

The review was independently checked against the source files, including `IncidentModal.jsx`, `api.js`, `incidentRoutes.js`, `incidentController.js`, `validation.js`, `Incident.js` and `app.js`. The user manually verified the incident create/read/update/delete workflow in the local application, including persistence after refresh. The review identified that authentication and role-based access control are not implemented; this is documented as a prototype limitation rather than presented as a production-ready security posture.

See [`docs/CODE0-DEVELOPMENT-LOG.md`](docs/CODE0-DEVELOPMENT-LOG.md) for the activity record. Keep the prompts, outputs, changes and independent verification in that log truthful to the Code0 sessions actually completed. Do not claim Code0 generated or changed code unless that happened and you reviewed the diff.

## Security and known limitations

- **No authentication or authorisation:** the assessment prototype does not have login, session management, API tokens or role-based access control. Do not expose it as a public production service with real operational data.
- **Manual deployment records:** the application records deployment information; it does not deploy software or integrate with a CI/CD provider or cloud deployment API.
- **No external observability integration:** incidents are entered and managed in DevPulse; they are not automatically ingested from monitoring or alerting systems.
- **No pagination:** incident and deployment list endpoints are capped at 100 records.
- **No audit timeline:** the app stores Mongoose timestamps but does not provide a full history of who changed each field and when.
- **No enforced incident lifecycle policy:** incident status updates are validated against the allowed enum values, but transitions between statuses are not restricted by a workflow state machine.
- **Dashboard day boundary:** the deployments-today metric uses the API server's local calendar-day boundary.
- **Dashboard chart wording:** the severity chart counts unresolved incidents (open and investigating), although the current heading says “Open incidents by severity.” Rename that heading and its “open incidents” count label to “Unresolved incidents by severity” and “unresolved incidents” so the UI matches the calculation.
- **Demo records are fictional:** seeded records are for local demonstration only.

## Deployment

A deployment guide is provided in [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) for MongoDB Atlas, a Render API service and a Vercel frontend. Deployment is optional for local development. Add a live URL here only after testing the deployed frontend, API, database writes and refresh persistence end to end.

- **GitHub repository:** _add the public repository URL after pushing the project._
- **Live demo:** _add a verified URL only after successful deployment._
- **Demo video:** _optional; add a URL if recorded._

## License

See [`LICENSE`](LICENSE).
