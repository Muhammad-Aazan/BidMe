# BidMe — Backend Architecture & API Documentation

BidMe is a production-grade, secure, and scalable backend system for a global software auction marketplace. The platform connects software developers, founders, startups, and companies who want to auction digital products (SaaS, AI agents, full-stack web apps, mobile apps, desktop suites, browser extensions, and software businesses) with global buyers through live bidding, server-verified payments, and access-controlled private delivery of source code and assets.

---

## 1. Technology Stack & Architecture

- **Runtime & Framework**: Node.js (v18+) with Express.js (ES Modules: `"type": "module"`).
- **Database**: MongoDB with Mongoose ODM (fully indexed schemas, compound indexes, text indexes).
- **Real-Time Bidding & Messaging**: Socket.IO with JWT handshake authentication and room-based broadcasting.
- **Authentication**: JWT access tokens (15m expiry) and refresh tokens (7d expiry, stored in user model with token rotation) with secure HTTP-only cookies and bcryptjs password hashing.
- **Security**: Helmet, CORS with whitelist and credentials, express-rate-limit (general, auth, and live bidding), NoSQL injection sanitization, centralized error handling, and sensitive operation audit logging.
- **File Management**: Cloudinary for public media (avatars, thumbnails, screenshots, demo videos) and secure access-controlled local disk storage with signed, expiring download tokens for private source code archives.
- **Email System**: Nodemailer with reusable responsive HTML email templates (OTP verification, outbid alerts, auction won, payment confirmed, and delivery instructions).
- **Payments**: Modular provider architecture supporting both mock payment simulation (for deterministic testing & development) and Stripe Checkout & signed webhooks.
- **Validation**: Zod schema validation middleware.
- **Logging**: Winston logger (file + console transports) with Morgan HTTP stream.
- **API Documentation**: OpenAPI / Swagger UI mounted at `/api-docs`.
- **Testing**: Vitest with Supertest.

---

## 2. Directory Structure

```
backend/
├── config/
│   ├── env.js                # Environment variable parsing and defaults
│   ├── db.js                 # MongoDB Mongoose connection and lifecycle
│   ├── logger.js             # Winston logger and Morgan stream
│   ├── cloudinary.js         # Cloudinary SDK configuration
│   └── swagger.js            # Complete OpenAPI 3.0 specification
├── controllers/
│   ├── authController.js     # Register, login, OTP, tokens, profile
│   ├── auctionController.js  # Auction CRUD, search, filter, submissions
│   ├── bidController.js      # REST bidding and bid history
│   ├── categoryController.js # Category management
│   ├── paymentController.js  # Checkout sessions, webhooks, refunds
│   ├── deliveryController.js # Private file delivery and secure downloads
│   ├── watchlistController.js# Buyer watchlist operations
│   ├── notificationController.js # User notifications
│   ├── messageController.js  # Buyer-seller messaging
│   ├── reviewController.js   # Transaction reviews and rating calculations
│   ├── disputeController.js  # Buyer-seller dispute handling
│   ├── buyerController.js    # Buyer dashboard, bids, won auctions
│   ├── sellerController.js   # Seller dashboard, analytics, earnings
│   └── adminController.js    # Platform metrics, approvals, user management
├── middleware/
│   ├── auth.js               # protect, authorizeRoles, verifyEmail guards
│   ├── errorHandler.js       # Centralized error handler
│   ├── rateLimiter.js        # Global, auth, and bidding rate limiters
│   ├── sanitize.js           # NoSQL injection protection middleware
│   ├── upload.js             # Multer media (memory) and private software (disk)
│   └── validate.js           # Zod schema validation middleware
├── models/
│   ├── User.js               # Buyer/Seller/Admin with OTP & refresh tokens
│   ├── Auction.js            # Software listings across 3 selling models
│   ├── Bid.js                # Live bids with compound indexes
│   ├── Category.js           # Categories with auto-slugs
│   ├── Transaction.js        # Financial ledger & commission tracking
│   ├── Delivery.js           # Private files, links, credentials, confirmations
│   ├── Notification.js       # In-app notifications
│   ├── Conversation.js       # Chat conversations
│   ├── Message.js            # Chat messages with attachments
│   ├── Review.js             # 1-5 star reviews & ratings
│   ├── Dispute.js            # Dispute filing and resolutions
│   ├── Watchlist.js          # User auction watchlist
│   ├── AuditLog.js           # Security and admin audit trail
│   └── index.js              # Model exports
├── routes/
│   ├── authRoutes.js
│   ├── auctionRoutes.js
│   ├── bidRoutes.js
│   ├── categoryRoutes.js
│   ├── paymentRoutes.js
│   ├── deliveryRoutes.js
│   ├── watchlistRoutes.js
│   ├── notificationRoutes.js
│   ├── messageRoutes.js
│   ├── reviewRoutes.js
│   ├── disputeRoutes.js
│   ├── buyerRoutes.js
│   ├── sellerRoutes.js
│   ├── adminRoutes.js
│   └── index.js              # Central /api/v1 router
├── services/
│   ├── authService.js        # Authentication business logic
│   ├── auctionService.js     # Auction lifecycle logic
│   ├── biddingService.js     # Atomic bidding, anti-sniping, outbid alerts
│   ├── schedulerService.js   # Background auction activator & expiration resolver
│   ├── paymentService.js     # Checkout, verification, refunds, commission
│   ├── deliveryService.js    # Signed expiring download token engine
│   ├── notificationService.js# In-app + Socket.IO notifications
│   ├── emailService.js       # Nodemailer dispatcher with HTML templates
│   ├── messageService.js     # Messaging & socket delivery
│   ├── reviewService.js      # Review calculations
│   ├── disputeService.js     # Dispute processing
│   ├── auditService.js       # Audit event logger
│   ├── cloudinaryService.js  # Cloudinary buffer upload/delete
│   └── payment/
│       └── paymentProviders.js # Base, Mock, and Stripe provider implementations
├── sockets/
│   └── socketManager.js      # Socket.IO rooms, events, anti-sniping broadcast
├── templates/
│   └── email/
│       └── emailTemplates.js # Responsive HTML email templates
├── uploads/
│   ├── private/              # Encrypted/protected private software deliverables
│   └── public/
├── logs/                     # Winston error and combined logs
├── tests/
│   ├── setup.js              # Test configuration & mocks
│   ├── auth.test.js          # Authentication test suite
│   ├── auction.test.js       # Auction listing & approval suite
│   ├── bidding.test.js       # Live bidding, anti-sniping & scheduler suite
│   └── payment.test.js       # Payment, commission, private delivery & admin suite
├── utils/
│   ├── apiResponse.js        # Standardized API response helpers
│   ├── apiError.js           # Operational error class
│   ├── catchAsync.js         # Async handler wrapper
│   ├── otp.js                # Secure 6-digit OTP generator
│   └── seed.js               # Database seeder with sample auctions and users
├── app.js                    # Express application configuration
├── server.js                 # HTTP + Socket.IO server startup
├── package.json
└── .env.example
```

