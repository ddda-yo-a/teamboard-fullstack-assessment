# TeamBoard

## Live Links

- Live application: https://teamboard-app-three.vercel.app/login
- Backend API: https://teamboard-api-wwg8.onrender.com/api
- Swagger documentation: https://teamboard-api-wwg8.onrender.com/api/docs
- Source code: https://github.com/calebcobodeh/teamboard-fullstack-assessment

TeamBoard is a lightweight project and task management platform built as a full-stack TypeScript interview assessment. It demonstrates registration, login, JWT authentication, protected backend endpoints, protected frontend routes, owner-scoped project/task CRUD, MongoDB persistence, Swagger documentation, Docker Compose for local MongoDB, a Postman collection, and focused automated tests.

## Key Features

- User signup, login, and current-user lookup with JWT access tokens.
- Backend ownership checks for every project and task operation.
- Project CRUD with optional search and task summary counts.
- Task CRUD with status, priority, due date, search, status filter, and priority filter.
- React protected/guest routing with `sessionStorage` token persistence.
- TanStack Query for API state, cache invalidation, loading, and error states.
- DTO validation on the API and Zod validation on the frontend.
- Swagger/OpenAPI at `/api/docs`.
- Docker Compose for local MongoDB only.

## Screenshots

Screenshots are intentionally placeholders until the app is run and captured locally.

- Dashboard: add screenshot after local review.
- Project details: add screenshot after local review.
- Auth pages: add screenshot after local review.

## Technology Stack

Backend:

- NestJS 11
- TypeScript strict mode
- MongoDB, Mongoose, `@nestjs/mongoose`
- `@nestjs/config`, `@nestjs/jwt`, Passport JWT
- bcrypt, class-validator, class-transformer
- Helmet, Nest Throttler
- Swagger/OpenAPI
- Jest

Frontend:

- React 19
- Vite 8
- TypeScript strict mode
- React Router 7
- TanStack Query 5
- Axios
- React Hook Form, Zod, `@hookform/resolvers`
- Vitest and React Testing Library
- Organized plain CSS with CSS variables

## Architecture Overview

TeamBoard is a modular monolith. The backend is split into focused Nest modules: `AuthModule`, `UsersModule`, `ProjectsModule`, `TasksModule`, and `HealthModule`. The frontend mirrors feature boundaries with API clients, auth state, project/task feature hooks, route guards, reusable UI primitives, and pages.

```mermaid
flowchart LR
  Browser[React frontend] -->|Axios Bearer token| API[NestJS API /api]
  API --> Auth[AuthModule]
  API --> Projects[ProjectsModule]
  API --> Tasks[TasksModule]
  API --> Users[UsersModule]
  Auth --> Users
  Projects --> Mongo[(MongoDB)]
  Tasks --> Projects
  Tasks --> Mongo
  Users --> Mongo
```

## Why Modular Monolith

A modular monolith keeps the assessment understandable while still showing service boundaries. Projects and tasks are separate modules with clear controller/service/schema ownership, but they run in one deployable API to avoid premature RabbitMQ/Kafka/Redis/service orchestration.

## Future Microservice Extraction Path

If TeamBoard grew, the module boundaries provide extraction candidates:

- `AuthModule` and `UsersModule` could become an identity service.
- `ProjectsModule` could own project metadata and membership.
- `TasksModule` could become a work-item service.
- Shared contracts would need explicit API/event schemas before extraction.

That should happen only after operational needs justify the complexity.

## Repository Structure

```text
.
├── backend
│   ├── src
│   │   ├── auth
│   │   ├── common
│   │   ├── health
│   │   ├── projects
│   │   ├── tasks
│   │   └── users
│   └── test
├── docs
│   └── TeamBoard.postman_collection.json
├── frontend
│   └── src
│       ├── api
│       ├── components
│       ├── features
│       ├── pages
│       ├── routes
│       ├── schemas
│       └── styles
├── docker-compose.yml
├── package.json
└── package-lock.json
```

## Prerequisites

- Node.js 22 or newer.
- npm 10 or newer.
- Docker Desktop or another Docker Compose-compatible runtime for local MongoDB.
- Optional: MongoDB Atlas account for hosted MongoDB.

Verified in this workspace with Node `v24.14.1`, npm `11.11.0`, and Git `2.50.1`.

## Local Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create backend environment file:

   ```bash
   cp backend/.env.example backend/.env
   ```

3. Fill in a long local `JWT_SECRET`.

4. Create frontend environment file:

   ```bash
   cp frontend/.env.example frontend/.env
   ```

5. Start MongoDB:

   ```bash
   docker compose up -d mongodb
   ```

6. Start both apps:

   ```bash
   npm run dev
   ```

## Environment Variables

Backend (`backend/.env`):

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/teamboard
JWT_SECRET=replace-with-a-long-random-development-secret
JWT_EXPIRES_IN=1d
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

Frontend (`frontend/.env`):

```env
VITE_API_URL=http://localhost:3000/api
```

Never commit real `.env` files. The repository includes only examples.

## Running With Local MongoDB

```bash
docker compose up -d mongodb
npm run dev:backend
npm run dev:frontend
```

Local URLs:

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:3000/api`
- Health: `http://localhost:3000/api/health`
- Swagger: `http://localhost:3000/api/docs`

## Running With MongoDB Atlas

Set `MONGODB_URI` in `backend/.env` to your Atlas connection string. Keep credentials out of Git, allowlist your current IP in Atlas, then run:

