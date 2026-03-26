# Military Asset Management System - Documentation

## Project Overview
A web application designed for military commanders and logistics personnel to track and manage the movement, assignment, and expenditure of critical assets across multiple bases securely.

## Tech Stack & Architecture
- **Frontend**: React.js with Material-UI (MUI) for a responsive and modern interface. Axios is used for API communication.
- **Backend**: Node.js and Express.js providing secure RESTful endpoints.
- **Database**: SQLite. Chosen for simplicity of setup and portability without requiring separate services, while fully supporting relational tracking of movements and assets.
- **Architecture**: Client-Server model. The frontend handles presentation and JWT-based authentication states. The backend handles API logic, RBAC middleware, and persistence to the SQLite database.

## Data Models / Schema
- **users**: id, username, password, role, base (assigned base location)
- **opening_balances**: id, base, equipment_type, quantity
- **purchases**: id, date, equipment_type, base, quantity, user_id, timestamp
- **transfers**: id, date, equipment_type, from_base, to_base, quantity, user_id, timestamp
- **assignments**: id, date, equipment_type, base, assigned_to, quantity, status ('Assigned' vs 'Expended'), user_id, timestamp

## RBAC Explanation
Role-Based Access Control is enforced on both frontend and backend via JWT authentication and authorized middleware wrappers:
- **Admin**: Full access. View all bases, perform all record insertions anywhere.
- **Base Commander**: Able to view data restricted to their base. Can record purchases, record transfers, and log assignments/expenditures for their base.
- **Logistics Officer**: Able to view and handle purchases and transfers, restricted to their base. Blocked from Assignments API routes and UI.

## API Logging
Every data insertion query across `/api/purchases`, `/api/transfers`, and `/api/assignments` inherently records the `user_id` of the actor performing the action and an auto-generated `timestamp` by the database.

## Setup Instructions
1. Navigate to the `backend/` folder. Run `npm install` and `node index.js`. Server starts on port 5000 and auto-seeds the SQLite schema with testing data.
2. Navigate to the `frontend/` folder. Run `npm install` and `npm start`.

## API Endpoints
- **POST /api/auth/login**: Login to request JSON Web Token
- **GET /api/dashboard**: Fetch grouped and calculated metrics (Purchases, Trans_In, Trans_Out, Closing)
- **GET / POST /api/purchases**: Read and record purchases
- **GET / POST /api/transfers**: Read and record asset transfers
- **GET / POST /api/assignments**: Read and record assignments/expenditures
- **GET /api/bases** & **/api/bases/equipment**: Used by frontend for filter criteria

## Login Credentials (seeded by default)
- Admin: `admin` / `admin123`
- Base Commander (Alpha Base): `commander_a` / `commander123`
- Base Commander (Bravo Base): `commander_b` / `commander123`
- Logistics Officer (Alpha Base): `logistics_a` / `logistics123`
