# PulseOps

**A MERN-based Incident Management Platform for Engineering Teams**

PulseOps is a multi-tenant incident management platform that helps engineering teams manage services, track incidents, assign team members, and maintain an activity history. It also supports webhook-based incident creation, allowing external applications and monitoring systems to report incidents.

## Features

### Authentication & Workspace Management

- User registration and login.
- JWT authentication using HTTP-only cookies.
- Password hashing with bcrypt.
- Automatic workspace creation during registration.
- Workspace-level data isolation.
- Role-based access control for administrators and engineers.

### Service Management

- Create, view, update and deactivate services.
- Configure service environments: production, staging and development.
- Generate unique webhook secrets for individual services.
- Store webhook secrets as SHA-256 hashes.

### Incident Management

- Create and view incidents.
- Update incident details, severity and status.
- Assign incidents to workspace members.
- Filter incidents by status, severity and service.
- View incident activity timelines.

### Webhook Integration

- Receive incidents from external applications.
- Authenticate incoming requests using service-specific webhook secrets.
- Validate incoming payloads.
- Automatically create incidents and record activity.

### Dashboard

- Overview of registered services.
- Total, open and resolved incident counts.
- Severity breakdown.
- Recent incidents.

### Team Management

- View workspace members.
- Add team members.
- Change member roles.
- Deactivate members.
- Restrict administrative operations to authorized users.

## Tech Stack

| Layer          | Technologies                     |
| -------------- | -------------------------------- |
| Frontend       | React 19, Vite                   |
| Styling        | Tailwind CSS 4                   |
| Routing        | React Router                     |
| Icons          | Lucide React                     |
| Backend        | Node.js, Express 5               |
| Database       | MongoDB, Mongoose                |
| Authentication | JWT, bcrypt                      |
| Validation     | Zod                              |
| Security       | Helmet, CORS, express-rate-limit |

## Architecture

PulseOps follows a client-server architecture.

```text
React Frontend
      |
      | HTTP Requests
      v
Express REST API
      |
      | Authentication / Validation
      v
Controllers and Business Logic
      |
      v
Mongoose Models
      |
      v
MongoDB Database
```

External applications can also send incident events through the service-specific webhook endpoint.

```text
External Application
        |
        | Incident Event
        v
PulseOps Webhook API
        |
        | Secret Verification
        | Payload Validation
        v
Incident Creation
        |
        v
MongoDB + Activity Timeline
        |
        v
PulseOps Dashboard
```

Each registered workspace has its own data scope. Workspace-scoped queries prevent users from accessing another workspace's records.

## Project Structure

```text
PulseOps/
├── BackEnd/
│   ├── scripts/
│   │   └── seed.js
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── utils/
│       ├── app.js
│       └── server.js
│
├── FrontEnd/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   └── App.jsx
│   └── package.json
│
└── README.md
```

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB local installation or MongoDB Atlas account
- Git

### 1. Clone the repository

```bash
git clone https://github.com/vikash1630/PulseOps.git
cd PulseOps
```

### 2. Backend setup

```bash
cd BackEnd
npm install
```

Create a `.env` file inside the `BackEnd` directory:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/pulseops
JWT_SECRET=your_secure_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Replace the MongoDB URI and JWT secret with your own values.

Start the backend:

```bash
npm run dev
```

The backend runs on `http://localhost:5000`.

### 3. Frontend setup

Open another terminal:

```bash
cd FrontEnd
npm install
```

Configure the frontend API base URL using the environment variable expected by the frontend API service.

Start the frontend:

```bash
npm run dev
```

The frontend runs on the Vite development server, usually `http://localhost:5173`.

## API Overview

Base URL: `/api`

