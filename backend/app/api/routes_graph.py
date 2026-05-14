from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import GraphResponse
from app.services.graph_service import get_company_graph

router = APIRouter(prefix="/graph", tags=["graph"])


@router.get("/{ticker}", response_model=GraphResponse)
def get_graph(
    ticker: str,
    depth: int = Query(default=1),
    snapshot_date: Optional[date] = Query(default=None),
    db: Session = Depends(get_db),
) -> dict:
    try:
        return get_company_graph(
            db,
            ticker=ticker,
            depth=depth,
            snapshot_date=snapshot_date,
        )
    except ValueError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
