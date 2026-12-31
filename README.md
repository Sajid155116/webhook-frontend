# webhook-frontend

Next.js developer dashboard for the Webhook Infrastructure Platform.

The API is in [webhook-backend](https://github.com/Sajid155116/webhook-backend). Start both repositories with [START.md](START.md).

## Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4

## Pages

- `/login` and `/register`
- `/dashboard`
- `/dashboard/projects`
- `/dashboard/endpoints`
- `/dashboard/events` and `/dashboard/events/[eventId]`
- `/dashboard/deliveries` and `/dashboard/deliveries/[id]`
- `/dashboard/api-keys`
- `/settings`

## Local start

```bash
# from a parent folder that contains both repositories
cp webhook-backend/deploy/docker-compose.yml .
cp webhook-backend/deploy/.env.example .env
docker compose up --build -d
```

Then open http://localhost:3100.

## Delivery history

Open **Deliveries**, then click a delivery ID to see the destination response body and attempt timeline.

## Health

- `GET /api/health` confirms the frontend process is running.

Do not run the app directly on the host.
