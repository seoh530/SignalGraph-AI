# SignalGraph AI Backend

Recommended Python version: `Python 3.10.20`.

## Setup

```bash
cd backend
python3.10 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

## Running the App

```bash
uvicorn app.main:app --reload
```

## Seeding Data

```bash
python3.10 app/seed_data.py
```

## Running Tests

```bash
pytest tests/
```

## Environment Variables

- `DATABASE_URL`: PostgreSQL connection string for normal development, or `sqlite:///./signalgraph.db` for local fallback.
- `ENVIRONMENT`: Runtime environment label, such as `development` or `test`.

## Phase 1 Scope

Phase 1 implements the backend data model, deterministic seed data, company endpoints, relationship endpoints, market snapshot lookup, relationship attention snapshots, and depth-1 graph API responses.

It does not implement frontend code, authentication, real market/news APIs, LLM calls, daily brief generation, investment advice, buy/sell/hold recommendations, or price predictions.

## Future Phases

Placeholder for future frontend, AI, data ingestion, and deployment phases.
