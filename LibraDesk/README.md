# LibraDesk Library Manager (Desktop)

Offline-first desktop library management system built with Electron, HTML/CSS/JavaScript, Node.js IPC, and SQLite (SQL.js).

## Features
- Dashboard statistics, recent transactions, and category snapshot
- Books catalog CRUD with stock validation and search
- Member directory CRUD with unique member IDs
- Book issuing and returns, due dates, and overdue fine calculation
- Active circulation and transaction history views
- CSV exports for books, members, and transactions
- Database backup and restore dialogs
- Configurable library name, librarian, loan period, fine/day, and currency label
- SQLite database stored under Electron's user-data folder

## Prerequisites
- Node.js LTS (includes npm)

## Run in development
```bash
npm install
npm start
```

## Build a Windows installer
```bash
npm install
npm run build:win
```
The installer will be written into `release/`. This is a Windows-target build and should be run on Windows for best results.


## Data location
The SQLite database is created as `library.sqlite` in Electron's user-data directory. Use the in-app backup option before restoring or replacing your data.


## Database choice
This version uses SQLite through SQL.js (WebAssembly), so no external SQL Server/MySQL service is required. The DB is written to disk after each data operation. You can inspect it with DB Browser for SQLite.

