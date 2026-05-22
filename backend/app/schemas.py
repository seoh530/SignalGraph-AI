from datetime import date, datetime
from typing import Any, Optional

from pydantic import BaseModel, ConfigDict


class CompanyBase(BaseModel):
    name: str
    ticker: str
    sector: Optional[str] = None
    industry: Optional[str] = None
    description: Optional[str] = None


class CompanyResponse(CompanyBase):
    id: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ThemeResponse(BaseModel):
    id: int
    name: str
    description: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class RelationshipBase(BaseModel):
    relationship_category: str
    sub_type: str
    description: Optional[str] = None
    structural_weight: float
    directionality: str
    confidence_score: float
    source_type: str
    source_name: Optional[str] = None
    source_url: Optional[str] = None
    is_curated: bool
    is_verified: bool


class RelationshipResponse(RelationshipBase):
    id: int
    source_company_id: int
    target_company_id: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class AttentionSnapshotResponse(BaseModel):
    id: Optional[int] = None
    relationship_id: int
    snapshot_date: Optional[date] = None
    market_attention_score: Optional[float] = None
    attention_trigger: Optional[str] = None
    trigger_summary: Optional[str] = None
    news_count: Optional[int] = None
    event_count: Optional[int] = None
    co_movement_score: Optional[float] = None
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class MarketSnapshotResponse(BaseModel):
    id: int
    company_id: int
    snapshot_date: date
    daily_change_percent: Optional[float] = None
    five_day_change_percent: Optional[float] = None
    thirty_day_change_percent: Optional[float] = None
    volume_change_percent: Optional[float] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class MarketSnapshotWithCompanyResponse(BaseModel):
    id: int
    company_id: int
    ticker: str
    name: str
    sector: Optional[str] = None
    industry: Optional[str] = None
    snapshot_date: date
    daily_change_percent: Optional[float] = None
    five_day_change_percent: Optional[float] = None
    thirty_day_change_percent: Optional[float] = None
    volume_change_percent: Optional[float] = None


class TopMoverResponse(BaseModel):
    ticker: str
    name: str
    sector: Optional[str] = None
    industry: Optional[str] = None
    daily_change_percent: Optional[float] = None
    five_day_change_percent: Optional[float] = None
    thirty_day_change_percent: Optional[float] = None
    volume_change_percent: Optional[float] = None
    snapshot_date: date


class WatchlistCreateRequest(BaseModel):
    ticker: str
    priority: Optional[int] = None
    notes: Optional[str] = None


class WatchlistUpdateRequest(BaseModel):
    priority: Optional[int] = None
    notes: Optional[str] = None


class WatchlistItemResponse(BaseModel):
    ticker: str
    name: str
    sector: Optional[str] = None
    industry: Optional[str] = None
    priority: Optional[int] = None
    notes: Optional[str] = None
    daily_change_percent: Optional[float] = None
    five_day_change_percent: Optional[float] = None
    thirty_day_change_percent: Optional[float] = None
    volume_change_percent: Optional[float] = None
    attention_summary: Optional[str] = None


class GraphNodeResponse(BaseModel):
    id: str
    type: str
    label: str
    ticker: str
    sector: Optional[str] = None
    industry: Optional[str] = None
    description: Optional[str] = None
    daily_change_percent: Optional[float] = None
    five_day_change_percent: Optional[float] = None
    thirty_day_change_percent: Optional[float] = None
    volume_change_percent: Optional[float] = None
    relationship_score: float


class GraphEdgeResponse(BaseModel):
    id: str
    source: str
    target: str
    relationship_category: str
    sub_type: str
    label: str
    description: Optional[str] = None
    structural_weight: float
    market_attention_score: Optional[float] = None
    attention_trigger: Optional[str] = None
    trigger_summary: Optional[str] = None
    news_count: Optional[int] = None
    event_count: Optional[int] = None
    co_movement_score: Optional[float] = None
    confidence_score: float
    is_curated: bool
    is_verified: bool


class GraphResponse(BaseModel):
    root: dict[str, Any]
    snapshot_date: date
    depth: int
    phase1_limitation: Optional[str] = None
    nodes: list[GraphNodeResponse]
    edges: list[GraphEdgeResponse]
