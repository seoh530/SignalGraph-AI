from datetime import date
from typing import Optional

from sqlalchemy import or_, select
from sqlalchemy.orm import Session, joinedload

from app.models import Company, MarketSnapshot, Relationship, Watchlist
from app.services.attention_service import get_latest_attention_for_relationships
from app.services.scoring_service import calculate_relationship_score
from app.utils.helpers import format_relationship_label, normalize_ticker, optional_float


def get_company_graph(
    db: Session,
    ticker: str,
    depth: int = 1,
    snapshot_date: Optional[date] = None,
) -> dict:
    """Build a depth-1 company graph from curated and mock database relationships."""
    root_ticker = normalize_ticker(ticker)
    root = db.execute(
        select(Company).where(Company.ticker == root_ticker)
    ).scalars().first()

    if root is None:
        raise ValueError(f"Company not found: {root_ticker}")

    phase1_limitation = None
    effective_depth = depth
    if depth > 1:
        effective_depth = 1
        phase1_limitation = "Phase 1 supports depth=1 only. Returned depth=1 graph."

    relationships = get_direct_relationships(db, root_ticker)
    companies_by_id = {root.id: root}
    for relationship in relationships:
        companies_by_id[relationship.source_company.id] = relationship.source_company
        companies_by_id[relationship.target_company.id] = relationship.target_company

    graph_snapshot_date = snapshot_date or _latest_market_snapshot_date(db) or date.today()

    return {
        "root": {
            "ticker": root.ticker,
            "name": root.name,
            "sector": root.sector,
            "industry": root.industry,
        },
        "snapshot_date": graph_snapshot_date,
        "depth": effective_depth,
        "phase1_limitation": phase1_limitation,
        "nodes": build_graph_nodes(
            db,
            list(companies_by_id.values()),
            root_ticker,
            graph_snapshot_date,
        ),
        "edges": build_graph_edges(db, relationships, graph_snapshot_date),
    }


def get_direct_relationships(db: Session, ticker: str) -> list[Relationship]:
    """Return all direct relationships where the company is source or target."""
    normalized_ticker = normalize_ticker(ticker)
    company = db.execute(
        select(Company).where(Company.ticker == normalized_ticker)
    ).scalars().first()

    if company is None:
        return []

    statement = (
        select(Relationship)
        .options(
            joinedload(Relationship.source_company),
            joinedload(Relationship.target_company),
        )
        .where(
            or_(
                Relationship.source_company_id == company.id,
                Relationship.target_company_id == company.id,
            )
        )
        .order_by(Relationship.structural_weight.desc(), Relationship.id.asc())
    )
    return list(db.execute(statement).scalars().all())


def build_graph_nodes(
    db: Session,
    companies: list[Company],
    root_ticker: str,
    snapshot_date: Optional[date],
) -> list[dict]:
    """Build de-duplicated graph node payloads with latest market snapshot values."""
    normalized_root = normalize_ticker(root_ticker)
    nodes = []
    seen: set[str] = set()
    watchlisted_ids = {
        item.company_id for item in db.execute(select(Watchlist)).scalars().all()
    }

    for company in sorted(companies, key=lambda item: item.ticker):
        if company.ticker in seen:
            continue
        seen.add(company.ticker)
        market_snapshot = _get_company_market_snapshot(db, company.id, snapshot_date)
        daily_change = (
            market_snapshot.daily_change_percent if market_snapshot is not None else None
        )
        relationship_score = 100.0
        if company.ticker != normalized_root:
            # Node scores are contextual in Phase 1; edge scores are represented by edge fields.
            relationship_score = calculate_relationship_score(
                structural_weight=0.5,
                market_attention_score=0.0,
                is_watchlisted=company.id in watchlisted_ids,
                daily_change_percent=daily_change,
            )

        nodes.append(
            {
                "id": company.ticker,
                "type": "company",
                "label": company.name,
                "ticker": company.ticker,
                "sector": company.sector,
                "industry": company.industry,
                "description": company.description,
                "daily_change_percent": optional_float(daily_change),
                "five_day_change_percent": optional_float(
                    market_snapshot.five_day_change_percent
                    if market_snapshot is not None
                    else None
                ),
                "thirty_day_change_percent": optional_float(
                    market_snapshot.thirty_day_change_percent
                    if market_snapshot is not None
                    else None
                ),
                "volume_change_percent": optional_float(
                    market_snapshot.volume_change_percent
                    if market_snapshot is not None
                    else None
                ),
                "relationship_score": relationship_score,
            }
        )

    return nodes


def build_graph_edges(
    db: Session,
    relationships: list[Relationship],
    snapshot_date: Optional[date],
) -> list[dict]:
    """Build graph edge payloads enriched with date-aware attention snapshots."""
    relationship_ids = [relationship.id for relationship in relationships]
    attention_by_relationship = get_latest_attention_for_relationships(
        db,
        relationship_ids,
        snapshot_date,
    )
    edges = []
    seen: set[int] = set()

    for relationship in relationships:
        if relationship.id in seen:
            continue
        seen.add(relationship.id)
        attention = attention_by_relationship.get(relationship.id)

        edges.append(
            {
                "id": f"relationship-{relationship.id}",
                "source": relationship.source_company.ticker,
                "target": relationship.target_company.ticker,
                "relationship_category": relationship.relationship_category,
                "sub_type": relationship.sub_type,
                "label": format_relationship_label(relationship.sub_type),
                "description": relationship.description,
                "structural_weight": optional_float(relationship.structural_weight),
                "market_attention_score": optional_float(
                    attention.market_attention_score if attention else None
                ),
                "attention_trigger": attention.attention_trigger if attention else None,
                "trigger_summary": attention.trigger_summary if attention else None,
                "news_count": attention.news_count if attention else None,
                "event_count": attention.event_count if attention else None,
                "co_movement_score": optional_float(
                    attention.co_movement_score if attention else None
                ),
                "confidence_score": optional_float(relationship.confidence_score),
                "is_curated": relationship.is_curated,
                "is_verified": relationship.is_verified,
            }
        )

    return edges


def _get_company_market_snapshot(
    db: Session,
    company_id: int,
    snapshot_date: Optional[date],
) -> Optional[MarketSnapshot]:
    statement = select(MarketSnapshot).where(MarketSnapshot.company_id == company_id)
    if snapshot_date is not None:
        statement = statement.where(MarketSnapshot.snapshot_date <= snapshot_date)
    statement = statement.order_by(MarketSnapshot.snapshot_date.desc())
    return db.execute(statement).scalars().first()


def _latest_market_snapshot_date(db: Session) -> Optional[date]:
    statement = select(MarketSnapshot).order_by(MarketSnapshot.snapshot_date.desc())
    snapshot = db.execute(statement).scalars().first()
    return snapshot.snapshot_date if snapshot else None
