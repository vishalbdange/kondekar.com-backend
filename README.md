# dr-santosh-backend

A standalone Node.js backend for the Dr. Santosh app.

## Setup

1. Copy `.env.example` to `.env`.
2. Set `MONGODB_URI` to your MongoDB connection string.
3. Adjust `MONGODB_DB_NAME` if needed.

## Install

```bash
cd ../dr-santosh-updated-backend
npm install
```

## Run

```bash
npm start
```

## API endpoints

- `GET /api/cards` - list all carousel cards
- `POST /api/cards` - create a new card
- `PUT /api/cards/:id` - update an existing card
- `DELETE /api/cards/:id` - delete a card
- `GET /api/health` - health check