---

## 3. Environment Variables Configuration

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

| Variable | Description | Default / Example |
|---|---|---|
| `PORT` | Backend server port | `5000` |
| `NODE_ENV` | Environment (`development`, `production`, `test`) | `development` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/bidme` |
| `JWT_SECRET` | Secret key for JWT access tokens | String (min 32 chars) |
| `JWT_REFRESH_SECRET` | Secret key for JWT refresh tokens | String (min 32 chars) |
| `JWT_EXPIRES_IN` | Access token lifespan | `15m` |
| `JWT_REFRESH_EXPIRES_IN`| Refresh token lifespan | `7d` |
| `CLIENT_URL` | Frontend URL for CORS | `http://localhost:5173` |
| `SMTP_HOST` | SMTP server host | `smtp.mailtrap.io` |
| `SMTP_PORT` | SMTP port | `2525` |
| `SMTP_USER` | SMTP username | `your_user` |
| `SMTP_PASS` | SMTP password | `your_pass` |
| `SMTP_FROM` | Sender email address | `"BidMe" <noreply@bidme.com>` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | `your_cloud` |
| `CLOUDINARY_API_KEY` | Cloudinary API key | `your_api_key` |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | `your_api_secret` |
| `PAYMENT_PROVIDER` | Active payment provider (`mock` or `stripe`) | `mock` |
| `PAYMENT_SECRET_KEY` | Stripe or payment secret key | `sk_test_...` or `mock_secret_key` |
| `PAYMENT_WEBHOOK_SECRET`| Webhook signature secret | `whsec_...` or `mock_webhook_secret`|
| `PLATFORM_COMMISSION_PERCENT`| Platform fee on auction sales | `10` |

---

## 4. Getting Started

### Installation
From the `backend/` directory (or workspace root):
```bash
npm install
```

### Seed the Database
To populate the database with default categories, users (admin, sellers, buyers), and sample auctions across all 3 selling models:
```bash
npm run seed
```

**Default Test Credentials:**
- **Admin**: `admin@bidme.com` / `AdminPassword123!`
- **Seller**: `alex@example.com` / `Password123!`
- **Seller**: `sarah@example.com` / `Password123!`
- **Buyer**: `john@example.com` / `Password123!`
- **Buyer**: `elena@example.com` / `Password123!`

