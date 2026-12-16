# Credit Samadhaan — Simple EMI Calculator (MERN Stack)

A full-stack JavaScript (MERN) EMI calculator matching the [Credit Samadhaan](https://creditsamadhaan.com/guides/how-to-improve-cibil-score/) visual design and CIBIL guidance.

## Setup & Run

### 1. Server (Express + MongoDB + Nodemon)
```bash
cd server
npm install
npm run dev
```
Runs the Express API on `http://localhost:5000` using `nodemon`.
- (Optional) Copy `server/.env.example` to `server/.env` and set `MONGODB_URI`. If MongoDB is not running locally, the server automatically falls back to in-memory storage.

### 2. Client (React + Vite)
In a second terminal:
```bash
cd client
npm install
npm run dev
```
Runs the React app on `http://localhost:5173` (proxies `/api` requests to `http://localhost:5000`).

### Production Build
```bash
cd client
npm run build
cd ../server
npm start
```
