# AI-Powered Market Intelligence Graph - Implementation Guide

## 5. Frontend Page Design

The frontend should be polished, modern, and portfolio-quality. It should feel like a focused market intelligence workspace, not a marketing landing page.

### Dashboard / Daily Brief Page

Purpose:

- Show today's personalized market intelligence brief.
- Surface watchlist movers, top related movers, and important news cards.
- Provide a clear entry point into the relationship graph.

Components:

- `AppLayout`
- `Header`
- `DailyBriefCard`
- `WatchlistMovers`
- `TopMoversTable`
- `NewsCard`
- `MetricBadge`
- `LoadingState`
- `EmptyState`

Data needed from API:

- `GET /briefs/today`
- `POST /briefs/generate`
- `GET /watchlist`
- Optional aggregated endpoint in future: `GET /dashboard`

User actions:

- Generate today's brief.
- Open saved briefs.
- Click company ticker to navigate to graph page.
- Click news card URL.

Expected UI behavior:

- If today's brief exists, render it immediately.
- If no brief exists, show empty state with "Generate brief" action.
- While generating, show non-blocking loading state.
- Clearly label mock data if generated from mock fallback.
- Avoid advice-like wording in visible copy.

Loading and empty states:

- Loading: skeleton sections for brief, movers, and news cards.
- Empty: explain that the user can generate a daily market intelligence brief after seed data is loaded.

MVP scope:

- Single-user local brief generation.
- Render structured brief sections.
- Render mock/seeded market movement data.

Future scope:

- Email digest.
- Scheduled generation.
- User-specific personalization.
- Alert rules.

### Relationship Graph Page

Purpose:

- Display companies, themes, sectors, and relationships visually.
- Let users recursively explore connected companies.

Components:

- `MarketGraph`
- `CompanyNode`
- `ThemeNode`
- `SectorNode`
- `CompanyDetailPanel`
- `MetricBadge`
- `LoadingState`
- `EmptyState`

Data needed from API:

- `GET /graph/{ticker}?depth=1`
- `GET /companies/{ticker}`
- `GET /companies/{ticker}/relationships`
- `GET /companies/{ticker}/news`
- `POST /ai/explain-relationship` optional
- `POST /ai/summarize-company` optional

User actions:

- Search/select center ticker.
- Click a node to open detail panel.
- Expand a company node.
- Switch graph depth when future depth-2 is enabled.
- Filter by relationship type or theme in future.

Expected UI behavior:

- Company nodes show ticker, name, and daily percent movement.
- Theme and sector nodes use distinct visual styles.
- Edges show relationship type and score.
- Clicking a company opens a side panel without leaving the graph.
- Center node should be visually distinct.

Loading and empty states:

- Loading: graph canvas skeleton and detail panel placeholder.
- Empty: "No relationships found for this company" with watchlist/companies navigation.

MVP scope:

- Depth 1 graph.
- Direct relationships.
- Company/theme/sector nodes.
- Detail panel.

Future scope:

- Depth 2 graph.
- Edge filtering.
- Graph layout persistence.
- Saved graph views.

### Watchlist Page

Purpose:

- Manage companies and themes the user wants to monitor.
- Store priority and notes.

Components:

- `WatchlistEditor`
- `MetricBadge`
- `EmptyState`
- `LoadingState`

Data needed from API:

- `GET /watchlist`
- `POST /watchlist`
- `DELETE /watchlist/{ticker}`
- `GET /companies`

User actions:

- Add company to watchlist.
- Add theme to watchlist.
- Remove company.
- Update priority.
- Edit notes.

Expected UI behavior:

- Show company and theme watchlist sections.
- Priority should be visually scannable.
- Notes should be editable without clutter.
- Prevent duplicate watchlist entries.

Loading and empty states:

- Loading: table/list skeleton.
- Empty: prompt user to add seeded companies or default themes.

MVP scope:

- Single-user local watchlist.
- Company/theme add and remove.
- Priority and notes.

Future scope:

- Multi-user watchlists.
- Notification preferences.
- Watchlist import/export.

### Saved Briefs Page

Purpose:

- Show historical daily briefs.
- Allow user to review previous market context.

Components:

- `SavedBriefList`
- `DailyBriefCard`
- `LoadingState`
- `EmptyState`

Data needed from API:

