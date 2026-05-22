from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Company, MarketSnapshot
from app.schemas import MarketSnapshotWithCompanyResponse, TopMoverResponse
from app.utils.helpers import optional_float

router = APIRouter(prefix="/market-snapshots", tags=["market-snapshots"])


@router.get("", response_model=list[MarketSnapshotWithCompanyResponse])
def list_market_snapshots(
    snapshot_date: Optional[date] = Query(default=None),
    db: Session = Depends(get_db),
) -> list[dict]:
    effective_date = _effective_snapshot_date(db, snapshot_date)
    if effective_date is None:
        return []

    rows = db.execute(
        select(MarketSnapshot, Company)
        .join(Company, MarketSnapshot.company_id == Company.id)
        .where(MarketSnapshot.snapshot_date == effective_date)
        .order_by(Company.ticker.asc())
    ).all()
    return [_market_snapshot_payload(snapshot, company) for snapshot, company in rows]


@router.get("/top-movers", response_model=list[TopMoverResponse])
def get_top_movers(
    limit: int = Query(default=10, ge=1, le=100),
    snapshot_date: Optional[date] = Query(default=None),
    db: Session = Depends(get_db),
) -> list[dict]:
    effective_date = _effective_snapshot_date(db, snapshot_date)
    if effective_date is None:
        return []

    rows = db.execute(
        select(MarketSnapshot, Company)
        .join(Company, MarketSnapshot.company_id == Company.id)
        .where(MarketSnapshot.snapshot_date == effective_date)
    ).all()
    sorted_rows = sorted(
        rows,
        key=lambda row: abs(row[0].daily_change_percent or 0.0),
        reverse=True,
    )
    return [
        _top_mover_payload(snapshot, company)
        for snapshot, company in sorted_rows[:limit]
    ]


def _effective_snapshot_date(
    db: Session,
    requested_date: Optional[date],
) -> Optional[date]:
    statement = select(func.max(MarketSnapshot.snapshot_date))
    if requested_date is not None:
        statement = statement.where(MarketSnapshot.snapshot_date <= requested_date)
    return db.execute(statement).scalar_one_or_none()


def _market_snapshot_payload(snapshot: MarketSnapshot, company: Company) -> dict:
    return {
        "id": snapshot.id,
        "company_id": company.id,
        "ticker": company.ticker,
        "name": company.name,
        "sector": company.sector,
        "industry": company.industry,
        "snapshot_date": snapshot.snapshot_date,
        "daily_change_percent": optional_float(snapshot.daily_change_percent),
        "five_day_change_percent": optional_float(snapshot.five_day_change_percent),
        "thirty_day_change_percent": optional_float(snapshot.thirty_day_change_percent),
        "volume_change_percent": optional_float(snapshot.volume_change_percent),
    }


def _top_mover_payload(snapshot: MarketSnapshot, company: Company) -> dict:
    return {
        "ticker": company.ticker,
        "name": company.name,
        "sector": company.sector,
        "industry": company.industry,
        "snapshot_date": snapshot.snapshot_date,
        "daily_change_percent": optional_float(snapshot.daily_change_percent),
        "five_day_change_percent": optional_float(snapshot.five_day_change_percent),
        "thirty_day_change_percent": optional_float(snapshot.thirty_day_change_percent),
        "volume_change_percent": optional_float(snapshot.volume_change_percent),
    }
