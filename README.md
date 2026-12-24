# Mini Morning Brief

A full-stack stock market dashboard that generates a daily morning brief for selected stocks using historical market data.

## Features

- Import historical stock data from CSV into PostgreSQL.
- Idempotent CSV import with duplicate detection and invalid-row handling.
- Manage a personal stock watchlist.
- Generate daily stock summaries.
- Calculate daily price changes and volume ratios.
- Identify 20-day closing-price highs and lows.
- Generate Critical, Caution and Info alerts.
- Sort stocks based on alert severity and daily price movement.
- Responsive React dashboard.
- Docker Compose setup for running the backend and database.

## Technology Stack

**Frontend**
- React.js
- Vite
- Axios
- CSS

**Backend**
- Node.js
- Express.js
- PostgreSQL
- Zod
- Jest

**Infrastructure**
- Docker
- Docker Compose
- Rancher Desktop

## Project Structure

```text
full-stack/
├── backend/
│   ├── migrations/
│   ├── scripts/
│   │   └── importCsv.js
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── routes/
│   │   └── services/
│   ├── tests/
│   ├── data/
│   │   └── stock-data.csv
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   └── src/
├── docker-compose.yml
├── .env.example
└── README.md
```

## Prerequisites

- Node.js
- npm
- Docker Desktop or Rancher Desktop
- Git

## Getting Started

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd full-stack
```

### 2. Configure environment variables

Create a `.env` file in the project root using `.env.example`.

Update the database credentials if required.

### 3. Start PostgreSQL and Backend

```bash
docker compose up -d --build
```

### 4. Run database migrations

```bash
docker exec morning-brief-backend npx node-pg-migrate up -m migrations
```

### 5. Import historical stock data

```bash
docker exec morning-brief-backend node scripts/importCsv.js
```

### 6. Add stocks to the watchlist

Use the application interface to add stocks, or call the watchlist API.

### 7. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open:

http://localhost:5173

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/instruments` | Get available stocks |
| GET | `/watchlist` | Get watchlist |
| POST | `/watchlist` | Add a stock |
| DELETE | `/watchlist/:symbol` | Remove a stock |
| GET | `/brief?date=YYYY-MM-DD` | Generate daily brief |

## Calculation Logic

### Daily Change %

```text
((Current Close - Previous Close) / Previous Close) * 100
```

### Volume Ratio

```text
Current Day Volume / Average Volume of Previous 20 Trading Days
```

### 20-Day High and Low

Calculated using the previous 20 trading days' closing prices, excluding the current trading day.

### Alert Rules

| Condition | Alert |
|---|---|
| Absolute daily change >= 5% | Critical |
| Absolute daily change >= 2% and < 5% | Caution |
| Volume ratio >= 2 | Caution |
| Close above previous 20-day high | Info |
| Close below previous 20-day low | Info |

If fewer than 21 trading-day records are available, the application displays "Not enough history" and does not generate flags.

### Sorting

Stocks are sorted by:

1. Critical
2. Caution
3. Info
4. No flags

Within the same severity, stocks are sorted by absolute daily percentage change in descending order.

## Testing

Run backend unit tests:

```bash
cd backend
npm test
```

## Design Decisions

- PostgreSQL provides relational storage and data integrity.
- CSV import uses conflict handling to avoid duplicate daily price records.
- Stock calculations are deterministic and do not depend on external AI services.
- Docker Compose provides a reproducible backend and database environment.

## Environment and Security

- Never commit `.env` files or database passwords.
- Use `.env.example` as the configuration template.
- Keep deployment credentials in the hosting provider's environment settings.

## Author

Shubham Karale
Full Stack Software Engineer