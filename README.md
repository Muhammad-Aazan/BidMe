# BidMe — Global Software Auction Marketplace (Full-Stack)

BidMe is a production-ready, secure, and scalable full-stack software auction marketplace where developers, founders, startups, and companies can list digital products (SaaS, AI agents, full-stack web applications, mobile apps, desktop software, browser extensions, automation scripts, and digital businesses) for live bidding, with server-verified payments and access-controlled private source code delivery.

The frontend is a complete pixel-level clone of the official BidMe Figma design system (`#0C0D12` canvas, Inter typography, 8px grid, responsive cards, and real-time live bidding rooms).

---

## Quick Start

### 1. Install All Dependencies (Backend + Frontend)
```bash
npm run install:all
```
*(Or install separately with `npm run install:backend` and `npm run install:frontend`)*

### 2. Environment Configuration
Copy the example environment file inside `backend/`:
```bash
cp backend/.env.example backend/.env
```

### 3. Run Automated Tests
```bash
npm test
```
*All 24 comprehensive unit and integration test suites execute in < 5 seconds with zero external database dependencies.*

### 4. Seed Default Marketplace Data
```bash
npm run seed
```
Seeds standard categories, test admin (`admin@bidme.com` / `AdminPassword123!`), verified sellers, buyers, and sample auctions with live bids across all 3 selling models.

### 5. Development Mode (Concurrent Backend + Frontend)
```bash
npm run dev
```
Starts both the Express API + Socket.IO server on `http://localhost:5000` and the Vite React frontend dev server on `http://localhost:5173` concurrently.

You can also run them individually:
```bash
npm run dev:backend   # Express REST API & Socket.IO (Port 5000)
npm run dev:frontend  # Vite React App with proxy (Port 5173)
```

### 6. Production Unified Build & Deployment
Build the React frontend into `frontend/dist`:
```bash
npm run build
```

Start the unified full-stack server (serving the API, Socket.IO live bidding engine, and React SPA on port 5000):
```bash
npm start
```
- **Web Application**: `http://localhost:5000`
- **Swagger / OpenAPI Documentation**: `http://localhost:5000/api-docs`
- **Health Check**: `http://localhost:5000/api/v1/health`
