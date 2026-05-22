from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import (
    Company,
    MarketSnapshot,
    Relationship,
    RelationshipAttentionSnapshot,
    Watchlist,
)
from app.schemas import (
    WatchlistCreateRequest,
    WatchlistItemResponse,
    WatchlistUpdateRequest,
)
from app.utils.helpers import normalize_ticker, optional_float

router = APIRouter(prefix="/watchlist", tags=["watchlist"])


@router.get("", response_model=list[WatchlistItemResponse])
def list_watchlist(db: Session = Depends(get_db)) -> list[dict]:
    items = db.execute(
        select(Watchlist)
        .join(Watchlist.company)
        .order_by(
            Watchlist.priority.is_(None),
            Watchlist.priority.asc(),
            Company.ticker.asc(),
        )
    ).scalars().all()
    return [_watchlist_payload(db, item) for item in items]


@router.post(
    "",
    response_model=WatchlistItemResponse,
    status_code=status.HTTP_201_CREATED,
)
def add_watchlist_item(
    payload: WatchlistCreateRequest,
    db: Session = Depends(get_db),
) -> dict:
    company = _get_company_or_404(db, payload.ticker)
    existing = db.execute(
        select(Watchlist).where(Watchlist.company_id == company.id)
    ).scalars().first()
    if existing is not None:
        raise HTTPException(status_code=409, detail="Ticker is already on the watchlist")

    item = Watchlist(
        company_id=company.id,
        priority=payload.priority,
        notes=payload.notes,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return _watchlist_payload(db, item)


@router.patch("/{ticker}", response_model=WatchlistItemResponse)
def update_watchlist_item(
    ticker: str,
    payload: WatchlistUpdateRequest,
    db: Session = Depends(get_db),
) -> dict:
    item = _get_watchlist_item_or_404(db, ticker)
    if payload.priority is not None:
        item.priority = payload.priority
    if payload.notes is not None:
        item.notes = payload.notes
    db.commit()
    db.refresh(item)
    return _watchlist_payload(db, item)


@router.delete("/{ticker}", status_code=status.HTTP_204_NO_CONTENT)
def delete_watchlist_item(ticker: str, db: Session = Depends(get_db)) -> None:
    item = _get_watchlist_item_or_404(db, ticker)
    db.delete(item)
    db.commit()


def _get_company_or_404(db: Session, ticker: str) -> Company:
    normalized_ticker = normalize_ticker(ticker)
    company = db.execute(
        select(Company).where(Company.ticker == normalized_ticker)
    ).scalars().first()
    if company is None:
        raise HTTPException(
            status_code=404,
            detail="This company is not in the current seeded dataset yet.",
        )
    return company


def _get_watchlist_item_or_404(db: Session, ticker: str) -> Watchlist:
    company = _get_company_or_404(db, ticker)
    item = db.execute(
        select(Watchlist).where(Watchlist.company_id == company.id)
    ).scalars().first()
    if item is None:
        raise HTTPException(status_code=404, detail="Ticker is not on the watchlist")
    return item


def _watchlist_payload(db: Session, item: Watchlist) -> dict:
    company = item.company
    snapshot = _latest_market_snapshot(db, company.id)
    return {
        "ticker": company.ticker,
        "name": company.name,
        "sector": company.sector,
        "industry": company.industry,
        "priority": item.priority,
        "notes": item.notes,
        "daily_change_percent": optional_float(
            snapshot.daily_change_percent if snapshot is not None else None
        ),
        "five_day_change_percent": optional_float(
            snapshot.five_day_change_percent if snapshot is not None else None
        ),
        "thirty_day_change_percent": optional_float(
            snapshot.thirty_day_change_percent if snapshot is not None else None
        ),
        "volume_change_percent": optional_float(
            snapshot.volume_change_percent if snapshot is not None else None
        ),
        "attention_summary": _attention_summary(db, company.id),
    }


def _latest_market_snapshot(db: Session, company_id: int) -> MarketSnapshot | None:
    return db.execute(
        select(MarketSnapshot)
        .where(MarketSnapshot.company_id == company_id)
        .order_by(MarketSnapshot.snapshot_date.desc())
    ).scalars().first()


def _attention_summary(db: Session, company_id: int) -> str | None:
    relationship_ids = db.execute(
        select(Relationship.id).where(
            or_(
                Relationship.source_company_id == company_id,
                Relationship.target_company_id == company_id,
            )
        )
    ).scalars().all()
    if not relationship_ids:
        return None

    snapshot = db.execute(
        select(RelationshipAttentionSnapshot)
        .where(RelationshipAttentionSnapshot.relationship_id.in_(relationship_ids))
        .order_by(
            RelationshipAttentionSnapshot.snapshot_date.desc(),
            RelationshipAttentionSnapshot.market_attention_score.desc(),
        )
    ).scalars().first()
    if snapshot is None or snapshot.market_attention_score is None:
        return None
    trigger = snapshot.attention_trigger or "none"
    return f"{trigger.replace('_', ' ')} attention {snapshot.market_attention_score:.2f}"
