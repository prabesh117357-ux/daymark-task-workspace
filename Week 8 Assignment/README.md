# Daymark — private task workspace

Daymark combines the Week 7 Express and MongoDB task API with the Week 8 React authentication work in one full-stack project. Each account can create, edit, complete, and delete its own tasks.

## Run locally

Requirements: Node.js 20.19+ (or 22.12+) and MongoDB Community Server or an Atlas cluster.

1. Start MongoDB locally, or create a database and connection string in MongoDB Atlas.
2. In `backend/`, copy `.env.example` to `.env`. Set `MONGO_URI` to the database you control and replace `JWT_SECRET` with a private random value of at least 32 characters. Do not commit `.env`.
3. In `backend/`, run `npm install` and `npm run dev`.
4. In `frontend/`, run `npm install` and `npm run dev`.
5. Open the Vite address, normally `http://localhost:5173`, and create an account.

The Vite development server forwards `/api` requests to port 3000. For a separately hosted frontend, set `VITE_API_URL` to the API origin and `FRONTEND_ORIGIN` in the backend to the exact frontend origin. The frontend origin must use HTTPS in production.

## Database initialization

Mongoose creates the `users` and `tasks` collections when the first account or task is written. The app does not need a seed script. Every task stores its owner's user ID; reads and changes always filter by that ID. `Task` fields are `title` (required, 100 characters maximum), `description`, `dueDate`, and `isCompleted`. Timestamps are added automatically.

## API

Authentication endpoints are public. All task endpoints require `Authorization: Bearer <token>`.

| Method | Path | Behavior |
| --- | --- | --- |
| POST | `/api/auth/register` | Create account; password is hashed with bcrypt |
| POST | `/api/auth/login` | Return signed one-hour JWT and public user profile |
| GET | `/api/tasks` | List signed-in user's tasks; optional `?completed=true|false` |
| POST | `/api/tasks` | Create a task for the signed-in user |
| GET | `/api/tasks/:id` | Read an owned task |
| PUT/PATCH | `/api/tasks/:id` | Validate and update an owned task |
| DELETE | `/api/tasks/:id` | Delete an owned task after database success |

## Project structure

```text
frontend/   React, Vite, authentication, protected dashboard
backend/    Express routes, JWT middleware, Mongoose models and controllers
docs/       Daymark Postman collection
documentation/    Report screenshot instructions and screenshot files
Daymark-Project-Report.docx   15-page report source
Daymark-Project-Report.pdf    Exported report
```

The report's page 14 lists the two required screenshot filenames and where to insert each image. Save them under `documentation/screenshots/` and replace the shaded image slots in the Word file before exporting the final PDF.

## Security and setup notes

JWTs are kept in browser memory, so signing out or closing the tab clears the session. Use HTTPS in deployment and rotate the sample secret before launch. Registration and task fields are validated on the server. The public class assignment repository must never include real `.env` values, database connection strings, or signing keys.