- `GET /briefs`
- Future: `GET /briefs/{date}`

User actions:

- Select a historical brief.
- Open related company graph from brief item.

Expected UI behavior:

- List briefs by date descending.
- Show generated source (`llm` or `mock`).
- Render selected brief in read-only mode.

Loading and empty states:

- Loading: list skeleton.
- Empty: show message that generated briefs will be saved here.

MVP scope:

- List saved briefs.
- Render brief content.

Future scope:

- Search/filter briefs.
- Export brief to markdown/PDF.

## 6. React Component Structure

No React implementation code should be written during planning. This section defines component architecture only.

| Component | Responsibility | Props | API Dependency | MVP Priority |
| --- | --- | --- | --- | --- |
| AppLayout | Global shell with sidebar, header, and main content area | `children`, `activeRoute` | None | Required |
| Sidebar | Primary navigation for Dashboard, Graph, Watchlist, Saved Briefs | `activeRoute`, `items` | None | Required |
| Header | Page title, status, optional actions | `title`, `subtitle`, `actions` | None | Required |
| MarketGraph | React Flow graph canvas and interaction handling | `centerTicker`, `depth`, `onNodeSelect` | `GET /graph/{ticker}` | Required |
| CompanyNode | Custom React Flow company node | `ticker`, `name`, `dailyChangePercent`, `isCenter` | Provided by graph payload | Required |
| ThemeNode | Custom React Flow theme node | `name`, `description` | Provided by graph payload | Required |
| SectorNode | Custom React Flow sector node | `name` | Provided by graph payload | Required |
| CompanyDetailPanel | Side panel with company profile, metrics, relationships, news, AI summary | `ticker`, `isOpen`, `onClose` | Company/news/AI endpoints | Required |
| DailyBriefCard | Renders structured daily brief sections | `brief`, `onTickerClick` | `GET /briefs/today`, `GET /briefs` | Required |
| WatchlistMovers | Compact mover view for watchlist companies | `items` | Brief or market snapshot endpoints | Required |
| NewsCard | Renders news metadata and short snippet | `newsItem` | Company news / brief payload | Required |
| TopMoversTable | Ranked related movers table | `items`, `metric` | Brief payload or future movers endpoint | Required |
| WatchlistEditor | Add/remove/update watchlist companies/themes | `items`, `companies`, `onSave`, `onDelete` | Watchlist + companies endpoints | Required |
| SavedBriefList | Historical brief list and selection | `briefs`, `selectedDate`, `onSelect` | `GET /briefs` | Required |
| MetricBadge | Small signed metric display | `label`, `value`, `unit`, `tone` | None | Required |
| LoadingState | Reusable loading/skeleton display | `variant`, `message` | None | Required |
| EmptyState | Reusable empty state with optional action | `title`, `body`, `action` | None | Required |

Implementation notes:

- Keep API calls in hooks or service utilities, not inside low-level display components.
- Use TypeScript types generated manually from backend schemas during MVP.
- Keep graph node components visually compact to avoid canvas clutter.
- Use accessible color contrast for positive/negative/neutral metrics.

## 7. Backend Module Structure

No backend implementation files should be created during planning. This section defines the future file structure.

