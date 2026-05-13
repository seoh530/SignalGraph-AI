# AI-Powered Market Intelligence Graph - Architecture

## 1. Project Overview

### What the App Does

AI-Powered Market Intelligence Graph is a full-stack market intelligence application that helps users understand how companies, sectors, suppliers, customers, competitors, and market themes are connected.

The application lets a user maintain a local watchlist of companies and themes, view a daily personalized market brief, explore relationship graphs, inspect related news, and understand market context through cautious LLM-generated summaries.

This project is designed as a portfolio-grade MVP: realistic enough to demonstrate full-stack architecture, AI integration, graph visualization, data modeling, Dockerized local development, and CI/CD, while intentionally avoiding enterprise-scale complexity.

### What the App Does Not Do

- It does not provide investment advice.
- It does not provide buy, sell, or hold recommendations.
- It does not predict stock prices.
- It does not rank companies as good or bad investments.
- It does not store full copyrighted article text.
- It does not require authentication for the MVP.
- It does not require live paid market or news APIs for the MVP.

The product language must remain focused on market intelligence, relationship context, watchlist monitoring, and factual/cautious explanation.

### Main User Flow

1. User opens the dashboard.
2. User views the daily personalized market brief.
3. User reviews watchlist movers, related sector highlights, top related movers, and news cards.
4. User opens the relationship graph.
5. User clicks a company, theme, or sector node.
6. User views company details, relationships, market movement, related news, and AI-generated explanations.
7. User expands a company node to explore directly connected companies.
8. User updates watchlist companies/themes and notes.
9. User views saved historical daily briefs.

### MVP Definition

The MVP must be locally runnable with `docker-compose` and should use manually seeded relationship data plus mock market/news data when real API keys are not configured.

MVP-required capabilities:

- PostgreSQL-backed data model.
- Seeded companies, themes, relationships, snapshots, mock news, default watchlist, and example brief.
- FastAPI backend with health, company, graph, watchlist, brief, and AI helper endpoints.
- React + TypeScript frontend with polished dashboard, graph page, watchlist page, and saved briefs page.
- React Flow relationship graph with company/theme/sector nodes.
- Company detail panel with market movement, relationship context, connected companies, news, and AI summary.
- Deterministic relationship relevance scoring.
- Rule-based news-to-company and news-to-sector mapping.
- LLM integration through an OpenAI API-compatible client.
- Mock LLM fallback when API key is missing.
- Dockerized local development.
- Basic GitHub Actions CI.

### Future Improvement Boundary

Future improvements should be clearly separated from MVP delivery:

- Authentication and multi-user accounts.
- Real-time data ingestion.
- Paid financial/news API integrations.
- Depth-2 or deeper recursive graph exploration.
- Advanced entity extraction.
- Background schedulers and queue workers.
- Hosted deployment.
- Alerting and email digests.
- User-level personalization models.
- Graph database migration.

The MVP should stay clean, inspectable, and phase-based.

## 2. System Architecture

### Frontend Responsibilities

- Render the main application shell, dashboard, graph page, watchlist page, and saved brief page.
- Use React Flow for interactive relationship graph visualization.
- Use Tailwind CSS for a polished, modern interface.
- Fetch backend APIs through typed client utilities.
- Display loading, error, and empty states.
- Open company detail panels from graph node clicks.
- Allow watchlist company/theme editing.
- Trigger daily brief generation manually.
- Avoid investment recommendation wording.

### Backend Responsibilities

- Serve REST APIs through FastAPI.
- Validate request/response payloads with Pydantic.
- Manage database access with SQLAlchemy.
- Provide service-layer logic for graph expansion, scoring, market snapshots, news mapping, and daily brief generation.
- Seed MVP data.
- Wrap LLM calls behind a single service interface.
- Provide deterministic mock fallback behavior.
- Keep business logic out of route files.

### Database Responsibilities

- Persist seeded companies, themes, relationships, market snapshots, news items, watchlist entries, and generated daily briefs.
- Enforce uniqueness for tickers, themes, mappings, relationships, and brief dates.
- Provide indexes for ticker/date/news lookup.
- Support simple relational joins suitable for the MVP.

### AI / LLM Layer Responsibilities

- Generate daily personalized market briefs from structured inputs.
- Explain company relationships with cautious factual language.
- Summarize company context from known structured data.
- Optionally classify news into companies, sectors, and themes.
- Return JSON where applicable.
- Validate responses before saving or displaying.
- Fall back to deterministic mock content when `OPENAI_API_KEY` is missing.

### Automation / CI Responsibilities

- Run backend tests with `pytest`.
- Run frontend install/build checks.
- Optionally build Docker images.
- Optionally run a scheduled workflow for daily mock/real data update.
- Keep required secrets explicit and optional for MVP.

