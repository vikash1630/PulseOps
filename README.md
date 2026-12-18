# PulseOps

**A multi-tenant incident management platform built with the MERN stack.**

PulseOps gives engineering teams one place to register their services, receive incident events from external applications, coordinate incident response, assign work to teammates, and review an incident's activity history.

> **Project status:** Core application workflows are implemented and have been manually verified. Public deployment links are not included yet; add them after deployment. Automated backend tests and several advanced incident-management capabilities remain future work.

[Repository](https://github.com/vikash1630/PulseOps) · [Portfolio](https://vikashportfolio-psi.vercel.app/) · [LinkedIn](https://www.linkedin.com/in/mundakar-vikash-0a8a6435b)

---

## Contents

- [Product overview](#product-overview)
- [Screenshots](#screenshots)
- [Features](#features)
- [How PulseOps works](#how-pulseops-works)
- [Technology stack](#technology-stack)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Demo data](#demo-data)
- [API reference](#api-reference)
- [Webhook integration](#webhook-integration)
- [Security and validation](#security-and-validation)
- [Testing and verification](#testing-and-verification)
- [Deployment notes](#deployment-notes)
- [Known limitations and next steps](#known-limitations-and-next-steps)
- [AI-assisted development](#ai-assisted-development)
- [Author](#author)

## Product overview

Applications and services can experience failures, latency spikes, dependency outages, and other operational problems. Once an application or monitoring tool detects an issue, the engineering team needs a reliable way to record it, understand its impact, assign responsibility, and track it through resolution.

PulseOps addresses the incident-management part of that workflow. An external application or monitoring system sends an event to a service-specific webhook. PulseOps validates the request and creates an incident. The team can then view the incident, update its status and severity, assign it to a workspace member, and inspect its activity timeline.

PulseOps is an **incident-management and webhook-ingestion application**, not an observability agent. It does not independently inspect customer applications or detect failures; an external application or monitoring system must send the event.

## Screenshots

The following screenshots are included in this repository under `assets/screenshots/`.

### Dashboard

The dashboard summarizes incident volume, open and resolved incidents, service totals, severity distribution, and recent incidents.

<p align="center">
  <img src="assets/screenshots/dashboard.webp" alt="PulseOps dashboard showing incident metrics, severity distribution and recent incidents" width="100%" />
</p>

### Services

The services area lets workspace administrators register services, view their environments and status, edit service details, deactivate services, and generate webhook credentials.

<p align="center">
  <img src="assets/screenshots/services.webp" alt="PulseOps services page showing registered services, environments and service actions" width="100%" />
</p>

### Incidents

The incidents area provides status, severity and service filters, searchable incident records, assignment visibility, and access to incident details.

<p align="center">
  <img src="assets/screenshots/incidents.webp" alt="PulseOps incidents page showing incident filters, statuses, severities and assignees" width="100%" />
</p>

### Workspace registration

A new user can create an account and workspace. The registering user becomes the workspace administrator.

<p align="center">
  <img src="assets/screenshots/register.webp" alt="PulseOps create your workspace registration form" width="52%" />
</p>

## Features

### Authentication and workspaces

- Register an account with a full name, email, password, and workspace name.
- Automatically create a workspace during registration.
- Make the registering user the workspace owner and administrator.
- Log in and log out using JWT-based authentication stored in an HTTP-only cookie.
- Retrieve the active session through the authenticated user endpoint.
- Scope application data to the authenticated user's workspace.

### Service management

- Create, list, view, update, and deactivate services.
- Categorize services by `production`, `staging`, or `development` environment.
- Generate a separate webhook secret for a service.
- Store the webhook secret as a SHA-256 hash rather than storing the raw secret.
- Restrict webhook-secret generation to workspace administrators.

### Incident management

- Create incidents from the application UI or the webhook endpoint.
- View incident details and activity history.
- Update incident information, severity, and status.
- Assign an incident to a member of the same workspace.
- Filter incidents by status, severity, and service.
- Track supported incident states: `open`, `acknowledged`, `investigating`, and `resolved`.
- Track supported severity levels: `critical`, `high`, `medium`, and `low`.

### Activity timeline

- Record incident-related activity such as creation, status changes, severity changes, updates, assignment, and unassignment.
- Use a reusable activity-logging utility to keep activity writes consistent across incident workflows.
- Review the activity history from an incident's details view.

### Webhook ingestion

- Accept events from external applications through a service-specific endpoint.
- Authenticate requests using the service's webhook secret.
- Validate the incoming payload before creating an incident.
- Reject missing or invalid webhook credentials.
- Record an activity entry for an incident created from an accepted webhook.

### Dashboard

- Display incident totals and open/resolved counts.
- Display severity distribution.
- Show recent incidents.
- Show service totals.

### Team management

- View workspace members.
- Add members to the workspace.
- View an individual member's details.
- Update member roles.
- Deactivate workspace members.
- Restrict member-management endpoints to authorized administrators.

## How PulseOps works

### 1. Workspace setup

A user registers and creates a workspace. The first user is assigned the administrator role and becomes the workspace owner. The administrator can register services and manage workspace members.

### 2. Service registration

The administrator creates a service and selects its environment. PulseOps can generate a unique webhook secret for that service. The raw secret is shown at generation time; the stored service record contains its hash.

### 3. Incident intake

An external application or monitoring system detects an issue and sends a payload to the relevant service's webhook endpoint with the service secret in the request header. PulseOps validates the secret and payload, then creates an incident associated with the service and workspace.

### 4. Incident response

Workspace members review incidents in the dashboard, filter the incident list, update status or severity, and assign incidents to teammates. Activity history provides a record of supported changes.

### 5. Resolution and review

When an incident is marked resolved, its status is reflected in the incident list and dashboard metrics. Team members can inspect its timeline to review recorded activity.

## Technology stack

| Area                  | Technology            | Purpose                                    |
| --------------------- | --------------------- | ------------------------------------------ |
| Frontend              | React 19              | Component-based user interface             |
| Build tooling         | Vite                  | Development server and production build    |
| Styling               | Tailwind CSS 4        | Utility-first styling                      |
| Routing               | React Router 7        | Client-side navigation                     |
| Icons                 | Lucide React          | Interface icons                            |
| Backend               | Node.js and Express 5 | REST API and server-side application logic |
| Database              | MongoDB and Mongoose  | Persistent data storage and data modeling  |
| Authentication        | JSON Web Token (JWT)  | Signed session token                       |
| Password security     | bcryptjs              | Password hashing and comparison            |
| Validation            | Zod                   | Request payload validation                 |
| HTTP security         | Helmet                | Security-related HTTP headers              |
| Cross-origin requests | CORS                  | Controlled frontend/API communication      |
| Rate limiting         | express-rate-limit    | Limits repeated API requests               |
| Cookie handling       | cookie-parser         | Reads authentication cookies               |

## Architecture

PulseOps uses a React client that communicates with an Express REST API. The API applies middleware for authentication, authorization, validation, and error handling before invoking controllers. Controllers interact with MongoDB through Mongoose models.

```mermaid
flowchart TD
    A[React frontend] -->|HTTP requests with credentials| B[Express REST API]
    C[External application or monitoring system] -->|Service webhook| B
    B --> D[Middleware: CORS, security, rate limit, auth and validation]
    D --> E[Routes and controllers]
    E --> F[Business logic and utilities]
    F --> G[Mongoose models]
    G --> H[(MongoDB)]
    E --> I[JSON API responses]
    I --> A
```

### Webhook-to-incident flow

```mermaid
sequenceDiagram
    participant Source as External application / monitor
    participant API as PulseOps webhook API
    participant DB as MongoDB
    participant UI as PulseOps dashboard

    Source->>API: POST /api/webhooks/:serviceId + x-webhook-secret
    API->>API: Validate payload and verify service secret
    alt Invalid secret or payload
        API-->>Source: Error response
    else Valid event
        API->>DB: Create incident and activity record
        DB-->>API: Persisted records
        API-->>Source: Success response
        UI->>API: Fetch incidents and dashboard metrics
        API-->>UI: Incident data and metrics
    end
```

### Workspace isolation

Authenticated requests carry the user identity and workspace identity in the signed token. Workspace-aware queries scope data operations to the active workspace. This is intended to prevent one workspace from reading or changing another workspace's records through the application API.

## Project structure

```text
PulseOps/
├── BackEnd/
│   ├── scripts/
│   │   └── seed.js
│   ├── src/
│   │   ├── config/          # Database configuration
│   │   ├── controllers/     # Request handlers and application workflows
│   │   ├── middleware/      # Authentication, authorization, validation and errors
│   │   ├── models/          # Mongoose models
│   │   ├── routes/          # Express route definitions
│   │   ├── utils/           # Reusable utilities, including activity logging
│   │   ├── validators/      # Zod request schemas
│   │   ├── app.js           # Express app and middleware registration
│   │   └── server.js        # Database connection and HTTP server startup
│   ├── .env.example
│   └── package.json
│
├── FrontEnd/
│   ├── src/
│   │   ├── components/     # Shared UI and route components
│   │   ├── context/        # Authentication context
│   │   ├── pages/          # Dashboard, services, incidents, team and auth pages
│   │   ├── services/       # API client and feature-specific API services
│   │   └── App.jsx
│   └── package.json
│
├── assets/
│   └── screenshots/
│       ├── dashboard.webp
│       ├── services.webp
│       ├── incidents.webp
│       └── register.webp
│
└── README.md
```

## Getting started

### Prerequisites

Install the following before running the project:

- [Node.js](https://nodejs.org/) (a current LTS release is recommended)
- npm (included with Node.js)
- [MongoDB Community Server](https://www.mongodb.com/try/download/community) or a [MongoDB Atlas](https://www.mongodb.com/atlas) database
- [Git](https://git-scm.com/)

### 1. Clone the repository

```bash
git clone https://github.com/vikash1630/PulseOps.git
cd PulseOps
```

### 2. Configure and run the backend

```bash
cd BackEnd
npm install
```

Create a file named `.env` in the `BackEnd` directory:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/pulseops
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Use your own MongoDB connection string and a long, random JWT secret. Do not commit `.env` or real credentials to Git.

Start the backend development server:

```bash
npm run dev
```

The API is configured to listen on port `5000` by default. The health endpoint is available at:

```text
http://localhost:5000/api/health
```

For a production-style Node start command, the backend package also provides:

```bash
npm start
```

### 3. Configure and run the frontend

Open a second terminal from the repository root:

```bash
cd FrontEnd
npm install
```

Create `FrontEnd/.env` with the backend API base URL:

```env
VITE_API_URL=http://localhost:5000/api
```

The frontend API client reads `VITE_API_URL` and sends requests with `credentials: "include"` so the browser can include the authentication cookie.

Start the frontend development server:

```bash
npm run dev
```

Open the local URL printed by Vite, normally:

```text
http://localhost:5173
```

### 4. Build the frontend

From the `FrontEnd` directory:

```bash
npm run build
```

To preview the generated production build locally:

```bash
npm run preview
```

## Demo data

An optional backend seed script is available to populate a development database with demonstration records.

The script creates:

- One workspace named `PulseOps Seeded Demo Workspace`.
- One administrator account.
- Seven engineer accounts.
- Eight services (seven active and one inactive).
- One hundred incidents with varied statuses and severities.
- Incident activity history records.

### Run the seed script

Set the following variable in `BackEnd/.env` before running the script:

```env
SEED_DEMO_PASSWORD=choose_a_demo_password_at_least_8_characters_long
```

Then run:

```bash
cd BackEnd
npm run seed
```

The seeded administrator email is:

```text
pulseops.demo.admin@example.com
```

Use the password you configured through `SEED_DEMO_PASSWORD`. The seed script checks for existing demo workspace/accounts and stops rather than intentionally creating duplicate demo data. Run it only against a database where you intend to create these records. **Never publish the demo password or database credentials in the repository.**

## API reference

All application endpoints are prefixed with `/api`. Except for health checks and the incoming webhook endpoint, the routes below require authentication. Workspace member-management endpoints additionally require administrator authorization.

### Health

| Method | Endpoint        | Description  |
| ------ | --------------- | ------------ |
| GET    | `/api/health` | Health check |

### Authentication

| Method | Endpoint               | Description                             |
| ------ | ---------------------- | --------------------------------------- |
| POST   | `/api/auth/register` | Register a user and create a workspace  |
| POST   | `/api/auth/login`    | Authenticate a user                     |
| POST   | `/api/auth/logout`   | Clear the authentication cookie         |
| GET    | `/api/auth/me`       | Return the currently authenticated user |

### Services

| Method | Endpoint                             | Description                                            |
| ------ | ------------------------------------ | ------------------------------------------------------ |
| POST   | `/api/services`                    | Create a service                                       |
| GET    | `/api/services`                    | List services in the current workspace                 |
| GET    | `/api/services/:id`                | Retrieve service details                               |
| PATCH  | `/api/services/:id`                | Update a service                                       |
| DELETE | `/api/services/:id`                | Deactivate a service                                   |
| POST   | `/api/services/:id/webhook-secret` | Generate a service webhook secret (administrator only) |

### Incidents

| Method | Endpoint                          | Description                                      |
| ------ | --------------------------------- | ------------------------------------------------ |
| POST   | `/api/incidents`                | Create an incident from the application          |
| GET    | `/api/incidents`                | List incidents; supports the implemented filters |
| GET    | `/api/incidents/:id`            | Retrieve incident details                        |
| PATCH  | `/api/incidents/:id`            | Update incident details, status, or severity     |
| PATCH  | `/api/incidents/:id/assign`     | Assign or unassign an incident                   |
| GET    | `/api/incidents/:id/activities` | Retrieve an incident's activity history          |

### Workspace members

All endpoints in this section require an authenticated workspace administrator.

| Method | Endpoint                            | Description            |
| ------ | ----------------------------------- | ---------------------- |
| POST   | `/api/workspace/members`          | Add a workspace member |
| GET    | `/api/workspace/members`          | List workspace members |
| GET    | `/api/workspace/members/:id`      | Retrieve a member      |
| PATCH  | `/api/workspace/members/:id/role` | Update a member's role |
| DELETE | `/api/workspace/members/:id`      | Deactivate a member    |

### Dashboard

| Method | Endpoint                   | Description                                          |
| ------ | -------------------------- | ---------------------------------------------------- |
| GET    | `/api/dashboard/metrics` | Retrieve dashboard metrics for the current workspace |

### Webhook ingestion

| Method | Endpoint                     | Description                                        |
| ------ | ---------------------------- | -------------------------------------------------- |
| POST   | `/api/webhooks/:serviceId` | Authenticate and ingest an external incident event |

The webhook endpoint uses a service-specific secret in the `x-webhook-secret` request header rather than the user's dashboard session cookie.

## Webhook integration

### 1. Register a service

Create a service in PulseOps. An administrator can then generate a webhook secret for that service.

### 2. Store the secret securely

Copy the raw webhook secret when it is generated and store it in the external application's secret manager or environment configuration. The raw secret is not intended to be committed to source control. PulseOps stores its SHA-256 hash.

### 3. Send an event

Send an HTTP `POST` request to:

```text
POST https://YOUR_API_HOST/api/webhooks/SERVICE_ID
```

Include the secret in the request header:

```http
Content-Type: application/json
x-webhook-secret: YOUR_SERVICE_WEBHOOK_SECRET
```

Example request body:

```json
{
  "title": "Payment API error rate is elevated",
  "description": "HTTP 5xx rate exceeded the configured threshold",
  "severity": "high"
}
```

The accepted severity values are:

```text
critical | high | medium | low
```

The `title` is required. The `description` is optional. The current validator limits the title to 3–200 characters and the description to at most 2,000 characters.

### 4. Handle the response

A valid request creates a new incident associated with the selected service and its workspace. A missing or invalid secret is rejected with `401 Unauthorized`; an invalid payload is rejected with `400 Bad Request`.

**Important:** The current implementation creates a new incident for each accepted webhook request. Fingerprint-based deduplication and incident aggregation are not implemented.

## Security and validation

The backend currently includes the following protections and controls:

- Passwords are hashed using `bcryptjs` before storage.
- JWTs are stored in an HTTP-only cookie named `pulseops_token`.
- Protected routes use authentication middleware.
- Administrator-only workspace operations use authorization middleware.
- Request bodies are validated using Zod schemas.
- Helmet is enabled for security-related HTTP headers.
- CORS is configured for the frontend origin with credentials enabled.
- API rate limiting is applied under `/api` (100 requests per 15-minute window by the current configuration).
- JSON request bodies are limited to 10 KB.
- Webhook secrets are hashed with SHA-256 before storage and compared using a timing-safe comparison.
- Database queries are scoped to the authenticated workspace where applicable.

### Production cookie and CORS consideration

The current authentication cookie is configured with `httpOnly: true`, `secure` in production, and `sameSite: "lax"`. The frontend also sends requests with `credentials: "include"`.

When the frontend and backend use different hosting domains (for example, a Vercel frontend domain and a Render API domain), browser cookie rules can prevent the authentication cookie from being sent on cross-site API requests. Before deploying to separate sites, configure and test the cookie/CORS setup deliberately. Possible approaches include using frontend and API hostnames under the same site, or adopting an appropriate `SameSite=None; Secure` configuration together with suitable CSRF protection. Do not assume that setting CORS credentials alone solves cross-site cookie behavior.

## Testing and verification

The following workflows have been manually exercised during development using Postman and the application UI:

- Registration, login, logout, and authenticated session retrieval.
- Creating separate workspaces and checking that their dashboard, services, and incidents are isolated.
- Creating, viewing, editing, and deactivating services.
- Generating service-specific webhook secrets.
- Sending webhook requests with valid, invalid, and missing secrets.
- Sending invalid webhook payloads and checking validation responses.
- Creating, viewing, updating, and assigning incidents.
- Reviewing incident activity timelines.
- Filtering incidents by status, severity, and service.
- Viewing dashboard metrics.
- Managing workspace members and roles.
- Building the frontend for production and checking responsive layouts.

**Test scope:** These are manual verification results. An automated backend test suite has not yet been added; the backend package's current `test` script is only a placeholder.

## Deployment notes

The application can be deployed as three components:

| Component      | Suggested hosting                      | Required configuration                                                                                                |
| -------------- | -------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| MongoDB        | MongoDB Atlas                          | `MONGO_URI`                                                                                                         |
| Express API    | Render or another Node.js host         | `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`, `NODE_ENV`, and `PORT` as required by the host |
| React frontend | Vercel or another static frontend host | `VITE_API_URL` pointing to the deployed API's `/api` base URL                                                     |

Before publishing a live demo:

1. Create a production MongoDB database and configure access for the API host.
2. Set a strong, unique `JWT_SECRET` in the backend host's environment settings.
3. Set `CLIENT_URL` to the exact deployed frontend origin.
4. Set `VITE_API_URL` to the deployed backend API base URL, including `/api`.
5. Review the [production cookie and CORS consideration](#production-cookie-and-cors-consideration) and verify login/session persistence in a real browser.
6. Test the health endpoint, authentication, service operations, incident workflows, and webhook ingestion against the deployed environment.
7. Keep all secrets in hosting-provider environment settings; do not commit them to Git.

### Live links

Add these links after deployment:

- **Frontend:** `DEPLOYED_FRONTEND_URL`
- **Backend API:** `DEPLOYED_BACKEND_URL`
- **Health check:** `DEPLOYED_BACKEND_URL/api/health`

## Known limitations and next steps

PulseOps focuses on the core service, incident, and workspace-management workflows. The following capabilities are not part of the current implementation:

- **Webhook deduplication:** each accepted webhook request currently creates a new incident; fingerprint-based deduplication is not implemented.
- **Monitoring and detection:** external applications or monitoring tools must detect issues and send webhook events. PulseOps does not instrument or monitor customer applications itself.
- **Notifications:** email, chat, and push notifications are not implemented.
- **Escalation and on-call:** automated escalation policies, on-call schedules, and rotation management are not implemented.
- **Automatic assignment:** incident assignment is a manual workflow; automatic routing is not implemented.
- **Automated tests:** a backend automated test suite still needs to be added.
- **Production hardening:** production cookie behavior, CSRF protection, and deployment-specific security settings should be reviewed before exposing the app to real users.

These are potential areas for future development rather than features currently claimed by the project.

## AI-assisted development

The Code0 VS Code extension was installed during the assessment workflow. The task-level Code0 usage record should be completed with the actual prompts, outputs, independent checks, and outcomes from the sessions performed with the extension.

To keep this project documentation verifiable, do not mark an activity as completed until it has actually been run through Code0 and reviewed. Suggested review areas include:

1. Backend architecture and separation of concerns.
2. Webhook authentication, payload validation, and secret handling.
3. Incident activity logging and error handling.
4. Frontend API integration and authentication state handling.
5. Production configuration, CORS, and cookie behavior.

For each completed activity, record what Code0 suggested, what was independently checked, whether any code was changed, and the final result. ChatGPT assistance and Code0 usage should be documented separately.

## Author

**Vikash Mundakar**

- GitHub: [vikash1630](https://github.com/vikash1630)
- Portfolio: [vikashportfolio-psi.vercel.app](https://vikashportfolio-psi.vercel.app/)
- LinkedIn: [mundakar-vikash](https://www.linkedin.com/in/mundakar-vikash-0a8a6435b)

---

Built as a practical MERN-stack incident-management application.
