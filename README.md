# AI-Powered Market Intelligence Graph

AI-Powered Market Intelligence Graph is a full-stack AI application for exploring how companies, sectors, suppliers, customers, competitors, and market themes are connected.

The project focuses on market intelligence, watchlist monitoring, personalized daily briefs, and interactive relationship visualization. It is designed to help users understand market context across AI infrastructure, semiconductors, and data center ecosystems.

This project is for market intelligence and relationship visualization only. It does not provide investment advice, buy/sell recommendations, or price predictions.

## Project Goal

Market information is often scattered across company profiles, news feeds, sector notes, and price dashboards. This project brings those signals into one graph-based workspace where users can:

- Track companies and themes in a watchlist.
- Generate cautious AI-powered market briefs.
- Explore supplier, customer, competitor, sector, and theme relationships.
- See related companies, market movement, and news context from a company node.
- Recursively explore how one company connects to the broader market ecosystem.

## Key Features

- Watchlist manager for companies and market themes.
- Daily personalized market intelligence brief.
- Interactive relationship graph using company, theme, and sector nodes.
- Company detail panel with market movement, connected companies, related news, and AI-generated relationship context.
- Supply chain, customer, competitor, sector, and theme mapping.
- Top related movers across watchlist and connected companies.
- News-to-company and news-to-sector mapping.
- Relationship relevance scoring.
- Saved daily brief history.
- LLM-powered summaries with mock fallback support.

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

The app uses a clean MVP architecture:

- Frontend renders the dashboard, graph exploration UI, watchlist, and saved briefs.
- Backend exposes REST APIs and keeps business logic in service modules.
- PostgreSQL stores companies, themes, relationships, market snapshots, news metadata, watchlist items, and briefs.
- The AI layer generates cautious summaries, relationship explanations, classifications, and personalized briefs.
- Mock data and mock LLM responses keep the project runnable without paid APIs.

## Tech Stack

Frontend:

- React
- TypeScript
- Tailwind CSS
- React Flow
- Recharts

Backend:

- FastAPI
- Python 3.10.20
- Pydantic
- SQLAlchemy

Database:

- PostgreSQL

AI:

- OpenAI API-compatible LLM client
- JSON output validation
- Mock fallback when no API key is configured

Automation / DevOps:

- Docker
- docker-compose
- GitHub Actions

## Running the Frontend

Start the Phase 1 backend first, then run:

```bash
cd frontend
npm install
npm run dev
```

The frontend reads `VITE_API_BASE_URL` and defaults to `http://localhost:8000`.
