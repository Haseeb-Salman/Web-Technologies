# Library Pro — Library Management System

A responsive library-management web application built with Node.js, Express and MongoDB.

## Included
- Admin, librarian and member roles
- Secure password hashing (bcrypt) and HTTP-only JWT cookie sessions
- Dashboard with inventory, members, active loans and overdue counts
- Book catalog: create, edit, search and admin-only delete
- Member registration and activation/deactivation
- Book issue and return workflow with due dates and overdue fine calculation
- Reservations for unavailable books
- Circulation history, fine payment status and summary reports
- Responsive desktop and mobile interface

## Requirements
- Node.js 18+
- MongoDB Community Server running locally, or a MongoDB Atlas connection string
- VS Code (recommended)

## Windows setup
1. Extract the ZIP and open the `LibraryPro` folder in VS Code.
2. Open a terminal in that folder and run:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env`.
4. Make sure MongoDB is running. The default connection is:
   `mongodb://127.0.0.1:27017/librarypro`
5. In `.env`, set `JWT_SECRET` to a long random value (at least 32 characters).
6. Seed the initial administrator and sample books:
   ```bash
   npm run seed
   ```
7. Start the application:
   ```bash
   npm start
   ```
8. Open `http://localhost:5000` in your browser.

## Initial admin login
- Email: `admin@librarypro.com`
- Password: `Admin@12345`

Change the initial admin password after first login. For a public deployment, use a strong unique JWT secret, set `COOKIE_SECURE=true` behind HTTPS, use a managed MongoDB database, and add HTTPS/reverse-proxy configuration.

## Configuration
- `PORT`: server port (default 5000)
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: secret used to sign session tokens (32+ characters)
- `COOKIE_SECURE`: set `true` when serving over HTTPS
- `LOAN_DAYS`: default loan duration (default 14)
- `FINE_PER_DAY`: overdue fine per day (default Rs. 10)

## Notes
- This is a working starter system, not a substitute for a security review before handling real member data.
- The UI provides role-based navigation and the API independently enforces role permissions.
- A member account can be created by an admin/librarian from the Members page.
- Members can sign in and view their own loan history and place reservations for unavailable books.
- Fine amounts are calculated when a loan is returned. Fine payment is marked by staff.