### High-Level Architecture Diagram

```mermaid
flowchart LR
    User["User"] --> Frontend["React + TypeScript Frontend"]
    Frontend --> API["FastAPI Backend"]
    API --> Services["Service Layer"]
    Services --> DB["PostgreSQL"]
    Services --> LLM["OpenAI-Compatible LLM Client"]
    Services --> Mock["Mock Data / Mock LLM Fallback"]
    Services --> Scoring["Deterministic Scoring"]
    API --> Docker["Docker Compose Local Runtime"]
    Repo["GitHub Repository"] --> CI["GitHub Actions CI"]
    CI --> Tests["Backend Tests + Frontend Build"]
```

### Request / Data Flow Diagram

```mermaid
sequenceDiagram
    participant U as User
    participant FE as React Frontend
    participant API as FastAPI
    participant S as Services
    participant DB as PostgreSQL
    participant LLM as LLM Client

    U->>FE: Open graph page
    FE->>API: GET /graph/NVDA?depth=1
    API->>S: graph_service.build_company_graph("NVDA", 1)
    S->>DB: Load company, relationships, themes, snapshots
    DB-->>S: Structured graph data
    S->>S: Calculate relationship scores
    S-->>API: Nodes + edges + metadata
    API-->>FE: Graph response
    FE-->>U: Render React Flow graph

    U->>FE: Click company node
    FE->>API: GET /companies/NVDA
    FE->>API: GET /companies/NVDA/news
    FE->>API: POST /ai/summarize-company
    API->>S: Load details and summarize
    S->>DB: Company/news/snapshot lookup
    S->>LLM: Optional summary request
    LLM-->>S: JSON or text summary
    S-->>API: Detail panel payload
    API-->>FE: Company details
    FE-->>U: Open detail panel
```

### Daily Brief Generation Flow

```mermaid
flowchart TD
    A["POST /briefs/generate"] --> B["Load Watchlist"]
    B --> C["Load Latest Market Snapshots"]
    C --> D["Load Direct Relationships"]
    D --> E["Load Related News"]
    E --> F["Calculate Top Related Movers"]
    F --> G["Calculate Relationship Scores"]
    G --> H{"LLM API Key Available?"}
    H -- Yes --> I["Generate Brief with LLM"]
    H -- No --> J["Generate Mock Brief"]
    I --> K["Validate JSON / Required Sections"]
    J --> K
    K --> L["Save to daily_briefs"]
    L --> M["Return Daily Brief Response"]
```

## 3. Data Model / Database Schema

The MVP uses PostgreSQL with SQLAlchemy ORM models. The schema intentionally stays relational and practical. A graph database is a future improvement, not required for MVP.

### companies

Purpose: Stores core company metadata used throughout the app.

| Column | Type | Notes |
| --- | --- | --- |
| id | UUID or Integer PK | Primary key |
| ticker | String(16) | Unique, indexed, uppercase where applicable |
| name | String(255) | Company display name |
| sector | String(120) | Broad sector |
| industry | String(160) | Specific industry |
| exchange | String(80), nullable | Optional |
| country | String(80), nullable | Optional |
| description | Text, nullable | Short company context |
| created_at | DateTime | Default now |
| updated_at | DateTime | Auto-updated |

Relationships:

- One-to-many with `market_snapshots`.
- Many-to-many with `themes` through `company_theme_map`.
- Many-to-many-like graph edges through `relationships`.
- Many-to-many with `news_items` through `news_company_map`.
- Optional one-to-many with `watchlist`.

Constraints / indexes:

- Unique index on `ticker`.
- Index on `sector`.
- Index on `industry`.

### themes

Purpose: Stores market themes such as AI Infrastructure, Semiconductor, and Data Center.

| Column | Type | Notes |
| --- | --- | --- |
| id | UUID or Integer PK | Primary key |
| name | String(120) | Unique |
| description | Text, nullable | Theme context |
| created_at | DateTime | Default now |

Relationships:

- Many-to-many with `companies` through `company_theme_map`.
- Watchlist entries can reference a theme.

Constraints / indexes:

- Unique index on `name`.

### company_theme_map

Purpose: Links companies to themes.

| Column | Type | Notes |
| --- | --- | --- |
| id | UUID or Integer PK | Primary key |
| company_id | FK companies.id | Required |
| theme_id | FK themes.id | Required |
| relevance | Integer | Suggested 1-100 |
| created_at | DateTime | Default now |

Relationships:

- Belongs to `companies`.
- Belongs to `themes`.

Constraints / indexes:

- Unique constraint on `(company_id, theme_id)`.
- Index on `theme_id`.

### relationships

Purpose: Stores deterministic company-to-company relationship edges.

