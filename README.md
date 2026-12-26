# Bechedaw.com — Give Good Things Another Life

A community buy–sell marketplace for pre-owned products in Bangladesh. Buyers browse
moderated listings from verified sellers, pay securely via Stripe Checkout, track orders
in a dashboard and review sellers after delivery. Sellers get listing management and
sales analytics; admins moderate users, sellers, listings, categories, orders and reviews.
An AI assistant (Google Gemini) searches **live approved listings only** — it never invents products.

- **Live website:** https://bechedaw-client-mostakim.vercel.app
- **Client (web) repository:** https://github.com/mostakimcode/bechedaw-client
- **Server (api) repository:** https://github.com/mostakimcode/bechedaw-server

## Roles

| Role | Access |
|---|---|
| `user` (buyer) | Browse/buy, wishlist, orders, reviews, become-a-seller application |
| `seller` (approved only) | Everything a buyer can do **plus** listing CRUD, sales, seller analytics |
| `admin` | Full moderation: users, seller applications, listings, categories, orders, refunds, reviews, transactions |

Pending/rejected sellers can log in but cannot create listings. Banned users are blocked
by the API on protected operations. Admins are never creatable through public registration.

## Technology stack

**Frontend (`web/`)** — Next.js (App Router, JavaScript/JSX), Tailwind CSS v4, Better Auth
(MongoDB adapter + JWT plugin), Framer Motion, lucide-react, react-hot-toast, Recharts,
React Hook Form, Zod.

**Backend (`api/`)** — Node.js, Express 5, MongoDB native driver, `jose` JWKS verification
of Better Auth JWTs, Stripe Checkout Sessions, ImgBB uploads, Google Gemini (`@google/genai`).

## Features

- Email/password + Google auth, role-aware registration (Buy / Sell), JWT for the API
- Optional features: seller-controlled promoted listings, wishlist price-change in-app alerts, and printable/downloadable order receipts
- Server-side search, filtering (category, price range, condition, location), sorting and pagination
- Listing moderation workflow: `pending → approved (Active) / rejected / sold`
- USD-priced listings, wishlist, and Buy Now via Stripe with **server-side payment verification** (USD amount/buyer/order checked against the DB and Stripe)
- Seller applications with NID/document upload; approval promotes the user to seller
- Reviews only after delivery, one per order; admin refund flow calls the Stripe refund API first
- Aggregation-powered analytics for user / seller / admin dashboards with Recharts charts
- Bechedaw Assistant chatbot: Gemini extracts intent → MongoDB query → grounded reply with real listing cards
- Image uploads proxied through the API to ImgBB (key stays server-side)

## Folder structure

```
Assignment-10/
├── api/                      # Express backend (modular)
│   ├── scripts/seed-demo.js  # dev-only demo accounts + default categories
│   └── src/
│       ├── config/db.js
│       ├── middlewares/      # verifyToken (JWKS), verifyRole, verifyApprovedSeller, errors
│       ├── modules/          # users, categories, listings, orders, payments,
│       │                     # reviews, sellerApplications, notifications,
│       │                     # analytics, chatbot, uploads
│       │                     #   each: *.routes.js / *.controller.js / *.service.js / *.validation.js
│       ├── routes/index.js
│       ├── utils/            # apiResponse, asyncHandler, validators + notify
│       ├── app.js            # CORS, JSON, /health, route mounting
│       └── server.js
└── web/                      # Next.js frontend
    └── src/
        ├── app/              # /, /browse, /listings/[id], /categories[/id], /about,
        │                     # /contact, /login, /register, /payment/*, /dashboard/{user,seller,admin}/…
        ├── components/       # Navbar, Footer, ListingCard, ChatWidget, Dashboard, ui…
        └── lib/              # auth.js (server), auth-client.js, api.js, db.js, format.js
```

Collections (MongoDB): `users`, `categories`, `listings`, `orders`, `payments`, `reviews`,
`sellerApplications`, `notifications` (the 8th, for in-app notifications). Better Auth also
uses its managed `accounts`, `sessions`, `jwks` collections (`usePlural: true` so its user
model lands in `users`, matching the API).

## Environment variables

Never commit real values. Copy the `.example` files and fill them in locally.

**`web/.env.local`** (Next.js server + public config)

