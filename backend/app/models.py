from datetime import datetime

from sqlalchemy import (
    JSON,
    Boolean,
    CheckConstraint,
    Column,
    Date,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import relationship

from app.database import Base


class TimestampMixin:
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        nullable=False,
    )


# TODO: generalize to Entity
class Company(TimestampMixin, Base):
    __tablename__ = "companies"

    id = Column(Integer, primary_key=True)
    name = Column(String, nullable=False)
    ticker = Column(String, unique=True, index=True, nullable=False)
    sector = Column(String, nullable=True)
    industry = Column(String, nullable=True)
    description = Column(Text, nullable=True)

    themes = relationship("CompanyThemeMap", back_populates="company")
    market_snapshots = relationship("MarketSnapshot", back_populates="company")
    news_mappings = relationship("NewsCompanyMap", back_populates="company")
    watchlist_items = relationship("Watchlist", back_populates="company")
    source_relationships = relationship(
        "Relationship",
        back_populates="source_company",
        foreign_keys="Relationship.source_company_id",
    )
    target_relationships = relationship(
        "Relationship",
        back_populates="target_company",
        foreign_keys="Relationship.target_company_id",
    )


class Theme(TimestampMixin, Base):
    __tablename__ = "themes"

    id = Column(Integer, primary_key=True)
    name = Column(String, unique=True, nullable=False)
    description = Column(Text, nullable=True)

    companies = relationship("CompanyThemeMap", back_populates="theme")


class CompanyThemeMap(Base):
    __tablename__ = "company_theme_map"
    __table_args__ = (UniqueConstraint("company_id", "theme_id"),)

    id = Column(Integer, primary_key=True)
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=False)
    theme_id = Column(Integer, ForeignKey("themes.id"), nullable=False)

    company = relationship("Company", back_populates="themes")
    theme = relationship("Theme", back_populates="companies")


class Relationship(TimestampMixin, Base):
    __tablename__ = "relationships"
    __table_args__ = (
        CheckConstraint(
            "relationship_category IN "
            "('STRUCTURAL', 'BUSINESS', 'SUPPLY_CHAIN', 'COMPETITIVE', 'THEMATIC', 'DERIVED')",
            name="ck_relationship_category",
        ),
        CheckConstraint(
            "directionality IN ('source_to_target', 'target_to_source', 'bidirectional')",
            name="ck_relationship_directionality",
        ),
        CheckConstraint(
            "source_type IN "
            "('curated', 'mock', 'future_external_source', 'future_llm_candidate')",
            name="ck_relationship_source_type",
        ),
        CheckConstraint(
            "structural_weight >= 0.0 AND structural_weight <= 1.0",
            name="ck_relationship_structural_weight",
        ),
        CheckConstraint(
            "confidence_score >= 0.0 AND confidence_score <= 1.0",
            name="ck_relationship_confidence_score",
        ),
    )

    id = Column(Integer, primary_key=True)
    source_company_id = Column(Integer, ForeignKey("companies.id"), nullable=False)
    target_company_id = Column(Integer, ForeignKey("companies.id"), nullable=False)
    relationship_category = Column(String, nullable=False)
    sub_type = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    structural_weight = Column(Float, default=0.5, nullable=False)
    directionality = Column(String, default="source_to_target", nullable=False)
    confidence_score = Column(Float, default=0.8, nullable=False)
    source_type = Column(String, default="curated", nullable=False)
    source_name = Column(String, nullable=True)
    source_url = Column(String, nullable=True)
    is_curated = Column(Boolean, default=False, nullable=False)
    is_verified = Column(Boolean, default=False, nullable=False)

    source_company = relationship(
        "Company",
        back_populates="source_relationships",
        foreign_keys=[source_company_id],
    )
    target_company = relationship(
        "Company",
        back_populates="target_relationships",
        foreign_keys=[target_company_id],
    )
    attention_snapshots = relationship(
        "RelationshipAttentionSnapshot",
        back_populates="relationship",
        cascade="all, delete-orphan",
    )


class RelationshipAttentionSnapshot(Base):
    __tablename__ = "relationship_attention_snapshots"
    __table_args__ = (
        CheckConstraint(
            "market_attention_score >= 0.0 AND market_attention_score <= 1.0",
            name="ck_attention_market_attention_score",
        ),
        CheckConstraint(
            "attention_trigger IN "
            "('earnings', 'product_launch', 'supply_constraint', 'regulatory_news', "
            "'capex_commentary', 'major_customer_news', 'none')",
            name="ck_attention_trigger",
        ),
        UniqueConstraint("relationship_id", "snapshot_date"),
    )

    id = Column(Integer, primary_key=True)
    relationship_id = Column(Integer, ForeignKey("relationships.id"), nullable=False)
    snapshot_date = Column(Date, nullable=False)
    market_attention_score = Column(Float, nullable=False)
    attention_trigger = Column(String, nullable=True)
    trigger_summary = Column(String, nullable=True)
    news_count = Column(Integer, nullable=True)
    event_count = Column(Integer, nullable=True)
    co_movement_score = Column(Float, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    relationship = relationship("Relationship", back_populates="attention_snapshots")


class MarketSnapshot(Base):
    __tablename__ = "market_snapshots"
    __table_args__ = (UniqueConstraint("company_id", "snapshot_date"),)

    id = Column(Integer, primary_key=True)
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=False)
    snapshot_date = Column(Date, nullable=False)
    daily_change_percent = Column(Float, nullable=True)
    five_day_change_percent = Column(Float, nullable=True)
    thirty_day_change_percent = Column(Float, nullable=True)
    volume_change_percent = Column(Float, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    company = relationship("Company", back_populates="market_snapshots")


class NewsItem(Base):
    __tablename__ = "news_items"

    id = Column(Integer, primary_key=True)
    title = Column(String, nullable=False)
    source = Column(String, nullable=True)
    url = Column(String, nullable=True)
    published_at = Column(DateTime, nullable=True)
    summary = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    company_mappings = relationship("NewsCompanyMap", back_populates="news_item")


class NewsCompanyMap(Base):
    __tablename__ = "news_company_map"
    __table_args__ = (UniqueConstraint("news_item_id", "company_id"),)

    id = Column(Integer, primary_key=True)
    news_item_id = Column(Integer, ForeignKey("news_items.id"), nullable=False)
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=False)
    relevance_score = Column(Float, nullable=True)

    news_item = relationship("NewsItem", back_populates="company_mappings")
    company = relationship("Company", back_populates="news_mappings")


class Watchlist(TimestampMixin, Base):
    __tablename__ = "watchlist"

    id = Column(Integer, primary_key=True)
    company_id = Column(Integer, ForeignKey("companies.id"), nullable=False)
    priority = Column(Integer, nullable=True)
    notes = Column(Text, nullable=True)

    company = relationship("Company", back_populates="watchlist_items")


class DailyBrief(Base):
    __tablename__ = "daily_briefs"
    __table_args__ = (UniqueConstraint("brief_date"),)

    id = Column(Integer, primary_key=True)
    brief_date = Column(Date, nullable=False)
    title = Column(String, nullable=False)
    summary = Column(Text, nullable=True)
    content_json = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