| Column | Type | Notes |
| --- | --- | --- |
| id | UUID or Integer PK | Primary key |
| source_company_id | FK companies.id | Required |
| target_company_id | FK companies.id | Required |
| relationship_type | String(80) | Supplier, customer, competitor, foundry, equipment, infrastructure, ecosystem |
| direction | String(40) | `directed`, `bidirectional`, or `contextual` |
| description | Text | Human-readable relationship explanation |
| evidence_note | Text, nullable | Seed-data source/context note |
| base_weight | Integer | Default direct relation weight, e.g. 40 |
| created_at | DateTime | Default now |
| updated_at | DateTime | Auto-updated |

Relationships:

- Source and target both reference `companies`.

Constraints / indexes:

- Unique constraint on `(source_company_id, target_company_id, relationship_type)`.
- Index on `source_company_id`.
- Index on `target_company_id`.
- Index on `relationship_type`.

### market_snapshots

Purpose: Stores daily market movement metrics for companies.

| Column | Type | Notes |
| --- | --- | --- |
| id | UUID or Integer PK | Primary key |
| company_id | FK companies.id | Required |
| snapshot_date | Date | Required |
| daily_change_percent | Numeric(8, 3) | Mock or real |
| five_day_change_percent | Numeric(8, 3), nullable | Mock or real |
| thirty_day_change_percent | Numeric(8, 3), nullable | Mock or real |
| volume_change_percent | Numeric(8, 3), nullable | Optional |
| source | String(80) | `mock`, `manual_seed`, or provider name |
| created_at | DateTime | Default now |

Relationships:

- Belongs to `companies`.

Constraints / indexes:

- Unique constraint on `(company_id, snapshot_date)`.
- Index on `snapshot_date`.
- Composite index on `(snapshot_date, daily_change_percent)`.

### news_items

Purpose: Stores metadata and short snippets for news cards. Full article text must not be stored.

| Column | Type | Notes |
| --- | --- | --- |
| id | UUID or Integer PK | Primary key |
| title | String(500) | Required |
| source | String(160) | Publisher/source |
| url | Text | Required |
| published_at | DateTime | Required |
| snippet | Text, nullable | Short summary/snippet only |
| sector | String(120), nullable | Rule/LLM mapped sector |
| theme | String(120), nullable | Rule/LLM mapped theme |
| created_at | DateTime | Default now |

Relationships:

- Many-to-many with `companies` through `news_company_map`.

Constraints / indexes:

- Unique index on `url`.
- Index on `published_at`.
- Index on `sector`.
- Index on `theme`.

### news_company_map

Purpose: Links news items to companies with relevance metadata.

| Column | Type | Notes |
| --- | --- | --- |
| id | UUID or Integer PK | Primary key |
| news_item_id | FK news_items.id | Required |
| company_id | FK companies.id | Required |
| relevance_score | Integer | Suggested 0-100 |
| match_method | String(80) | `ticker_rule`, `name_rule`, `sector_keyword`, `llm` |
| created_at | DateTime | Default now |

Relationships:

- Belongs to `news_items`.
- Belongs to `companies`.

Constraints / indexes:

- Unique constraint on `(news_item_id, company_id)`.
- Index on `company_id`.
- Index on `relevance_score`.

### watchlist

Purpose: Stores local single-user watchlist entries for companies and themes.

| Column | Type | Notes |
| --- | --- | --- |
| id | UUID or Integer PK | Primary key |
| item_type | String(20) | `company` or `theme` |
| company_id | FK companies.id, nullable | Required when item_type is company |
| theme_id | FK themes.id, nullable | Required when item_type is theme |
| priority | Integer | Suggested 1-5 |
| notes | Text, nullable | User notes |
| created_at | DateTime | Default now |
| updated_at | DateTime | Auto-updated |

Relationships:

- Optionally belongs to `companies`.
- Optionally belongs to `themes`.

Constraints / indexes:

- Unique constraint on `(item_type, company_id)`.
- Unique constraint on `(item_type, theme_id)`.
- Index on `priority`.

Validation:

- Exactly one of `company_id` or `theme_id` should be populated.

### daily_briefs

Purpose: Stores generated personalized daily brief history.

| Column | Type | Notes |
| --- | --- | --- |
| id | UUID or Integer PK | Primary key |
| brief_date | Date | Unique |
| title | String(255) | Brief headline |
| summary | Text | High-level summary |
| sections_json | JSONB | Structured brief sections |
| inputs_json | JSONB | Watchlist/snapshot/news IDs used |
| generated_by | String(80) | `llm`, `mock`, or model name |
| created_at | DateTime | Default now |

Relationships:

- References other data through IDs inside JSON for MVP simplicity.

Constraints / indexes:

- Unique index on `brief_date`.
- Index on `created_at`.

## 4. API Design

All response shapes below are planning contracts, not implementation code.

### Health