| Variable | Notes |
|---|---|
| `BETTER_AUTH_URL` | Web origin, e.g. `http://localhost:3000` (production: your domain) |
| `BETTER_AUTH_SECRET` | Long random secret |
| `MONGODB_URI`, `MONGODB_DB_NAME` | Used by the Better Auth MongoDB adapter; use `bechedaw` |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google OAuth |
| `NEXT_PUBLIC_APP_URL` | Public web URL fallback |
| `NEXT_PUBLIC_SERVER_URL` | Express API base URL, e.g. `http://localhost:8000` |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Publishable key only |

**`api/.env`** (backend-only secrets)

| Variable | Notes |
|---|---|
| `PORT` | e.g. `8000` |
| `MONGODB_URI`, `MONGODB_DB_NAME` | Same database as the web app |
| `BETTER_AUTH_URL` / `CLIENT_URL` | Web origin — used for JWKS verification (`{BETTER_AUTH_URL}/api/auth/jwks`) and CORS |
| `STRIPE_SECRET_KEY` | Server-side Stripe secret (test mode in dev) |
| `IMGBB_API_KEY` | **Rename your old `NEXT_PUBLIC_IMGBB_API_KEY` to this backend-only name** |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | Gemini access; model defaults to `gemini-2.0-flash` |
| `CHATBOT_REQUIRE_AUTH` | `true` to require login for the assistant |

> Security: the Gemini key, Stripe secret and ImgBB key must never use a `NEXT_PUBLIC_` prefix.

## USD pricing and historical data

New listings are priced in USD and Stripe charges the stored price directly in USD. Existing listing prices are left unchanged and treated as USD, so review and manually update those prices before continuing to sell them.

Historical order and payment amounts are converted from BDT at `0.008 USD per BDT` by a one-time migration. Back up the database, review the dry-run counts, then apply it from `api/`:

```bash
npm run migrate:historical-usd
npm run migrate:historical-usd -- --apply
```

The migration records each original amount, source currency, rate and conversion time, and skips records that already have a currency marker. Run it once before deploying the USD-based application; the default command is read-only.

## Run locally

```bash
# 1) Backend
cd api
npm install
cp .env.example .env        # fill in values
npm run dev                 # http://localhost:8000  (GET /health)

# 2) Frontend (new terminal)
cd web
npm install
cp .env.example .env.local  # fill in values
npm run dev                 # http://localhost:3000
```

Recommended production database name: **`bechedaw`** in both env files
(`MONGODB_DB_NAME=bechedaw`). If your existing env points at a previous project's
database, change both to `bechedaw` for a clean marketplace.

### Demo accounts (development only)

`api/scripts/seed-demo.js` creates Admin/User/Seller accounts through the Better Auth API
and sets their roles in MongoDB. It **refuses to run with `NODE_ENV=production`** and never
runs on server startup. With both apps running:

```bash
cd api && npm run seed
# admin@bechedaw.local / Demo1234   (role: admin)
# user@bechedaw.local  / Demo1234   (role: user)
# seller@bechedaw.local/ Demo1234   (role: seller, approved)
```

Override emails/password with `DEMO_ADMIN_EMAIL`, `DEMO_USER_EMAIL`, `DEMO_SELLER_EMAIL`,
`DEMO_PASSWORD`. The script also seeds default categories. It does **not** seed fake listings —
log in as the seller to create real ones. Change/disable these accounts before any deployment.

## Third-party setup

- **Google OAuth:** create an OAuth 2.0 Web client; add `{BETTER_AUTH_URL}/api/auth/callback/google` as an authorized redirect URI.
- **Stripe:** prices are charged in USD; use Stripe test keys locally. Success/cancel URLs are built from `BETTER_AUTH_URL`.
- **ImgBB:** copy your key into `api/.env` as `IMGBB_API_KEY` (remove any `NEXT_PUBLIC_IMGBB_API_KEY`).
- **Gemini:** set `GEMINI_API_KEY` and `GEMINI_MODEL` in `api/.env` only.

## npm scripts

| App | Command | Purpose |
|---|---|---|
| api | `npm run dev` / `npm start` | Nodemon dev server / production |
| api | `npm run seed` | Dev-only demo accounts + categories |
| web | `npm run dev` / `npm run build` / `npm start` / `npm run lint` | Next.js dev/build/serve/lint |

## Security notes

- The API verifies Better Auth JWTs via the remote JWKS (`jose`), then loads the **current**
  user record — role, ban and seller-approval decisions always use the database, never frontend claims.
- Payment amounts, seller and buyer IDs always come from MongoDB; Stripe sessions are
  re-fetched and verified server-side before any order is marked paid.
- Private resources are ownership-checked in services; every protected route is RBAC-guarded.
- No email notifications are sent (none configured) — notifications are in-app only.
