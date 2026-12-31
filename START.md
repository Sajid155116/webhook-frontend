# Start guide

This repository is the Next.js dashboard. The API lives in [webhook-backend](https://github.com/Sajid155116/webhook-backend). Run both repositories together from a parent folder with Docker Compose.

## 1. Clone both repositories as siblings

```bash
mkdir webhook-platform
cd webhook-platform
git clone https://github.com/Sajid155116/webhook-backend.git
git clone https://github.com/Sajid155116/webhook-frontend.git
```

## 2. Configure and start

Follow the backend start guide for Compose, environment variables, and migrations:

https://github.com/Sajid155116/webhook-backend/blob/main/START.md

```bash
cp webhook-backend/deploy/docker-compose.yml .
cp webhook-backend/deploy/.env.example .env
docker compose up --build -d
docker compose exec backend alembic upgrade head
```

## 3. Open the dashboard

| Page | URL |
|---|---|
| Dashboard | http://localhost:3100 |
| Login | http://localhost:3100/login |
| Register | http://localhost:3100/register |
| Deliveries | http://localhost:3100/dashboard/deliveries |

The frontend talks to the backend at `http://localhost:8100`.

## 4. Frontend environment

| Variable | Local value |
|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8100` |
| `API_INTERNAL_URL` | `http://backend:8000` |
| `NEXT_PUBLIC_APP_NAME` | `Webhook Infrastructure Platform` |

These values are supplied by the parent `.env` and Docker Compose. Do not commit a real `.env` file.

## 5. Inspect a delivery response

1. Open **Deliveries**.
2. Click the delivery ID.
3. The attempt timeline shows the resolved URL, HTTP status, request body, and destination `response_body`.