#### GET /health

Purpose: Confirm backend availability.

Request body: None.

Response shape:

```json
{
  "status": "ok",
  "service": "market-intelligence-api",
  "version": "0.1.0"
}
```

Service function: None or `health_check()`.

MVP priority: Required.

### Watchlist

#### GET /watchlist

Purpose: Return all company/theme watchlist entries.

Request body: None.

Response shape:

```json
{
  "items": [
    {
      "id": 1,
      "item_type": "company",
      "ticker": "NVDA",
      "name": "NVIDIA",
      "theme": null,
      "priority": 5,
      "notes": "Core AI accelerator exposure"
    }
  ]
}
```

Service function: `watchlist_service.list_watchlist()`.

MVP priority: Required.

#### POST /watchlist

Purpose: Add or update a company/theme watchlist item.

Request body:

```json
{
  "item_type": "company",
  "ticker": "NVDA",
  "theme_name": null,
  "priority": 5,
  "notes": "Core AI accelerator exposure"
}
```

Response shape:

```json
{
  "id": 1,
  "item_type": "company",
  "ticker": "NVDA",
  "priority": 5,
  "notes": "Core AI accelerator exposure"
}
```

Service function: `watchlist_service.upsert_watchlist_item()`.

MVP priority: Required.

#### DELETE /watchlist/{ticker}

Purpose: Remove a company ticker from the watchlist.

Request body: None.

Response shape:

```json
{
  "deleted": true,
  "ticker": "NVDA"
}
```

Service function: `watchlist_service.delete_company_watchlist_item()`.

MVP priority: Required.

Note: Future API can support `DELETE /watchlist/theme/{theme_name}`.

### Companies

#### GET /companies

Purpose: List companies with optional sector/theme filters.

Request body: None.

Response shape:

```json
{
  "items": [
    {
      "ticker": "NVDA",
      "name": "NVIDIA",
      "sector": "Semiconductor",
      "industry": "AI Accelerators"
    }
  ]
}
```

Service function: `company_service.list_companies()`.

MVP priority: Required.

#### GET /companies/{ticker}

Purpose: Return company profile and latest snapshot.

Request body: None.

Response shape:

```json
{
  "ticker": "NVDA",
  "name": "NVIDIA",
  "sector": "Semiconductor",
  "industry": "AI Accelerators",
  "description": "Seeded company profile",
  "latest_snapshot": {
    "daily_change_percent": 2.4,
    "five_day_change_percent": 4.8,
    "thirty_day_change_percent": 11.2
  },
  "themes": ["AI Infrastructure", "Semiconductor"]
}
```

Service function: `company_service.get_company_detail()`.

MVP priority: Required.

#### GET /companies/{ticker}/relationships

Purpose: Return direct relationship edges for one company.

Request body: None.

Response shape:

```json
{
  "ticker": "NVDA",
  "relationships": [
    {
      "target_ticker": "TSM",
      "target_name": "TSMC",
      "relationship_type": "foundry_supplier",
      "description": "NVIDIA is linked to TSMC through advanced foundry manufacturing.",
      "relationship_score": 80
    }
  ]
}
```

Service function: `graph_service.get_direct_relationships()`.

MVP priority: Required.

#### GET /companies/{ticker}/news

Purpose: Return related news metadata/snippets for one company.

Request body: None.

Response shape:

```json
{
  "ticker": "NVDA",
  "items": [
    {
      "title": "AI accelerator demand remains in focus",
      "source": "Mock News",
      "url": "https://example.com/mock-ai-accelerator-demand",
      "published_at": "2026-05-12T09:00:00Z",
      "snippet": "Market attention remains around AI accelerator supply chains.",
      "relevance_score": 85
    }
  ]
}
```

Service function: `news_service.get_company_news()`.

MVP priority: Required.

#### GET /companies/{ticker}/market-snapshot

Purpose: Return latest market movement metrics.

Request body: None.

Response shape:

```json
{
  "ticker": "NVDA",
  "snapshot_date": "2026-05-12",
  "daily_change_percent": 2.4,
  "five_day_change_percent": 4.8,
  "thirty_day_change_percent": 11.2,
  "volume_change_percent": 18.5,
  "source": "mock"
}
```

Service function: `market_data_service.get_latest_snapshot()`.

MVP priority: Required.

### Graph

#### GET /graph/{ticker}

Purpose: Return graph centered on ticker. Defaults to depth=1.

Request body: None.

Response shape:

```json
{
  "center": "NVDA",
  "depth": 1,
  "nodes": [
    {
      "id": "company:NVDA",
      "type": "company",
      "label": "NVIDIA",
      "ticker": "NVDA",
      "sector": "Semiconductor",
      "daily_change_percent": 2.4
    }
  ],
  "edges": [
    {
      "id": "NVDA-TSM-foundry_supplier",
      "source": "company:NVDA",
      "target": "company:TSM",
      "relationship_type": "foundry_supplier",
      "score": 80,
      "label": "Foundry supplier"
    }
  ]
}
```