| Module | Responsibility | Key Functions / Classes | MVP Priority | Implementation Notes |
| --- | --- | --- | --- | --- |
| main.py | FastAPI app creation, router registration, CORS, startup checks | `create_app()`, `app` | Required | Keep app setup thin |
| config.py | Environment and settings management | `Settings`, `get_settings()` | Required | Include DB URL, LLM key, mock mode |
| database.py | SQLAlchemy engine/session setup | `engine`, `SessionLocal`, `get_db()` | Required | Use dependency injection |
| models.py | SQLAlchemy ORM models | `Company`, `Theme`, `Relationship`, etc. | Required | Match schema in architecture doc |
| schemas.py | Pydantic request/response schemas | `CompanyRead`, `GraphResponse`, `BriefRead` | Required | Keep response contracts explicit |
| seed_data.py | Deterministic MVP seed data | `seed_database()`, `reset_seed_data()` | Required | Idempotent upsert behavior |
| api/routes_watchlist.py | Watchlist endpoints | `list_watchlist`, `upsert_watchlist`, `delete_watchlist_item` | Required | Route only, service handles logic |
| api/routes_companies.py | Company detail/news/snapshot endpoints | `list_companies`, `get_company`, `get_company_news` | Required | Use services |
| api/routes_graph.py | Graph endpoint | `get_graph` | Required | Depth validation |
| api/routes_briefs.py | Brief endpoints | `get_today_brief`, `list_briefs`, `generate_brief` | Required | Calls brief service |
| api/routes_ai.py | AI helper endpoints | `summarize_company`, `classify_news`, `explain_relationship` | Optional | Useful for portfolio demo |
| services/graph_service.py | Graph expansion and graph response construction | `build_company_graph`, `get_direct_relationships` | Required | Keep React Flow response stable |
| services/market_data_service.py | Market snapshot lookup and mock provider boundary | `get_latest_snapshot`, `list_latest_snapshots` | Required | Future provider integration goes here |
| services/news_service.py | News lookup and mapping | `get_company_news`, `map_news_item` | Required | Store snippets only |
| services/brief_service.py | Daily brief orchestration and persistence | `generate_daily_brief`, `get_today_brief` | Required | Owns LLM/mock selection |
| services/scoring_service.py | Deterministic relationship and mover scoring | `score_relationship`, `get_top_movers` | Required | Unit-test this module |
| services/llm_service.py | OpenAI-compatible LLM wrapper and mock fallback | `generate_daily_brief`, `explain_relationship`, `classify_news`, `summarize_company` | Required | Single provider boundary |
| utils/helpers.py | Small reusable helpers | `normalize_ticker`, `utc_now`, `clamp_score` | Optional | Avoid dumping business logic here |
| tests/ | Backend tests | service and API tests | Required | Start with scoring, graph, brief fallback |

Recommended future frontend structure:

```text
frontend/
  src/
    app/
    components/
    pages/
    api/
    types/
    hooks/
    styles/
```

Recommended future backend structure:

```text
backend/
  app/
    main.py
    config.py
    database.py
    models.py
    schemas.py
    seed_data.py
    api/
    services/
    utils/
  tests/
```

## 11. Docker / Local Development Plan

### Backend Dockerfile

Purpose:

- Build a Python FastAPI runtime.
- Install backend dependencies.
- Run the API with Uvicorn.

Expected contents:

- Base image: `python:3.10-slim` or compatible Python 3.10 patch version.
- Set working directory to `/app`.
- Copy backend dependency file.
- Install dependencies.
- Copy backend app code.
- Expose `8000`.
- Default command: `uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload` for local dev.

MVP note:

- Use development command in compose.
- Production Dockerfile tuning is future scope.

### Frontend Dockerfile

Purpose:

- Build and serve React/Vite app for local development.

Expected contents:

- Base image: Node LTS.
- Set working directory to `/app`.
- Copy `package.json` and lockfile.
- Install dependencies.
- Copy frontend source.
- Expose `5173`.
- Default command: `npm run dev -- --host 0.0.0.0`.

### docker-compose

Services:

- `postgres`
  - Image: `postgres:16`
  - Port: `5432:5432`
  - Volume for persistent local data.
  - Env from `.env`.
- `backend`
  - Builds backend Dockerfile.
  - Port: `8000:8000`
  - Depends on `postgres`.
  - Uses `DATABASE_URL`.
  - Mounts backend source for local dev.
- `frontend`
  - Builds frontend Dockerfile.
  - Port: `5173:5173`
  - Depends on `backend`.
  - Uses `VITE_API_BASE_URL=http://localhost:8000`.

### .env.example Fields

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

### Local Setup Steps

1. Clone repository.
2. Copy `.env.example` to `.env`.
3. Run `docker-compose up --build`.
4. Initialize database tables.
5. Run seed command.
6. Open frontend at `http://localhost:5173`.
7. Open backend docs at `http://localhost:8000/docs`.

### Database Initialization and Seed Command

Planned commands:

```text
docker-compose exec backend python -m app.seed_data
```

Future migration command if Alembic is added:

```text
docker-compose exec backend alembic upgrade head
```

### Port Plan

- Frontend: `5173`
- Backend: `8000`
- PostgreSQL: `5432`

## 12. GitHub Actions CI/CD Plan

### Workflow Files

- `.github/workflows/backend-ci.yml`
- `.github/workflows/frontend-ci.yml`
- `.github/workflows/docker-build.yml` optional
- `.github/workflows/daily-data-update.yml` optional/future

