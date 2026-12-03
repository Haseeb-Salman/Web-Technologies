# StudyFlow — Student Study Time Table Management System

A responsive MERN application for managing subjects, study sessions, weekly timetables and study progress. The interface supports **English and Urdu**; switching language updates the whole interface, and Urdu uses right-to-left layout.

## Features
- Register, login and logout with JWT authentication
- Personal dashboard with today's sessions, study time and progress
- Create, edit and delete subjects
- Create, edit and delete study sessions
- Weekly timetable view
- Mark sessions as completed
- Search/filter sessions by subject and date
- English ↔ Urdu language switch (with RTL for Urdu)
- Responsive desktop, tablet and mobile layout
- MongoDB persistence; each user's data is private

## Requirements
- Node.js 18 or newer
- npm
- MongoDB Community Server running locally, or a MongoDB Atlas connection string

## Project structure

```text
StudyFlow-MERN/
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── components/      # Navigation, reusable UI
│   │   ├── context/         # Authentication and language state
│   │   ├── pages/           # Login, register, dashboard, subjects, timetable
│   │   ├── services/        # Axios API client
│   │   ├── App.jsx          # Routes and protected pages
│   │   ├── main.jsx         # React entry point
│   │   └── styles.css       # Global responsive styling
│   └── .env.example         # Frontend API URL
└── server/
    ├── config/db.js         # MongoDB connection
    ├── middleware/auth.js   # JWT verification
    ├── models/              # User, Subject, StudySession schemas
    ├── routes/              # Authentication, subjects, sessions APIs
    ├── .env.example         # Server environment variables
    └── server.js            # Express application entry point
```

## 1. Configure MongoDB

### Local MongoDB
Install MongoDB Community Server and make sure the MongoDB service is running. The default connection used below is:

`mongodb://127.0.0.1:27017/studyflow`

### MongoDB Atlas
Create a free cluster, create a database user, allow your IP address in Network Access, and copy the connection string. Put it in `server/.env` as `MONGO_URI`. Replace `<password>` with your database user's password.

## 2. Configure and run the backend

Open a terminal in the project root:

```bash
cd server
npm install
```

Copy `server/.env.example` to `server/.env` and edit it:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/studyflow
JWT_SECRET=replace_this_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

The API runs at `http://localhost:5000`. You should see a MongoDB connected message in the terminal.

For production mode use `npm start`.

## 3. Configure and run the frontend

Open a **second terminal** in the project root:

```bash
cd client
npm install
```

Copy `client/.env.example` to `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start React:

```bash
npm run dev
```

Open the URL Vite prints, usually `http://localhost:5173`.

## 4. First use
1. Open the website and choose **Create account**.
2. Register with your name, email and password.
3. Add your subjects from the Subjects page.
4. Add study sessions from the Timetable page.
5. Mark sessions completed as you finish them.
6. Use the EN / اردو button in the navigation bar to switch languages.

## API overview

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Current logged-in user |
| GET/POST | `/api/subjects` | List/create subjects |
| PUT/DELETE | `/api/subjects/:id` | Update/delete subject |
| GET/POST | `/api/sessions` | List/create study sessions |
| PUT/DELETE | `/api/sessions/:id` | Update/delete session |
| PATCH | `/api/sessions/:id/complete` | Toggle completion |

All subject and session endpoints require `Authorization: Bearer <token>`.

## Which file contains what?

### Backend
- `server/server.js`: creates the Express app, enables JSON/CORS and mounts API routes.
- `server/config/db.js`: connects Mongoose to MongoDB.
- `server/models/User.js`: stores user name, email and hashed password.
- `server/models/Subject.js`: stores a user's subject name, color and weekly target.
- `server/models/StudySession.js`: stores subject, title, date, start/end time, notes and completion status.
- `server/middleware/auth.js`: checks JWT tokens and attaches the logged-in user to the request.
- `server/routes/auth.js`: registration, login and current-user endpoints.
- `server/routes/subjects.js`: subject CRUD operations, restricted to the owner.
- `server/routes/sessions.js`: study session CRUD and completion actions, restricted to the owner.
- `server/.env`: private backend configuration; create it from `.env.example`. Never upload it publicly.

### Frontend
- `client/src/main.jsx`: mounts React and the global providers.
- `client/src/App.jsx`: app routes and protected route handling.
- `client/src/context/AuthContext.jsx`: login state and token handling.
- `client/src/context/LanguageContext.jsx`: English/Urdu translations and RTL direction.
- `client/src/services/api.js`: Axios configuration and API calls.
- `client/src/components/Navbar.jsx`: navigation, logout and language toggle.
- `client/src/pages/Login.jsx`: login form.
- `client/src/pages/Register.jsx`: registration form.
- `client/src/pages/Dashboard.jsx`: study overview and today's plan.
- `client/src/pages/Subjects.jsx`: manage subjects.
- `client/src/pages/Timetable.jsx`: create and manage weekly study sessions.
- `client/src/styles.css`: colors, layout, responsive breakpoints and RTL-aware styling.
- `client/.env`: frontend API URL; create it from `.env.example`.

## Troubleshooting
- **MongoDB connection refused:** start the MongoDB service, check `MONGO_URI`, and ensure port 27017 is available.
- **Frontend cannot reach API:** ensure the backend is running on port 5000 and `VITE_API_URL` is correct.
- **CORS error:** keep `CLIENT_URL=http://localhost:5173` aligned with the frontend URL.
- **Login token errors:** sign in again; use a long, stable `JWT_SECRET`.
- **PowerShell blocks npm.ps1:** use `npm.cmd install` and `npm.cmd run dev`.

## Security notes
Passwords are hashed with bcrypt. API routes enforce ownership checks. JWT secrets belong only in `server/.env`. This is a learning/development starter; before public production deployment, add HTTPS, rate limiting, email verification, password reset and secure refresh-token/session handling.
