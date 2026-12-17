# ApplyFlow — MERN Job Application Tracker

ApplyFlow is a full-stack job and internship application tracker. It helps candidates organize opportunities, update application stages, search their pipeline and monitor progress from a single dashboard.

## Features

- Create, read, update and delete job applications.
- Track Applied, Interview, Assessment, Selected and Rejected stages.
- Search by company, role or location; filter by status.
- Dashboard metrics with status-wise counts.
- Store location, application date, job posting URL and notes.
- Responsive React interface.
- Express REST API, Mongoose schema validation, request validation and centralized error handling.

## Technology

- MongoDB and Mongoose
- Express.js and Node.js (ES modules)
- React 18 and Vite
- Lucide React icons
- Node.js built-in test runner

## Architecture

```text
applyflow-mern/
├── client/
│   └── src/
│       ├── App.jsx             # Dashboard, forms, filters and CRUD UI
│       ├── main.jsx
│       └── styles.css
├── server/
│   ├── src/
│   │   ├── config/db.js        # MongoDB connection
│   │   ├── models/Application.js
│   │   ├── routes/applications.js
│   │   ├── app.js              # Middleware and API routes
│   │   └── server.js
│   └── test/validation.test.js
└── README.md
```

React calls the Express REST API. Express validates requests and uses Mongoose to read and write application documents in MongoDB.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | API health check |
| GET | `/api/applications` | List applications; supports `search` and `status` query parameters |
| GET | `/api/applications/stats` | Aggregated status counts |
| POST | `/api/applications` | Create an application |
| PUT | `/api/applications/:id` | Update an application |
| DELETE | `/api/applications/:id` | Delete an application |

Example create body:

```json
{
  "company": "Acme",
  "role": "Software Engineer Intern",
  "location": "Bengaluru",
  "status": "Applied",
  "appliedDate": "2026-12-17",
  "jobUrl": "https://example.com/jobs/123",
  "notes": "Applied through the careers page"
}
```

## Prerequisites

- Node.js 20 or later and npm
- MongoDB local service or a MongoDB Atlas connection string
- Git

## Installation and run

1. Clone the repository and enter the project folder:

   ```bash
   git clone https://github.com/<your-username>/applyflow-mern.git
   cd applyflow-mern
   ```

2. Install root tooling and both application packages:

   ```bash
   npm install
   npm run install:all
   ```

3. Configure the backend:

   ```bash
   cp server/.env.example server/.env
   ```

   Set `MONGODB_URI` in `server/.env`. For local MongoDB, the example URI is already suitable if MongoDB is running on the default port.

4. Start MongoDB, then run the frontend and backend:

   ```bash
   npm run dev
   ```

5. Open `http://localhost:5173`. The API runs on `http://localhost:5000`.

## Tests and production build

```bash
npm test
npm run build
```

The included Node test suite checks valid payloads, missing required fields, invalid status/URL values and partial-update validation. These are focused validation tests; they do not replace end-to-end tests against a running MongoDB instance.

## Screenshots / demo

After starting the app, capture:
1. Dashboard with application metrics and populated table.
2. Add/Edit Application modal.
3. Search and status filter in action.

Add your screenshots under `docs/screenshots/` and embed them here, for example:

```md
![ApplyFlow dashboard](docs/screenshots/dashboard.png)
```

A short screen recording can be uploaded to GitHub or an unlisted video host and linked here: **Demo:** _add your recording URL_.

## Code0 AI development experience

The assignment requires use of the [Code0 VS Code extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0). Use it during your local development, then replace the activity prompts below with what you actually asked Code0, what it suggested, what you checked yourself, and the outcome. Do not claim an activity you did not perform.

Suggested activity log (complete after using Code0):

| Activity | Example Code0 assistance | What I independently verified | Final outcome |
|---|---|---|---|
| 1. Understand project structure | Ask Code0 to explain the client/server flow and suggest a maintainable folder structure. | Confirm imports, route mounting and data flow in the actual source. | Record the structure you retained or changed. |
| 2. React component development | Ask Code0 to review the application form and dashboard state handling. | Manually test create/edit flows, required fields and responsive layout. | Record fixes and final UI behavior. |
| 3. REST API and MongoDB | Ask Code0 to review CRUD routes and Mongoose schema validation. | Run requests for valid, invalid, missing and unknown IDs against your database. | Record the API/database behavior confirmed. |
| 4. Debugging and refactoring | Ask Code0 to identify edge cases in search, filters and error handling. | Reproduce each issue, inspect the fix and rerun tests/build. | Record bugs fixed and test results. |
| 5. Testing | Ask Code0 to propose test cases for validation and CRUD workflows. | Execute tests and verify actual response codes and persisted records. | Record the tests that passed and any remaining gaps. |

**AI usage note:** Code0 suggestions should be reviewed rather than accepted blindly. Keep a short record of prompts, suggested changes and your own verification so you can explain the implementation during evaluation.

## Validation and error handling

- Required company and role fields are checked by the API.
- Status values are restricted to the supported stages.
- Job URLs must use HTTP or HTTPS.
- Mongoose enforces schema constraints.
- Invalid IDs, missing records, validation failures, unknown routes and unexpected server errors receive appropriate HTTP responses.
- The frontend displays API errors and asks for confirmation before deletion.

## Known limitations

- No authentication or multi-user access control; this is a single-workspace demo.
- No pagination yet; all matching applications are returned.
- No automated browser-based end-to-end suite.
- The included tests focus on validation logic and do not test a live MongoDB instance.
- Notifications, reminders, resume uploads and deployment are not included.

## Security and deployment notes

Do not commit `.env` files or database credentials. Before public deployment, configure production CORS, add authentication/authorization, rate limiting and request logging, and use managed MongoDB with restricted credentials.

## License

MIT