### Run in Development Mode
```bash
npm run dev
```

### Run in Production Mode
```bash
npm start
```

### Run Automated Tests
```bash
npm test
```

---

## 5. Real-Time Bidding Engine & Scheduler

### Bidding Rules & Concurrency Control
1. **Server Validation**: The server enforces all rules; client timestamps and client-provided prices are never trusted.
2. **Minimum Increment**:
   - First bid $\ge$ `startingPrice`.
   - Subsequent bids $\ge$ `currentHighestBid + minimumBidIncrement`.
3. **Anti-Self-Bidding**: Sellers are strictly prohibited from bidding on their own listings.
4. **Optimistic Concurrency Control**: Bids use atomic conditional MongoDB updates:
   ```javascript
   Auction.findOneAndUpdate(
     { _id: auctionId, status: 'active', endTime: { $gt: now }, currentHighestBid: expectedBid },
     { $set: { currentHighestBid: newAmount }, $inc: { totalBids: 1 } }
   )
   ```
   If a simultaneous bid lands first, the retry loop re-evaluates the newest bid with zero race conditions.
5. **Anti-Sniping Engine**:
   If a valid bid arrives within the **final 30 seconds** of an active auction, the backend automatically extends the auction end time by **30 seconds** and broadcasts `auction_extended` to all room members.
6. **Background Scheduler**:
   Runs every 5 seconds independently of connected browsers:
   - Activates `approved` auctions when `startTime <= now`.
   - Concludes expired auctions when `endTime <= now`:
     - Checks if `reservePrice` was met. If unmet, marks auction `unsold`.
     - Identifies winning bidder, sets auction status to `sold`, sets winning bid status to `won`.
     - Dispatches in-app notification and email with checkout instructions to the winner.
     - Dispatches notification to the seller.

---

## 6. Socket.IO Real-Time Events Reference

Connect to Socket.IO at `ws://localhost:5000` with JWT:
```javascript
import { io } from 'socket.io-client';

const socket = io('http://localhost:5000', {
  auth: { token: 'YOUR_JWT_ACCESS_TOKEN' }
});
```

### Client -> Server Events
- `join_auction`: `{ auctionId }` — Joins the live auction room.
- `leave_auction`: `{ auctionId }` — Leaves the room.
- `place_bid`: `{ auctionId, amount }` (with callback) — Places a live bid.
- `sync_time`: `{}` — Requests server timestamp for synchronized countdown timer.
- `join_conversation`: `{ conversationId }` — Joins a chat room.
- `typing_start`: `{ conversationId }` — Broadcasts typing indicator.
- `typing_stop`: `{ conversationId }` — Stops typing indicator.

### Server -> Client Events
- `auction_sync`: `{ serverTime, endTime, currentHighestBid, totalBids, nextMinimumBid }`
- `new_highest_bid`: `{ auctionId, bid, currentHighestBid, totalBids, nextMinimumBid, endTime }`
- `auction_extended`: `{ auctionId, newEndTime, extendedSeconds: 30, message }`
- `auction_ended`: `{ auctionId, status, finalPrice, winner }`
- `outbid_alert`: `{ auctionId, auctionTitle, newHighestBid }`
- `notification`: `{ _id, title, message, type, relatedAuction, createdAt }`
- `new_message`: `{ _id, sender, message, attachments, createdAt }`

---

## 7. Private Software Deliverables & Expiring Download Tokens

To safeguard proprietary software and source code:
1. Source code deliverables (ZIP, TAR, DMG, APK) are stored in the protected folder `backend/uploads/private/`. They are **never** accessible through public static web URLs or public Cloudinary URLs.
2. Only the winner who completed payment (or the seller, or an admin) can request a temporary download token:
   `GET /api/v1/deliveries/:deliveryId/files/:fileId/token`
3. The server generates a signed HMAC-SHA256 JWT containing `{ deliveryId, fileId, userId }` with a **15-minute expiration window**.
4. The file is downloaded through:
   `GET /api/v1/deliveries/download/:token`
5. Every download is logged with user ID, IP address, and timestamp in `Delivery.downloadLogs`.
6. The buyer confirms receipt via `POST /api/v1/deliveries/:id/confirm`, which updates the seller's payout status.

---

## 8. API Endpoints Overview

Explore the interactive Swagger UI at **`http://localhost:5000/api-docs`**.