### backend-ci.yml

Triggers:

- Pull request to `main`
- Push to `main`

Jobs:

- Checkout repository.
- Set up Python.
- Install backend dependencies.
- Run lint/format check if configured.
- Run `pytest`.

Required env/secrets:

- None for MVP if LLM mock mode is used.
- `DATABASE_URL` can point to a CI Postgres service or SQLite test database if supported.

### frontend-ci.yml

Triggers:

- Pull request to `main`
- Push to `main`

Jobs:

- Checkout repository.
- Set up Node.
- Install frontend dependencies.
- Run type check.
- Run build.

Required env/secrets:

- `VITE_API_BASE_URL=http://localhost:8000` for build-time config if needed.

### docker-build.yml

Optional MVP/future workflow.

Triggers:

- Pull request to `main`
- Push to `main`

Jobs:

- Build backend Docker image.
- Build frontend Docker image.
- No push required for MVP.

### daily-data-update.yml

Optional future workflow.

Triggers:

- Scheduled cron.
- Manual workflow dispatch.

Jobs:

- Fetch market/news data.
- Run mapping/classification.
- Generate daily brief.

Required secrets:

- `OPENAI_API_KEY`
- Future market/news provider keys.
- Deployment/database credentials if running against hosted environment.

MVP note:

- Do not depend on scheduled workflow for local app functionality.

## 13. Implementation Phases

### Phase 1: Database Models + Seed Data + Graph Endpoint

Goal:

- Establish backend foundation and return a working depth-1 graph from seeded data.

Files to create or modify:

- `backend/app/main.py`
- `backend/app/config.py`
- `backend/app/database.py`
- `backend/app/models.py`
- `backend/app/schemas.py`
- `backend/app/seed_data.py`
- `backend/app/api/routes_graph.py`
- `backend/app/api/routes_companies.py`
- `backend/app/services/graph_service.py`
- `backend/app/services/scoring_service.py`
- `backend/tests/`

Acceptance criteria:

- Database tables can be created locally.
- Seed command inserts companies, themes, relationships, snapshots, news, watchlist, and example brief.
- `GET /health` returns ok.
- `GET /companies` returns seeded companies.
- `GET /graph/NVDA?depth=1` returns nodes and edges.
- Relationship scores are deterministic and unit-tested.

What not to implement yet:

- React frontend.
- LLM calls.
- Real market/news APIs.
- Authentication.
- Docker/CI polish beyond what is necessary to run locally.

### Phase 2: Frontend Graph Page with React Flow

Goal:

- Build the first user-visible graph exploration experience.

Files to create or modify:

- `frontend/src/pages/RelationshipGraphPage.tsx`
- `frontend/src/components/MarketGraph.tsx`
- `frontend/src/components/CompanyNode.tsx`
- `frontend/src/components/ThemeNode.tsx`
- `frontend/src/components/SectorNode.tsx`
- `frontend/src/components/CompanyDetailPanel.tsx`
- `frontend/src/api/client.ts`
- `frontend/src/types/graph.ts`

Acceptance criteria:

- User can open graph page.
- Graph renders seeded NVDA relationships.
- Clicking a company opens detail panel.
- Node shows daily movement.
- Loading and empty states exist.

What not to implement yet:

- Watchlist editing.
- Daily brief generation UI.
- Depth-2 graph.
- Advanced graph filters.

### Phase 3: Watchlist Manager + Market Snapshots

Goal:

- Add watchlist management and market snapshot display.

Files to create or modify:

- `backend/app/api/routes_watchlist.py`
- `backend/app/services/market_data_service.py`
- `frontend/src/pages/WatchlistPage.tsx`
- `frontend/src/components/WatchlistEditor.tsx`
- `frontend/src/components/WatchlistMovers.tsx`
- `frontend/src/components/MetricBadge.tsx`

Acceptance criteria:

- User can list watchlist entries.
- User can add/remove company entries.
- User can set priority and notes.
- Latest market snapshots display on dashboard or watchlist page.

What not to implement yet:

- Multi-user accounts.
- Real-time market data.
- Alert notifications.

### Phase 4: Daily Brief Generation

Goal:

- Generate and save daily personalized briefs using structured seed/mock data.

Files to create or modify:

- `backend/app/api/routes_briefs.py`
- `backend/app/services/brief_service.py`
- `backend/app/services/llm_service.py`
- `frontend/src/pages/DashboardPage.tsx`
- `frontend/src/pages/SavedBriefsPage.tsx`
- `frontend/src/components/DailyBriefCard.tsx`
- `frontend/src/components/SavedBriefList.tsx`
- `frontend/src/components/TopMoversTable.tsx`

Acceptance criteria:

- `GET /briefs/today` returns existing brief or empty state.
- `POST /briefs/generate` generates deterministic mock brief when no API key exists.
- Generated brief is saved in `daily_briefs`.
- Dashboard renders structured brief sections.
- Saved briefs page lists historical briefs.

What not to implement yet:

- Scheduled generation.
- Email delivery.
- Hosted deployment.

### Phase 5: News Mapping + LLM Explanations

Goal:

- Add news mapping and optional LLM relationship/company explanations.

Files to create or modify:

- `backend/app/api/routes_ai.py`
- `backend/app/services/news_service.py`
- `backend/app/services/llm_service.py`
- `frontend/src/components/NewsCard.tsx`
- `frontend/src/components/CompanyDetailPanel.tsx`

Acceptance criteria:

- Rule-based news mapping works for seeded companies.
- Optional LLM classification uses structured JSON.
- Missing API key returns mock fallback.
- Company detail panel shows AI-generated or mock relationship summary.
- Prompt validation blocks advice/prediction wording.

What not to implement yet:

- Full article ingestion.
- Paid news API integration.
- Complex NLP/entity extraction pipeline.

### Phase 6: Docker + CI/CD + README Polish

Goal:

- Make the project easy to run and present as a portfolio project.

Files to create or modify:

- `backend/Dockerfile`
- `frontend/Dockerfile`
- `docker-compose.yml`
- `.env.example`
- `.github/workflows/backend-ci.yml`
- `.github/workflows/frontend-ci.yml`
- `README.md`

Acceptance criteria:

- `docker-compose up --build` starts PostgreSQL, backend, and frontend.
- Seed command is documented and works.
- Backend tests run in CI.
- Frontend build runs in CI.
- README accurately documents scope, setup, limitations, and disclaimer.

What not to implement yet:

- Production Kubernetes/cloud deployment.
- Payment system.
- Authentication.
- Hosted scheduler.

## 15. Final MVP Completion Checklist

- [ ] PostgreSQL schema exists for companies, themes, company-theme mappings, relationships, market snapshots, news items, news-company mappings, watchlist, and daily briefs.
- [ ] Seed command inserts all MVP companies, themes, relationships, mock snapshots, mock news, default watchlist, and initial brief.
- [ ] `GET /health` works.
- [ ] `GET /companies` and `GET /companies/{ticker}` work.
- [ ] `GET /companies/{ticker}/relationships` works.
- [ ] `GET /companies/{ticker}/news` works.
- [ ] `GET /companies/{ticker}/market-snapshot` works.
- [ ] `GET /graph/{ticker}?depth=1` returns React Flow-compatible nodes and edges.
- [ ] Watchlist add/remove/update works for company entries.
- [ ] Theme watchlist entries are supported or documented as MVP-limited.
- [ ] Relationship relevance scoring is deterministic and tested.
- [ ] Top related mover detection works from mock snapshots.
- [ ] Rule-based news-to-company mapping works.
- [ ] LLM service supports OpenAI-compatible API configuration.
- [ ] LLM mock fallback works when API key is missing.
- [ ] Daily brief generation saves a structured brief by date.
- [ ] Saved brief history can be viewed.
- [ ] Dashboard / Daily Brief page is implemented.
- [ ] Relationship Graph page is implemented with React Flow.
- [ ] Company Detail Panel is implemented.
- [ ] Watchlist page is implemented.
- [ ] Saved Briefs page is implemented.
- [ ] Loading, error, and empty states exist for core pages.
- [ ] Docker Compose starts PostgreSQL, backend, and frontend locally.
- [ ] `.env.example` documents required local configuration.
- [ ] Backend tests pass.
- [ ] Frontend build passes.
- [ ] GitHub Actions runs backend and frontend checks.
- [ ] README includes setup, scope, limitations, future improvements, and required disclaimer.
- [ ] UI and generated text avoid investment advice, buy/sell/hold recommendations, and price predictions.
