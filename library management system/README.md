# Library Pro — Web + Windows Desktop

One shared Node.js/Express + MongoDB application with two ways to use it:
1. Web: open the local/server URL in Chrome, Edge, or another browser.
2. Desktop: Electron opens the same app in a native Windows application window.

Both clients use the same API and MongoDB database. They do not create separate data stores.

## Requirements
- Node.js 18 or newer
- MongoDB Community Server running locally, OR a MongoDB Atlas database URI
- Windows 10/11 for the Windows installer

## First-time setup
1. Extract the ZIP and open this folder in VS Code.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Set `JWT_SECRET` to a random value at least 32 characters long.
5. Start MongoDB (or set your Atlas URI in `.env`).
6. Run `npm run seed` to create the admin and sample books.

Initial admin login:
- Email: `admin@librarypro.com`
- Password: `Admin@12345`

Change the initial password before using real records.

## Run the web application
```bash
npm start
```
Open http://localhost:5000

## Run the desktop application in development
```bash
npm run desktop
```
Electron launches the local Express server and opens Library Pro in a desktop window. Keep MongoDB running. The desktop and web app share the same database.

## Build a Windows installer (.exe)
On a Windows computer, in this project folder:
```bash
npm run desktop:win
```
The installer will be generated in the `release` folder. This build step downloads/builds Electron packaging dependencies and may take a few minutes.

## Configuration
- `PORT`: server port (default 5000)
- `MONGODB_URI`: MongoDB connection string (default local MongoDB)
- `JWT_SECRET`: long random signing secret (32+ characters)
- `COOKIE_SECURE`: `false` for localhost; set `true` behind HTTPS
- `LOAN_DAYS`: loan period (default 14)
- `FINE_PER_DAY`: overdue fine per day in Rs. (default 10)

## Included modules
- Role-based login: admin, librarian, member
- Dashboard statistics and recent circulation
- Book catalog: add, edit, search; admin-only deletion
- Member registration and activation/deactivation
- Issue and return workflow, due dates and overdue fine calculation
- Fine status and circulation reports

## Production notes
The Windows desktop build is a desktop client wrapping the local Node service; MongoDB must still be reachable (local MongoDB or Atlas). For an office-wide setup, run one secured backend and database on a server, then configure desktop and web clients to use that hosted service. Before public deployment, use HTTPS, a managed database, strong secrets, backups, audit logging and a security review.