### Authentication (`/api/v1/auth`)
- `POST /register` — Register new user (dispatches email OTP)
- `POST /verify-otp` — Verify email OTP and get JWT tokens
- `POST /resend-otp` — Resend verification OTP
- `POST /login` — Login with email/username and password
- `POST /refresh-token` — Rotate refresh token and get new access token
- `POST /logout` — Invalidate refresh token and clear cookies
- `POST /forgot-password` — Request password reset OTP
- `POST /reset-password` — Set new password using OTP
- `POST /change-password` — Change password (authenticated)
- `GET /me` — Get current user profile
- `PATCH /profile` — Update name, bio, country, avatar, and sellerProfile

### Auctions (`/api/v1/auctions`)
- `GET /` — List auctions with filters (search, category, softwareType, sellingModel, price, sort, pagination)
- `GET /featured` — Get featured active auctions
- `GET /ending-soon` — Get ending soon active auctions
- `GET /upcoming` — Get upcoming approved auctions
- `GET /:idOrSlug` — Get single auction details with recent bids
- `POST /` — Create draft auction listing (verified sellers)
- `PUT /:id` — Update auction listing
- `DELETE /:id` — Delete draft auction listing
- `POST /:id/submit-approval` — Submit listing for admin review

### Bidding (`/api/v1/bids`)
- `POST /` — Place a bid with atomic concurrency & anti-sniping protection
- `GET /auction/:auctionId` — Get bid history for an auction

### Categories (`/api/v1/categories`)
- `GET /` — Get active categories
- `GET /:idOrSlug` — Get category details
- `POST /` — Create category (Admin)
- `PUT /:id` — Update category (Admin)
- `DELETE /:id` — Delete category (Admin)

### Payments & Transactions (`/api/v1/payments`)
- `POST /create-checkout-session` — Create checkout session for won auction or buy-now
- `POST /verify` — Verify payment with provider and finalize transaction
- `POST /webhook` — Receive signed payment webhooks
- `GET /transactions` — Get user transaction ledger
- `POST /refund` — Process refund (Admin)

### Deliveries (`/api/v1/deliveries`)
- `GET /:id` — Get delivery package, files, download links, and credentials
- `POST /:id/fulfill` — Seller uploads software files or credentials
- `GET /:deliveryId/files/:fileId/token` — Generate 15-minute expiring download token
- `GET /download/:token` — Secure private file download stream
- `POST /:id/confirm` — Buyer confirms receipt of software assets

### Watchlist (`/api/v1/watchlist`)
- `GET /` — Get user watchlist with paginated auctions
- `POST /` — Add auction to watchlist
- `DELETE /:auctionId` — Remove auction from watchlist
- `GET /check/:auctionId` — Check if auction is in user's watchlist

### Notifications (`/api/v1/notifications`)
- `GET /` — Get user notifications with unread count
- `PATCH /:id/read` — Mark notification as read
- `PATCH /read-all` — Mark all notifications as read

### Messaging (`/api/v1/messages`)
- `GET /conversations` — Get user conversations list with unread counts
- `POST /conversations` — Start or retrieve conversation with another user
- `GET /conversations/:conversationId` — Get conversation message history
- `POST /send` — Send message with permitted attachments

### Reviews (`/api/v1/reviews`)
- `POST /` — Submit review for completed transaction
- `GET /user/:userId` — Get public reviews and ratings for a user

### Disputes (`/api/v1/disputes`)
- `POST /` — Buyer opens dispute on transaction with evidence
- `GET /` — Get disputes list
- `PATCH /:id/resolve` — Admin resolves dispute with optional buyer refund

### Buyer Dashboard (`/api/v1/buyers`)
- `GET /profile` — Buyer profile and metrics (active bids, won auctions, total spent)
- `GET /bids` — Currently active bids placed by buyer
- `GET /won-auctions` — Auctions won by buyer
- `GET /purchases` — Software purchases and completed transactions

### Seller Dashboard (`/api/v1/sellers`)
- `GET /profile` — Seller profile, active listings count, revenue, rating
- `PATCH /profile` — Update seller company, portfolio, and payout details
- `GET /listings` — All seller listings
- `GET /active-auctions` — Currently active auctions
- `GET /sales` — Completed sales
- `GET /earnings` — Monthly revenue breakdown and earnings
- `GET /analytics` — Bidding velocity, listing views, and top performing assets
- `GET /deliveries` — Deliveries awaiting fulfillment

### Admin (`/api/v1/admin`)
- `GET /dashboard-stats` — Platform GMV, total revenue, commission, user counts
- `GET /users` — Search and filter users
- `PATCH /users/:id/status` — Suspend/reactivate users, change roles
- `GET /auctions/pending` — List auctions awaiting approval
- `PATCH /auctions/:id/approve` — Approve listing
- `PATCH /auctions/:id/reject` — Reject listing with feedback
- `PATCH /auctions/:id/toggle-featured` — Toggle featured auction status
- `PATCH /settings/commission` — Update platform commission percentage
- `GET /audit-logs` — Review system audit logs

