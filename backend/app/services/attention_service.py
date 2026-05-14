from datetime import date
from typing import Optional

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import RelationshipAttentionSnapshot


def get_relationship_attention(
    db: Session,
    relationship_id: int,
    snapshot_date: Optional[date] = None,
) -> Optional[RelationshipAttentionSnapshot]:
    """Return date-aware attention for a relationship, using closest prior date if needed."""
    statement = select(RelationshipAttentionSnapshot).where(
        RelationshipAttentionSnapshot.relationship_id == relationship_id
    )

    if snapshot_date is not None:
        statement = statement.where(
            RelationshipAttentionSnapshot.snapshot_date <= snapshot_date
        )

    statement = statement.order_by(RelationshipAttentionSnapshot.snapshot_date.desc())
    return db.execute(statement).scalars().first()


def get_latest_attention_for_relationships(
    db: Session,
    relationship_ids: list[int],
    snapshot_date: Optional[date] = None,
) -> dict[int, RelationshipAttentionSnapshot]:
    """Return latest date-aware attention snapshots keyed by relationship id."""
    snapshots: dict[int, RelationshipAttentionSnapshot] = {}
    for relationship_id in relationship_ids:
        snapshot = get_relationship_attention(db, relationship_id, snapshot_date)
        if snapshot is not None:
            snapshots[relationship_id] = snapshot
    return snapshots