```bash
npm run dev:backend
```

## Development Commands

```bash
npm run dev
npm run dev:backend
npm run dev:frontend
npm run format
```

## Test Commands

```bash
npm run test
npm run test:backend
npm run test:frontend
```

Backend tests cover duplicate registration, invalid password login, owner-scoped project lookup, task access through another user’s project, and a controller-level signup/login/current-user flow. The local sandbox used for this implementation blocks opening test sockets, so the automated backend flow avoids socket-based Supertest requests even though Supertest is installed.

Frontend tests cover protected route redirect, login validation, project empty state, and a mocked API-driven project creation interaction.

## Build Commands

```bash
npm run build
npm run build -w backend
npm run build -w frontend
```

## API Endpoint Table

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | `/api/health` | No | Health check |
| POST | `/api/auth/signup` | No | Register user |
| POST | `/api/auth/login` | No | Login user |
| GET | `/api/auth/me` | Yes | Current user |
| GET | `/api/projects?search=website` | Yes | List owned projects |
| POST | `/api/projects` | Yes | Create project |
| GET | `/api/projects/:projectId` | Yes | Get owned project |
| PATCH | `/api/projects/:projectId` | Yes | Update owned project |
| DELETE | `/api/projects/:projectId` | Yes | Delete owned project and tasks |
| GET | `/api/projects/:projectId/tasks` | Yes | List tasks for owned project |
| POST | `/api/projects/:projectId/tasks` | Yes | Create task in owned project |
| GET | `/api/tasks/:taskId` | Yes | Get task through owned project |
| PATCH | `/api/tasks/:taskId` | Yes | Update task through owned project |
| DELETE | `/api/tasks/:taskId` | Yes | Delete task through owned project |

## Swagger

Run the backend in a non-test environment and open:

```text
http://localhost:3000/api/docs
```

Swagger is configured with bearer authentication and controller tags.

## Postman

Import:

```text
docs/TeamBoard.postman_collection.json
```

Collection variables:

- `baseUrl`
- `accessToken`
- `projectId`
- `taskId`

The signup and login requests save `accessToken` when the response includes one. Project and task creation requests save `projectId` and `taskId`.

## Security Decisions

- Passwords are hashed with bcrypt and never returned by API responses.
- JWT payloads include `sub`, email, and `tokenUse`.
- Access tokens are sent with `Authorization: Bearer <token>`.
- The frontend stores the token in `sessionStorage`, which avoids persistence after the browser session but is still readable by JavaScript if XSS occurs.
- Backend ownership checks scope every project query to the authenticated user.
- Tasks do not duplicate owner; authorization is resolved through the associated project.
- Helmet is enabled for common security headers.
- Auth endpoints use basic throttling.
- CORS uses `FRONTEND_URL` as an allowlist.

## Design Decisions And Trade-Offs

- Modular monolith instead of premature microservices: simpler local development and still clear module boundaries.
- JWT access token without refresh tokens: keeps the assessment focused on core auth and CRUD.
- `sessionStorage` token persistence: convenient for the assessment, but an HTTP-only cookie flow would be stronger for production.
- Project ownership checked on the backend: frontend route protection is not trusted as authorization.
- Project-task cascade deletion: implemented as a straightforward two-operation service-layer cascade because local standalone MongoDB does not provide the same transaction ergonomics as a replica set.
- No drag-and-drop: reliable CRUD, keyboard accessibility, and tests were prioritized.
- MongoDB references rather than deeply embedded tasks: projects and tasks can evolve independently and tasks can be queried/filterable by project/status.
- Basic rate limiting rather than a distributed limiter: appropriate for a single-process assessment API.

## Deployment Guide

Render backend:

1. Create a new Web Service from the repository.
2. Set root directory to `backend`.
3. Build command: `npm install && npm run build`.
4. Start command: `npm run start`.
5. Set backend environment variables in Render.
6. Use MongoDB Atlas for `MONGODB_URI`.

Vercel frontend:

1. Create a new Vercel project from the repository.
2. Set root directory to `frontend`.
3. Build command: `npm run build`.
4. Output directory: `dist`.
5. Set `VITE_API_URL` to the deployed backend `/api` URL.
6. Set backend `FRONTEND_URL` to the deployed Vercel origin.

No live deployment URL is claimed in this repository.

## Known Limitations

- No refresh tokens.
- No team membership or project sharing.
- No file uploads.
- No drag-and-drop board.
- No transactional project/task deletion for standalone local MongoDB.
- The automated backend flow avoids socket-based Supertest requests because this implementation environment blocks local listeners.

## Future Improvements

- Refresh token rotation with HTTP-only cookies.
- Project collaborators and roles.
- Audit log for destructive actions.
- Pagination for large project and task collections.
- Optimistic UI updates for common task changes.
- More end-to-end tests in an environment that allows local test listeners.
- CI workflow for lint, test, and build.

## Interview Walkthrough Outline

1. Start with the modular monolith architecture and why it was selected.
2. Explain auth flow, JWT payload, bcrypt hashing, and `sessionStorage` trade-off.
3. Walk through backend ownership checks in `ProjectsService` and `TasksService`.
4. Show DTO validation and global validation pipe.
5. Demonstrate dashboard/project/task CRUD from the frontend.
6. Show TanStack Query keys and targeted invalidation.
7. Open Swagger and the Postman collection.
8. Run lint, test, and build commands.
9. Discuss known limitations and production hardening steps.
