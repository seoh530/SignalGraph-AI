from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models import Relationship, RelationshipAttentionSnapshot
from app.schemas import AttentionSnapshotResponse, RelationshipResponse
from app.services.attention_service import get_relationship_attention

router = APIRouter(prefix="/relationships", tags=["relationships"])


@router.get("")
def list_relationships(db: Session = Depends(get_db)) -> list[dict]:
    relationships = db.execute(
        select(Relationship)
        .options(
            joinedload(Relationship.source_company),
            joinedload(Relationship.target_company),
        )
        .order_by(Relationship.id.asc())
    ).scalars().all()
    return [_relationship_payload(relationship) for relationship in relationships]


@router.get("/{relationship_id}", response_model=RelationshipResponse)
def get_relationship(
    relationship_id: int,
    db: Session = Depends(get_db),
) -> Relationship:
    relationship = db.get(Relationship, relationship_id)
    if relationship is None:
        raise HTTPException(status_code=404, detail="Relationship not found")
    return relationship


@router.get("/{relationship_id}/attention")
def get_relationship_attention_snapshots(
    relationship_id: int,
    snapshot_date: Optional[date] = Query(default=None),
    db: Session = Depends(get_db),
):
    relationship = db.get(Relationship, relationship_id)
    if relationship is None:
        raise HTTPException(status_code=404, detail="Relationship not found")

    if snapshot_date is not None:
        snapshot = get_relationship_attention(db, relationship_id, snapshot_date)
        if snapshot is None:
            return AttentionSnapshotResponse(
                relationship_id=relationship_id,
                snapshot_date=snapshot_date,
            )
        return AttentionSnapshotResponse.model_validate(snapshot)

    snapshots = db.execute(
        select(RelationshipAttentionSnapshot)
        .where(RelationshipAttentionSnapshot.relationship_id == relationship_id)
        .order_by(RelationshipAttentionSnapshot.snapshot_date.asc())
    ).scalars().all()
    return [AttentionSnapshotResponse.model_validate(snapshot) for snapshot in snapshots]


def _relationship_payload(relationship: Relationship) -> dict:
    return {
        "id": relationship.id,
        "source_company": {
            "id": relationship.source_company.id,
            "name": relationship.source_company.name,
            "ticker": relationship.source_company.ticker,
        },
        "target_company": {
            "id": relationship.target_company.id,
            "name": relationship.target_company.name,
            "ticker": relationship.target_company.ticker,
        },
        "relationship_category": relationship.relationship_category,
        "sub_type": relationship.sub_type,
        "description": relationship.description,
        "structural_weight": relationship.structural_weight,
        "directionality": relationship.directionality,
        "confidence_score": relationship.confidence_score,
        "source_type": relationship.source_type,
        "is_curated": relationship.is_curated,
        "is_verified": relationship.is_verified,
    }