Service function: `graph_service.build_company_graph(ticker, depth=1)`.

MVP priority: Required.

#### GET /graph/{ticker}?depth=1

Purpose: Explicit direct-neighbor graph.

Service function: `graph_service.build_company_graph(ticker, depth=1)`.

MVP priority: Required.

#### GET /graph/{ticker}?depth=2

Purpose: Two-hop graph expansion.

Service function: `graph_service.build_company_graph(ticker, depth=2)`.

MVP priority: Future.

### Briefs

#### GET /briefs/today

Purpose: Return today's saved brief if it exists.

Request body: None.

Response shape:

```json
{
  "brief_date": "2026-05-12",
  "title": "AI Infrastructure Watchlist Brief",
  "summary": "Market attention remains around AI infrastructure suppliers and cloud demand.",
  "sections": []
}
```

Service function: `brief_service.get_today_brief()`.

MVP priority: Required.

#### GET /briefs

Purpose: Return historical brief list.

Request body: None.

Response shape:

```json
{
  "items": [
    {
      "brief_date": "2026-05-12",
      "title": "AI Infrastructure Watchlist Brief",
      "generated_by": "mock"
    }
  ]
}
```

Service function: `brief_service.list_briefs()`.

MVP priority: Required.

#### POST /briefs/generate

Purpose: Generate and save a daily personalized market brief.

Request body:

```json
{
  "brief_date": "2026-05-12",
  "force_regenerate": false
}
```

Response shape:

```json
{
  "brief_date": "2026-05-12",
  "title": "AI Infrastructure Watchlist Brief",
  "summary": "Market attention remains around AI infrastructure suppliers and cloud demand.",
  "sections": [
    {
      "heading": "Watchlist Movers",
      "items": []
    }
  ],
  "generated_by": "llm"
}
```

Service function: `brief_service.generate_daily_brief()`.

MVP priority: Required.

### AI

#### POST /ai/summarize-company

Purpose: Generate a cautious company context summary.

Request body:

```json
{
  "ticker": "NVDA"
}
```

Response shape:

```json
{
  "ticker": "NVDA",
  "summary": "NVIDIA is linked to AI infrastructure through accelerator demand, foundry capacity, and memory supply chains.",
  "generated_by": "llm"
}
```

Service function: `llm_service.summarize_company()`.

MVP priority: Optional.

#### POST /ai/generate-daily-brief

Purpose: Generate brief text from provided structured inputs without necessarily saving it.

Request body:

```json
{
  "watchlist": [],
  "market_snapshots": [],
  "news_items": [],
  "relationships": []
}
```

Response shape: Same structured brief format as `POST /briefs/generate`.

Service function: `llm_service.generate_daily_brief()`.

MVP priority: Optional because `POST /briefs/generate` can wrap it.

#### POST /ai/classify-news

Purpose: Classify news into companies, sectors, and themes.

Request body:

```json
{
  "title": "AI accelerator supply chain remains in focus",
  "snippet": "Cloud demand and advanced packaging capacity are linked to market attention."
}
```

Response shape:

```json
{
  "companies": ["NVDA", "TSM"],
  "sectors": ["Semiconductor"],
  "themes": ["AI Infrastructure"],
  "confidence": 0.76
}
```

Service function: `llm_service.classify_news()`.

MVP priority: Optional.

#### POST /ai/explain-relationship

Purpose: Explain why two companies are connected.

Request body:

```json
{
  "source_ticker": "NVDA",
  "target_ticker": "TSM"
}
```

Response shape:

```json
{
  "source_ticker": "NVDA",
  "target_ticker": "TSM",
  "summary": "NVIDIA is linked to TSMC through advanced semiconductor manufacturing capacity used for AI accelerator products.",
  "relationship_type": "foundry_supplier",
  "generated_by": "llm"
}
```

Service function: `llm_service.explain_relationship()`.

MVP priority: Optional.

## 8. Core Algorithms

### Top Mover Detection

Goal: Identify companies with the largest absolute market movement among watchlist companies and graph-related companies.

Inputs:

- `market_snapshots`
- watchlist company IDs
- graph neighbor company IDs

Output:

- Ranked list by absolute daily, five-day, or thirty-day movement.

Pseudocode:

```text
function get_top_related_movers(watchlist_ids, related_ids, metric, limit):
    candidate_ids = union(watchlist_ids, related_ids)
    snapshots = load_latest_snapshots(candidate_ids)
    valid = remove rows where metric is null
    sort valid by abs(snapshot[metric]) descending
    return first limit rows
```

