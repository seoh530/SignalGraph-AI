# AI-Powered Market Intelligence Graph

## Overview

AI-Powered Market Intelligence Graph is a portfolio-grade full-stack AI application for exploring how companies, sectors, suppliers, customers, competitors, and market themes are connected.

Users maintain a watchlist of companies and market themes, generate a daily personalized market intelligence brief, and explore an interactive relationship graph. Clicking a company node shows related companies, suppliers, customers, competitors, sector context, market movement, related news cards, and cautious AI-generated explanations.

This is a market intelligence and relationship visualization project, not a stock recommendation tool.

## Problem Statement

Market information is often scattered across price dashboards, news feeds, company profiles, and supply chain notes. Users may know that a company moved, but not understand what other companies, sectors, suppliers, customers, or themes may be related to that movement.

This project solves that problem by combining:

- A user watchlist.
- Seeded company relationship data.
- Market snapshot metrics.
- News-to-company/theme mapping.
- LLM-generated summaries.
- Interactive graph visualization.

The result is a focused workspace for understanding market context and relationships without producing investment advice.

## Key Features

- Watchlist manager for companies and market themes.
- Daily personalized market intelligence brief.
- Interactive company relationship graph built with React Flow.
- Company detail panel with sector, industry, daily movement, 5-day movement, 30-day movement, related companies, news, and relationship explanation.
- Top related movers across watchlist and connected companies.
- News-to-company and news-to-sector mapping.
- Deterministic relationship relevance scoring.
- Saved daily brief history.
- OpenAI-compatible LLM integration.
- Mock fallback when no LLM API key is configured.
- Docker Compose local development.
- GitHub Actions CI plan.

## Architecture

```mermaid
flowchart LR
    User["User"] --> Frontend["React + TypeScript Frontend"]
    Frontend --> Backend["FastAPI Backend"]
    Backend --> Services["Graph / Brief / News / Scoring Services"]
    Services --> DB["PostgreSQL"]
    Services --> LLM["OpenAI-Compatible LLM Client"]
    Services --> Mock["Mock Data + Mock LLM Fallback"]
```

Core architecture principles:

- Keep the MVP clean and practical.
- Separate frontend, backend, database, and AI responsibilities.
- Keep LLM calls behind a service layer.
- Use deterministic scoring for graph relevance.
- Use mock data when external APIs are not configured.
- Avoid investment advice and price prediction language.

## Tech Stack

Frontend:

- React
- TypeScript
- Tailwind CSS
- React Flow
- Recharts if needed

Backend:

- FastAPI
- Python
- Pydantic
- SQLAlchemy

Database:

- PostgreSQL

AI:

- OpenAI API-compatible LLM client
- JSON output validation where applicable
- Mock fallback when API key is missing

Automation / DevOps:

- Docker
- docker-compose
- GitHub Actions
- Optional scheduled daily data update workflow

## MVP Scope

The MVP focuses on:

- AI Infrastructure
- Semiconductor
- Data Center

Seed companies include NVIDIA, AMD, SK Hynix, Micron, Samsung Electronics, TSMC, Samsung Foundry, ASML, Applied Materials, Lam Research, Broadcom, Arista Networks, Vertiv, Eaton, Microsoft, Amazon, Google / Alphabet, and Meta.

MVP data can be manually seeded and mock-based. Real market/news APIs are optional and not required for local execution.

No authentication, payment system, recommendation engine, or price prediction is included in the MVP.

## Setup

Planned local setup:

```bash
git clone <repository-url>
cd <repository-name>
cp .env.example .env
docker-compose up --build
```

Planned database seed command:

```bash
docker-compose exec backend python -m app.seed_data
```

Planned local URLs:

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:8000`
- Backend docs: `http://localhost:8000/docs`
- PostgreSQL: `localhost:5432`

## Environment Variables

Planned `.env.example` fields:

```text
POSTGRES_DB=market_intel
POSTGRES_USER=market_intel
POSTGRES_PASSWORD=market_intel
DATABASE_URL=postgresql+psycopg2://market_intel:market_intel@postgres:5432/market_intel
OPENAI_API_KEY=
OPENAI_BASE_URL=https://api.openai.com/v1
OPENAI_MODEL=gpt-4.1-mini
LLM_MOCK_MODE=true
MARKET_DATA_MODE=mock
NEWS_DATA_MODE=mock
CORS_ORIGINS=http://localhost:5173
```

## API Endpoints

Health:

- `GET /health`

Watchlist:

- `GET /watchlist`
- `POST /watchlist`
- `DELETE /watchlist/{ticker}`

Companies:

- `GET /companies`
- `GET /companies/{ticker}`
- `GET /companies/{ticker}/relationships`
- `GET /companies/{ticker}/news`
- `GET /companies/{ticker}/market-snapshot`

Graph:

- `GET /graph/{ticker}`
- `GET /graph/{ticker}?depth=1`
- `GET /graph/{ticker}?depth=2`

Briefs:

- `GET /briefs/today`
- `GET /briefs`
- `POST /briefs/generate`

AI:

- `POST /ai/summarize-company`
- `POST /ai/generate-daily-brief`
- `POST /ai/classify-news`
- `POST /ai/explain-relationship`

## Screenshots

Screenshots will be added after implementation:

- Dashboard / Daily Brief Page
- Relationship Graph Page
- Company Detail Panel
- Watchlist Page
- Saved Briefs Page

## Limitations

- MVP uses seeded relationship data.
- MVP can use mock market and news data.
- Real-time market/news data integrations are future improvements.
- No authentication is included in the MVP.
- Graph expansion is limited to depth 1 for MVP.
- LLM output must be validated and should fall back to mock responses when unavailable.
- Full copyrighted article text should not be stored.

## Future Improvements

- Authentication and multi-user workspaces.
- Real market data provider integration.
- News API integration.
- Scheduled daily data updates.
- Email or notification briefs.
- Depth-2 graph expansion and graph filters.
- Advanced entity extraction.
- Alert rules.
- Hosted deployment.
- Exportable reports.

## Disclaimer

This project is for market intelligence and relationship visualization only. It does not provide investment advice, buy/sell recommendations, or price predictions.
