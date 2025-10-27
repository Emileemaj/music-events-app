# Music Events (Server + React client)

This workspace contains a Node/Express backend and a React frontend to insert and retrieve music events, plus a SQL Server script to create the database and stored procedures.

Contents
- act.js - Express server (API + static)
- myrepository.js - Repository using `mssql` to call stored procedures
- musicevents.sql - SQL Server script to create DB/table/stored procs
- public/ - static assets served by the server
- client/ - React client app (insert/retrieve events)

Setup
1. SQL Server
- Run `musicevents.sql` on your SQL Server instance (SSMS or sqlcmd). This will create the database and procedures.

2. Server
- Copy `.env.example` to `.env` and update DB connection values.
- From the project root run:

  npm install
  npm start

The server listens on PORT (default 3001).

API
- GET /api/events -> returns events
- POST /api/events -> expects JSON { title, date, location, description }

3. Client
- cd client
- npm install
- npm start

The React dev server will start (default 3000) with a proxy to the backend (or use CORS). The client can insert and list events.

Notes
- The server uses the `mssql` package and expects SQL Server reachable from the machine.
- Adjust .env values for authentication and encryption as needed.