MVP rules:

- Default metric: `daily_change_percent`.
- Include `five_day_change_percent` and `thirty_day_change_percent` in response.
- Use mock data when no external market data provider is configured.

### Relationship Relevance Scoring

Formula:

```text
relationship_score =
    direct_relation_weight
  + theme_match_weight
  + news_relevance_weight
  + market_move_weight
  + watchlist_weight
```

Suggested deterministic weights:

- Direct relationship: `+40`
- Same theme: `+20`
- Mentioned in related news: `+20`
- Large daily move: `+10`
- In watchlist: `+10`

Pseudocode:

```text
function score_relationship(source, target, relationship):
    score = 0

    if relationship exists:
        score += relationship.base_weight or 40

    if source and target share at least one theme:
        score += 20

    if target has related news in recent window:
        score += 20

    latest_snapshot = get_latest_snapshot(target)
    if abs(latest_snapshot.daily_change_percent) >= LARGE_MOVE_THRESHOLD:
        score += 10

    if target is in watchlist:
        score += 10

    return min(score, 100)
```

MVP threshold:

- `LARGE_MOVE_THRESHOLD = 3.0` percent as a config value.

### News-to-Company Mapping

MVP approach:

1. Rule-based ticker matching.
2. Rule-based company name matching.
3. Sector/theme keyword mapping.
4. Optional LLM classification.

Pseudocode:

```text
function map_news_item(news):
    text = normalize(news.title + " " + news.snippet)
    matches = []

    for company in companies:
        if company.ticker appears as standalone token in text:
            matches.append(company, score=90, method="ticker_rule")
        else if normalized company.name appears in text:
            matches.append(company, score=80, method="name_rule")

    sector_matches = match_sector_keywords(text)
    theme_matches = match_theme_keywords(text)

    if LLM enabled and matches are empty or low confidence:
        llm_result = classify_news(text)
        merge llm_result with deterministic matches

    save news_company_map rows
```

Copyright rule:

- Store only title, source, URL, published date, and short snippet/summary.
- Do not store full article text.

### Graph Expansion Logic

MVP supports `depth=1`. `depth=2` is planned as a future improvement.

Pseudocode:

```text
function build_company_graph(center_ticker, depth):
    center = load_company(center_ticker)
    visited = set(center.id)
    frontier = [center.id]
    nodes = []
    edges = []

    for level in range(1, min(depth, MAX_DEPTH) + 1):
        next_frontier = []
        relationships = load_relationships_for_companies(frontier)

        for relationship in relationships:
            source = relationship.source
            target = relationship.target
            add source and target to nodes if not present
            score = score_relationship(source, target, relationship)
            add edge with score

            neighbor = relationship other side from current frontier
            if neighbor not visited:
                visited.add(neighbor)
                next_frontier.append(neighbor)

        frontier = next_frontier

    add theme and sector nodes for visible companies
    add theme/sector edges
    return graph payload
```

MVP constraints:

- `MAX_DEPTH = 1` by default.
- Limit graph size to avoid visual clutter.
- Sort edges by score.

### Daily Brief Generation Logic

Inputs:

- Watchlist companies and themes.
- Latest market snapshots.
- Direct relationship graph data.
- Related news cards.
- Top related movers.
- Relationship scores.

Pseudocode:

```text
function generate_daily_brief(date, force_regenerate):
    if brief exists for date and not force_regenerate:
        return existing brief

    watchlist = load_watchlist()
    related_companies = expand_watchlist_relationships(depth=1)
    snapshots = load_latest_snapshots(watchlist + related_companies)
    news = load_recent_news(watchlist + related_companies)
    movers = get_top_related_movers(watchlist, related_companies)
    scored_relationships = score_visible_relationships()

    brief_input = build_structured_input(
        watchlist, snapshots, news, movers, scored_relationships
    )

    if llm_api_key exists:
        brief = llm_service.generate_daily_brief(brief_input)
        brief = validate_brief_json(brief)
    else:
        brief = mock_brief_generator(brief_input)

    save daily_briefs row
    return brief
```

Language constraints:

- Use cautious terms: "related to", "linked to", "market attention around", "possible catalyst", "connected through".
- Do not produce advice.
- Do not make price predictions.

### Mock Fallback Logic

Pseudocode:

```text
function call_llm(task, payload):
    if OPENAI_API_KEY is missing:
        return mock_response(task, payload)

    try:
        response = openai_compatible_client.chat(...)
        parsed = parse_json_if_required(response)
        validate parsed
        return parsed
    except provider_error:
        log warning
        return mock_response(task, payload)
```

Fallback behavior:

- Deterministic.
- Clear `generated_by = "mock"`.
- Uses the same JSON shape as the LLM response.
- Never adds unsupported facts.

## 9. LLM Prompt Design

