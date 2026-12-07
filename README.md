# ShelfLife – Food Expiry Management System

Full-stack application using React + Vite, Express, and JavaScript.

## Requirements
- Node.js 18+ and npm

## Run the backend
```bash
cd server
npm install
npm run dev
```
Backend: http://localhost:5000

## Run the frontend
Open a second terminal:
```bash
cd client
npm install
npm run dev
```
Frontend: http://localhost:5173

## Features
- Animated sign-in and registration screens
- Password hashing with bcryptjs
- JWT-based login sessions
- Each account sees only its own food inventory
- Light and dark mode, saved in browser localStorage
- Add, edit, delete and view food products
- Search by name and filter by category or expiry status
- Dashboard summary cards
- Automatic expiry status:
  - Safe: more than 7 days remaining
  - Expiring Soon: 0–7 days remaining
  - Expired: expiry date is before today
- Responsive layout

## Data storage
The Express backend stores users in `server/data/users.json` and products in `server/data/items.json`. Passwords are stored as bcrypt hashes, not plain text.

For local development, a fallback JWT secret is included. Before deployment, set a strong `JWT_SECRET` environment variable. For a production application, use a database, HTTPS, rate limiting, and a managed secret rather than JSON files and the development fallback.
