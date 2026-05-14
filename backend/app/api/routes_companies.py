import logging

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import or_, select
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models import Company, MarketSnapshot, Relationship
from app.schemas import CompanyResponse, MarketSnapshotResponse
from app.utils.helpers import normalize_ticker

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/companies", tags=["companies"])


@router.get("", response_model=list[CompanyResponse])
def list_companies(db: Session = Depends(get_db)) -> list[Company]:
    logger.info("Listing companies")
    return list(db.execute(select(Company).order_by(Company.ticker)).scalars().all())


@router.get("/{ticker}", response_model=CompanyResponse)
def get_company(ticker: str, db: Session = Depends(get_db)) -> Company:
    company = _get_company_or_404(db, ticker)
    return company


@router.get("/{ticker}/relationships")
def get_company_relationships(ticker: str, db: Session = Depends(get_db)) -> list[dict]:
    company = _get_company_or_404(db, ticker)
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
    relationships = db.execute(statement).scalars().all()
    return [_company_relationship_payload(company, relationship) for relationship in relationships]


@router.get("/{ticker}/market-snapshot", response_model=MarketSnapshotResponse)
def get_company_market_snapshot(
    ticker: str,
    db: Session = Depends(get_db),
) -> MarketSnapshot:
    company = _get_company_or_404(db, ticker)
    snapshot = db.execute(
        select(MarketSnapshot)
        .where(MarketSnapshot.company_id == company.id)
        .order_by(MarketSnapshot.snapshot_date.desc())
    ).scalars().first()

    if snapshot is None:
        raise HTTPException(status_code=404, detail="Market snapshot not found")
    return snapshot


def _get_company_or_404(db: Session, ticker: str) -> Company:
    normalized_ticker = normalize_ticker(ticker)
    company = db.execute(
        select(Company).where(Company.ticker == normalized_ticker)
    ).scalars().first()
    if company is None:
        raise HTTPException(status_code=404, detail="Company not found")
    return company


def _company_relationship_payload(company: Company, relationship: Relationship) -> dict:
    counterparty = (
        relationship.target_company
        if relationship.source_company_id == company.id
        else relationship.source_company
    )
    return {
        "id": relationship.id,
        "relationship_category": relationship.relationship_category,
        "sub_type": relationship.sub_type,
        "description": relationship.description,
        "structural_weight": relationship.structural_weight,
        "directionality": relationship.directionality,
        "confidence_score": relationship.confidence_score,
        "source_type": relationship.source_type,
        "is_curated": relationship.is_curated,
        "is_verified": relationship.is_verified,
        "counterparty": {
            "id": counterparty.id,
            "name": counterparty.name,
            "ticker": counterparty.ticker,
            "sector": counterparty.sector,
            "industry": counterparty.industry,
        },
    }