All prompts must enforce:

- No investment advice.
- No buy/sell/hold recommendations.
- No price predictions.
- Factual and cautious language only.
- Use terms such as "related to", "linked to", "may be connected with", "market attention around", and "connected through".
- Return structured JSON where applicable.
- Do not use full copyrighted article text as input or output.

### Daily Brief Generation Prompt

System prompt:

```text
You are a market intelligence assistant. You explain company, sector, supplier, customer, competitor, and theme relationships using factual and cautious language.

Rules:
- Do not provide investment advice.
- Do not provide buy, sell, or hold recommendations.
- Do not predict stock prices.
- Do not say a company will outperform or underperform.
- Use cautious wording such as "related to", "linked to", "may be connected with", "market attention around", and "connected through".
- Use only the structured input provided.
- Return valid JSON only.
```

User prompt template:

```text
Generate a daily personalized market intelligence brief for this watchlist.

Date: {brief_date}

Watchlist:
{watchlist_json}

Market snapshots:
{market_snapshots_json}

Top related movers:
{top_movers_json}

Relationship context:
{relationships_json}

News cards:
{news_items_json}

Return a concise, factual daily brief focused on market relationships and possible context. Do not include advice or predictions.
```

Expected JSON output schema:

```json
{
  "title": "string",
  "summary": "string",
  "sections": [
    {
      "heading": "string",
      "items": [
        {
          "title": "string",
          "body": "string",
          "related_tickers": ["string"],
          "caution_level": "low|medium|high"
        }
      ]
    }
  ],
  "disclaimer": "string"
}
```

Validation notes:

- Require `title`, `summary`, and `sections`.
- Reject text containing "buy", "sell", "hold", "price target", or explicit prediction phrasing.
- Ensure `related_tickers` are present in input data.
- Save validated JSON to `daily_briefs.sections_json`.

### Relationship Explanation Prompt

System prompt:

```text
You explain market relationships between companies using cautious, factual language.

Rules:
- Do not provide investment advice.
- Do not recommend buying, selling, or holding securities.
- Do not predict price movement.
- Use only provided relationship data.
- Return valid JSON only.
```

User prompt template:

```text
Explain the relationship between these two companies.

Source company:
{source_company_json}

Target company:
{target_company_json}

Known relationship:
{relationship_json}

Related themes:
{shared_themes_json}

Recent related news cards:
{news_items_json}

Use cautious language such as "linked to", "connected through", and "market attention around".
```

Expected JSON output schema:

```json
{
  "source_ticker": "string",
  "target_ticker": "string",
  "relationship_type": "string",
  "summary": "string",
  "key_points": ["string"],
  "confidence": "low|medium|high"
}
```

Validation notes:

- Summary must not include investment advice.
- Relationship type must match seeded data.
- Confidence reflects data completeness, not investment conviction.

### News Classification Prompt

System prompt:

```text
You classify short news metadata into companies, sectors, and market themes.

Rules:
- Use only the title and short snippet provided.
- Do not infer unsupported facts.
- Do not provide investment advice.
- Do not predict market impact.
- Return valid JSON only.
```

User prompt template:

```text
Classify this news item.

Title: {title}
Source: {source}
Published date: {published_at}
Snippet: {snippet}

Available companies:
{companies_json}

Available themes:
{themes_json}

Return matching companies, sectors, and themes with confidence.
```

Expected JSON output schema:

```json
{
  "companies": [
    {
      "ticker": "string",
      "confidence": 0.0,
      "reason": "string"
    }
  ],
  "sectors": ["string"],
  "themes": ["string"],
  "overall_confidence": 0.0
}
```

Validation notes:

- Tickers must exist in `companies`.
- Confidence must be between 0 and 1.
- Reject unknown sectors/themes unless future dynamic taxonomy is enabled.

### Company Summary Prompt

System prompt:

```text
You summarize company context for a market intelligence application.

Rules:
- Do not provide investment advice.
- Do not provide buy/sell/hold recommendations.
- Do not predict stock prices.
- Use cautious factual wording.
- Return valid JSON only.
```

User prompt template:

```text
Create a short company context summary.

Company:
{company_json}

Themes:
{themes_json}

Relationships:
{relationships_json}

Recent news cards:
{news_items_json}

Explain how this company is related to the visible market intelligence graph.
```

Expected JSON output schema:

```json
{
  "ticker": "string",
  "summary": "string",
  "relationship_highlights": ["string"],
  "themes": ["string"]
}
```

Validation notes:

- Ticker must match request ticker.
- Summary must stay under configured length.
- No advice or prediction wording.

## 10. Seed Data Plan

### Themes

Seed MVP themes:

- AI Infrastructure
- Semiconductor
- Data Center

### Companies

Core AI / Chips:

