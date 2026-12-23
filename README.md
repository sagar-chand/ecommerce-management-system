# E-commerce Management System

A full-stack e-commerce application with a React storefront/admin client and an Express/MongoDB API. It includes authentication and role-based authorization, product and category management, cart and checkout flows, orders, inventory updates, and admin dashboards.

## Technology

- **Client:** React, Vite, React Router, Axios
- **Server:** Node.js, Express, Mongoose/MongoDB
- **Deployment:** Vercel (client) and Render (API)

## Repository structure

```text
ecommerce-management-system/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── api/                 # API client and endpoint modules
│   │   ├── components/          # Shared UI and layout components
│   │   ├── contexts/            # Authentication and cart state
│   │   ├── features/            # Storefront, auth, admin, cart, and order pages
│   │   ├── hooks/
│   │   ├── routes/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   └── vercel.json
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/
│   │   └── validators/
│   ├── tests/
│   ├── .env.example
│   ├── seed.js
│   ├── server.js
│   └── package.json
├── render.yaml
└── README.md
```

## Local setup

Prerequisites:

- Node.js 18 or newer
- npm
- A local or hosted MongoDB instance

### 1. Configure the server

From the repository root:

```bash
cd server
cp .env.example .env
npm install
```

On Windows PowerShell, `cp` is also available. Update `server/.env` with your MongoDB connection string and a strong JWT secret, then start the API:

```bash
npm run dev
```

The API runs at `http://localhost:5000` by default. The health endpoint is `GET /api/health`.

### 2. Configure the client

In a second terminal:

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

The Vite client runs at `http://localhost:5173` by default.

## Environment variables

### Server (`server/.env`)

| Variable | Required | Description |
| --- | --- | --- |
| `MONGO_URI` | Yes | MongoDB connection URI. |
| `JWT_SECRET` | Yes | Secret used to sign authentication tokens. |
| `NODE_ENV` | No | Runtime environment; defaults to `development`. |
| `PORT` | No | API port; defaults to `5000`. |
| `JWT_EXPIRES_IN` | No | Token lifetime; defaults to `7d`. |
| `CORS_ORIGIN` | No | Comma-separated allowed frontend origins. |
| `VERCEL_URL` | No | Additional comma-separated Vercel origin(s). |
| `REQUEST_BODY_LIMIT` | No | Express body limit; defaults to `1mb`. |
| `AUTH_RATE_LIMIT_WINDOW_MS` | No | Auth route limiter window in milliseconds. |
| `AUTH_RATE_LIMIT_MAX` | No | Maximum auth requests per window. |

Local development origins `http://localhost:5173` and `http://127.0.0.1:5173` are allowed automatically.

### Client (`client/.env`)

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_API_URL` | Yes | API base URL, including `/api`, for example `http://localhost:5000/api`. |

Vite environment variables must use the `VITE_` prefix.

## Seed MongoDB

After configuring `server/.env`, run:

```bash
cd server
npm run seed
```

The seed script connects to `MONGO_URI` and idempotently inserts/upserts sample categories and products. Rerunning it should not create duplicate product/category slugs.

## Tests and builds

Server:

```bash
cd server
npm test
npm start
```

Client:

```bash
cd client
npm run lint
npm run build
npm run dev
```

## Deployment

### Render API

The repository includes [render.yaml](./render.yaml). Create a Render Blueprint or web service with:

- Root directory: `server`
- Build command: `npm install`
- Start command: `npm start`
- Health check: `/api/health`

Configure these Render environment variables:

- `MONGO_URI`: production MongoDB URI
- `JWT_SECRET`: strong production secret
- `CORS_ORIGIN`: deployed Vercel URL(s), comma-separated if needed
- `JWT_EXPIRES_IN`, `NODE_ENV`, and optional body/rate-limit variables as needed

`render.yaml` sets `NODE_ENV=production` and `JWT_EXPIRES_IN=7d`.

Render's free-tier services may sleep. The client displays a brief wake-up/retry notice when API requests take longer.

### Vercel client

Import the repository in Vercel and set:

- Root directory: `client`
- Framework preset: Vite
- `VITE_API_URL`: `https://<render-service>.onrender.com/api`

[client/vercel.json](./client/vercel.json) provides the SPA rewrite needed for React Router.

After obtaining the Vercel deployment URL, add it to Render's `CORS_ORIGIN` (and optionally `VERCEL_URL`) and redeploy/restart the API.

Never commit `.env` or secrets.