---

## 9. Frontend Integration Guide (React + Vite)

### Base Axios / Fetch Setup
Configure your API client to include credentials for HTTP-only cookies and Authorization headers:

```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api/v1',
  withCredentials: true
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Automatic token refresh interceptor
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const { data } = await axios.post(
          'http://localhost:5000/api/v1/auth/refresh-token',
          {},
          { withCredentials: true }
        );
        localStorage.setItem('accessToken', data.data.accessToken);
        originalRequest.headers.Authorization = `Bearer ${data.data.accessToken}`;
        return api(originalRequest);
      } catch (refreshErr) {
        localStorage.removeItem('accessToken');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
```

### Real-Time Socket.IO Client Setup

```javascript
import { io } from 'socket.io-client';

const token = localStorage.getItem('accessToken');

export const socket = io('http://localhost:5000', {
  auth: {
    token: `Bearer ${token}`
  },
  autoConnect: true,
  transports: ['websocket', 'polling']
});

socket.on('connect', () => {
  console.log('Connected to BidMe real-time engine:', socket.id);
});

socket.on('connect_error', (err) => {
  console.error('Socket authentication error:', err.message);
});
```

### React Hook for Live Auction Bidding (`useLiveAuction.js`)

```javascript
import { useEffect, useState, useCallback } from 'react';
import { socket } from './socket';
import api from './api';

export function useLiveAuction(auctionId) {
  const [auction, setAuction] = useState(null);
  const [bids, setBids] = useState([]);
  const [highestBid, setHighestBid] = useState(0);
  const [endTime, setEndTime] = useState(null);
  const [isEnded, setIsEnded] = useState(false);
  const [error, setError] = useState(null);

  // 1. Initial REST fetch for auction data & bid history
  useEffect(() => {
    if (!auctionId) return;

    api.get(`/auctions/${auctionId}`)
      .then((res) => {
        const data = res.data.data;
        setAuction(data);
        setHighestBid(data.currentHighestBid || data.startingPrice);
        setEndTime(new Date(data.endTime));
        setIsEnded(data.status !== 'active');
      })
      .catch((err) => setError(err.response?.data?.message || err.message));

    api.get(`/bids/${auctionId}`)
      .then((res) => setBids(res.data.data))
      .catch(console.error);
  }, [auctionId]);

  // 2. Join Socket.IO auction room and listen for real-time events
  useEffect(() => {
    if (!auctionId) return;

    socket.emit('join_auction', auctionId);

    // Live incoming bid from any user
    socket.on('new_bid', (data) => {
      setHighestBid(data.currentHighestBid);
      setBids((prev) => [data.bid, ...prev]);
    });

    // Anti-sniping extension (bid in final 30 seconds)
    socket.on('anti_sniping_extended', (data) => {
      setEndTime(new Date(data.newEndTime));
      console.log(`Auction extended by 30 seconds! Extension count: ${data.extensionCount}`);
    });

    // Auction ended by scheduler or buy-now purchase
    socket.on('auction_ended', (data) => {
      setIsEnded(true);
      console.log(`Auction ended. Sold: ${data.sold}`);
    });

    return () => {
      socket.emit('leave_auction', auctionId);
      socket.off('new_bid');
      socket.off('anti_sniping_extended');
      socket.off('auction_ended');
    };
  }, [auctionId]);

  // 3. Dispatch bid via Socket.IO (with REST fallback)
  const placeBid = useCallback((amount) => {
    return new Promise((resolve, reject) => {
      socket.emit('place_bid', { auctionId, amount }, (ack) => {
        if (!ack.success) {
          reject(new Error(ack.message));
        } else {
          resolve(ack.data);
        }
      });
    });
  }, [auctionId]);

  return { auction, bids, highestBid, endTime, isEnded, placeBid, error };
}
```

### Secure Software Deliverable Download Flow

Winning buyers download private software source code archives via signed, access-controlled temporary tokens:

```javascript
// Step 1: Request signed download token from backend
const getDownloadToken = async (deliveryId, fileId) => {
  const { data } = await api.get(`/deliveries/${deliveryId}/token/${fileId}`);
  const { downloadToken, expiresIn } = data.data;

  // Step 2: Stream file through secure endpoint
  window.open(`http://localhost:5000/api/v1/deliveries/download/${downloadToken}`, '_blank');
};
```