- NVIDIA (`NVDA`)
- AMD (`AMD`)

Memory:

- SK Hynix (`SKHYX` or local display ticker placeholder)
- Micron (`MU`)
- Samsung Electronics (`005930.KS` or local display ticker placeholder)

Foundry:

- TSMC (`TSM`)
- Samsung Foundry (`SAMSUNG_FOUNDRY` as private/business-unit placeholder)

Semiconductor Equipment:

- ASML (`ASML`)
- Applied Materials (`AMAT`)
- Lam Research (`LRCX`)

Networking:

- Broadcom (`AVGO`)
- Arista Networks (`ANET`)

Data Center Infrastructure:

- Vertiv (`VRT`)
- Eaton (`ETN`)

Cloud Customers:

- Microsoft (`MSFT`)
- Amazon (`AMZN`)
- Google / Alphabet (`GOOGL`)
- Meta (`META`)

Ticker note:

- For non-US listings or business units, use a stable MVP ticker/display symbol and document it in seed data.

### Company-Theme Mappings

Examples:

- NVIDIA: AI Infrastructure, Semiconductor, Data Center
- AMD: AI Infrastructure, Semiconductor, Data Center
- TSMC: Semiconductor, AI Infrastructure
- Samsung Foundry: Semiconductor, AI Infrastructure
- SK Hynix: Semiconductor, AI Infrastructure
- Micron: Semiconductor, AI Infrastructure
- Samsung Electronics: Semiconductor, AI Infrastructure
- ASML: Semiconductor
- Applied Materials: Semiconductor
- Lam Research: Semiconductor
- Broadcom: AI Infrastructure, Semiconductor, Data Center
- Arista Networks: AI Infrastructure, Data Center
- Vertiv: Data Center, AI Infrastructure
- Eaton: Data Center, AI Infrastructure
- Microsoft: AI Infrastructure, Data Center
- Amazon: AI Infrastructure, Data Center
- Google / Alphabet: AI Infrastructure, Data Center
- Meta: AI Infrastructure, Data Center

### Relationship Examples

Seed relationships should be written as cautious market context, not investment rationale.

- NVIDIA linked to TSMC as an advanced foundry supplier.
- AMD linked to TSMC as an advanced foundry supplier.
- NVIDIA linked to SK Hynix through HBM memory supply chain.
- NVIDIA linked to Micron through HBM and high-performance memory supply.
- NVIDIA linked to Samsung Electronics through memory and semiconductor supply chain context.
- AMD linked to SK Hynix, Micron, and Samsung Electronics through AI server memory demand.
- ASML linked to TSMC through lithography equipment.
- ASML linked to Samsung Foundry through lithography equipment.
- Applied Materials linked to TSMC and Samsung Foundry through semiconductor manufacturing equipment.
- Lam Research linked to memory and foundry manufacturers through wafer fabrication equipment.
- Microsoft linked to NVIDIA and AMD through AI accelerator demand.
- Amazon linked to NVIDIA and AMD through cloud AI infrastructure demand.
- Google / Alphabet linked to NVIDIA and AMD through AI infrastructure and accelerator demand.
- Meta linked to NVIDIA and AMD through AI training/inference infrastructure demand.
- Broadcom linked to data center and AI networking infrastructure.
- Arista Networks linked to cloud data center networking.
- Vertiv linked to data center power and cooling infrastructure.
- Eaton linked to data center power management infrastructure.

### Market Snapshots

MVP mock snapshots:

- Generate one latest snapshot per company.
- Include daily, five-day, thirty-day, and optional volume changes.
- Use deterministic seeded values so screenshots and tests are stable.
- Mark `source = "mock"`.

### Mock News

Mock news should be short metadata cards:

- Title
- Source
- URL
- Published date
- Short snippet

Examples:

- "AI accelerator supply chain remains a market focus"
- "HBM capacity remains linked to AI infrastructure demand"
- "Advanced lithography equipment remains connected to leading-edge foundry roadmaps"
- "Data center power and cooling demand remains in focus"
- "Cloud AI infrastructure spending remains linked to accelerator and networking suppliers"

### Default Watchlist

Seed default company watchlist:

- NVDA
- AMD
- TSM
- ASML
- MSFT
- AMZN
- VRT

Seed default theme watchlist:

- AI Infrastructure
- Semiconductor
- Data Center

### Initial Daily Brief Example

Seed or generate one initial brief with:

- Title: "AI Infrastructure Market Intelligence Brief"
- Summary focused on market attention around AI accelerator demand, HBM memory, foundry capacity, equipment suppliers, and data center infrastructure.
- Sections:
  - Watchlist Movers
  - Related Supply Chain Context
  - Data Center Infrastructure
  - News Cards
  - Relationship Highlights

The brief must include the required disclaimer language in the README and must not include investment advice.