| Method | Endpoint                         | Description                            |
| ------ | -------------------------------- | -------------------------------------- |
| POST   | `/auth/register`               | Register a user and create a workspace |
| POST   | `/auth/login`                  | Authenticate a user                    |
| POST   | `/auth/logout`                 | Log out                                |
| GET    | `/auth/me`                     | Get current user                       |
| GET    | `/services`                    | List services                          |
| POST   | `/services`                    | Create a service                       |
| GET    | `/services/:id`                | Get service details                    |
| PATCH  | `/services/:id`                | Update a service                       |
| DELETE | `/services/:id`                | Deactivate a service                   |
| POST   | `/services/:id/webhook-secret` | Generate a webhook secret              |
| GET    | `/incidents`                   | List and filter incidents              |
| POST   | `/incidents`                   | Create an incident                     |
| GET    | `/incidents/:id`               | Get incident details                   |
| PATCH  | `/incidents/:id`               | Update an incident                     |
| PATCH  | `/incidents/:id/assign`        | Assign an incident                     |
| GET    | `/incidents/:id/activities`    | Get incident activity history          |
| GET    | `/dashboard/metrics`           | Get dashboard metrics                  |
| GET    | `/workspace/members`           | List workspace members                 |
| POST   | `/workspace/members`           | Add a team member                      |
| PATCH  | `/workspace/members/:id/role`  | Update member role                     |
| DELETE | `/workspace/members/:id`       | Deactivate member                      |

### Webhook API

External applications can report incidents through:

```http
POST /api/webhooks/:serviceId
```

Required header:

```http
x-webhook-secret: YOUR_SERVICE_WEBHOOK_SECRET
```

Example payload:

```json
{
  "title": "Payment API error rate is elevated",
  "description": "HTTP 5xx rate exceeded the configured threshold",
  "severity": "high"
}
```

The webhook secret is generated for each service. The raw secret is returned during generation and should be stored securely by the integrating application.

## Security & Validation

- Passwords are hashed before storage.
- Authentication uses HTTP-only cookies.
- Protected routes enforce authentication and authorization.
- Workspace-scoped queries isolate tenant data.
- Zod validates incoming request bodies.
- Helmet adds security-related HTTP headers.
- CORS is configured with credentials.
- Express rate limiting helps control excessive API requests.
- Webhook credentials are hashed before database storage.
- Webhook secret comparison uses timing-safe comparison.
- Request body size is limited.

## Testing

Major workflows were manually tested using Postman and the application UI.

Verified workflows include:

- User registration, login and session handling.
- Workspace isolation between separate accounts.
- Service creation, editing and deactivation.
- Webhook secret generation.
- Valid and invalid webhook authentication.
- Webhook payload validation.
- Incident creation, updating and assignment.
- Incident activity timelines.
- Dashboard metrics.
- Team member management.
- Frontend production build and responsive UI checks.

Automated backend test coverage has not yet been added.

## Current Limitations

- Incoming webhook events currently create new incidents; fingerprint-based deduplication is not implemented.
- Incident detection depends on external applications or monitoring systems sending webhook events.
- Incident assignment is manual.
- Automated notifications, escalation policies and on-call scheduling are not implemented.
- Automated backend test coverage remains future work.

## AI-Assisted Development — Code0

The Code0 VS Code extension was installed as part of the development workflow.

**Development activity documentation:** Add 3–5 actual Code0 activities here, including:

1. The task or prompt given to Code0.
2. Its suggestions and output.
3. What was independently verified.
4. Whether any suggested changes were implemented.
5. The final outcome.

Only verified Code0 activities should be included in the final submission.

## Deployment

Deployment links will be added after hosting:

- Frontend: To be added
- Backend API: To be added
- Repository: https://github.com/vikash1630/PulseOps

## Author

**Vikash Mundakar**

- GitHub: https://github.com/vikash1630
- Portfolio: https://vikashportfolio-psi.vercel.app/
- LinkedIn: https://www.linkedin.com/in/mundakar-vikash-0a8a6435b

---

Built as a practical MERN-stack software development assessment project.
