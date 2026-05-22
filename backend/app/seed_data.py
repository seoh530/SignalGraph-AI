from __future__ import annotations

import sys
from datetime import date, datetime, timedelta
from pathlib import Path
from typing import Optional

if __package__ is None or __package__ == "":
    sys.path.append(str(Path(__file__).resolve().parents[1]))

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import Base, SessionLocal, engine
from app.models import (
    Company,
    CompanyThemeMap,
    MarketSnapshot,
    Relationship,
    RelationshipAttentionSnapshot,
    Theme,
)


COMPANIES = [
    ("NVIDIA", "NVDA", "Technology", "Semiconductors"),
    ("AMD", "AMD", "Technology", "Semiconductors"),
    ("Apple", "AAPL", "Technology", "Consumer Electronics"),
    ("Oracle", "ORCL", "Technology", "Cloud Infrastructure"),
    ("Salesforce", "CRM", "Technology", "Enterprise Software"),
    ("Super Micro Computer", "SMCI", "Technology", "AI Servers"),
    ("Dell Technologies", "DELL", "Technology", "AI Servers"),
    ("Hewlett Packard Enterprise", "HPE", "Technology", "AI Servers"),
    ("SK Hynix", "000660", "Technology", "Memory"),
    ("Micron", "MU", "Technology", "Memory"),
    ("Samsung Electronics", "005930", "Technology", "Semiconductors"),
    ("TSMC", "TSM", "Technology", "Foundry"),
    ("Samsung Foundry", "SAMSF", "Technology", "Foundry"),
    ("Intel", "INTC", "Technology", "Semiconductors"),
    ("Qualcomm", "QCOM", "Technology", "Semiconductors"),
    ("Marvell Technology", "MRVL", "Technology", "Networking Semiconductors"),
    ("Arm Holdings", "ARM", "Technology", "Semiconductor IP"),
    ("GlobalFoundries", "GFS", "Technology", "Foundry"),
    ("United Microelectronics", "UMC", "Technology", "Foundry"),
    ("ASML", "ASML", "Technology", "Semiconductor Equipment"),
    ("Applied Materials", "AMAT", "Technology", "Semiconductor Equipment"),
    ("Lam Research", "LRCX", "Technology", "Semiconductor Equipment"),
    ("KLA Corporation", "KLAC", "Technology", "Semiconductor Equipment"),
    ("Tokyo Electron", "TOELY", "Technology", "Semiconductor Equipment"),
    ("Synopsys", "SNPS", "Technology", "EDA Software"),
    ("Cadence Design Systems", "CDNS", "Technology", "EDA Software"),
    ("Western Digital", "WDC", "Technology", "Storage"),
    ("Seagate Technology", "STX", "Technology", "Storage"),
    ("Broadcom", "AVGO", "Technology", "Networking Semiconductors"),
    ("Arista Networks", "ANET", "Technology", "Data Center Networking"),
    ("Cisco Systems", "CSCO", "Technology", "Data Center Networking"),
    ("Juniper Networks", "JNPR", "Technology", "Data Center Networking"),
    ("Vertiv", "VRT", "Industrials", "Data Center Infrastructure"),
    ("Eaton", "ETN", "Industrials", "Power Management"),
    ("Schneider Electric", "SBGSY", "Industrials", "Power Management"),
    ("ABB", "ABBNY", "Industrials", "Power Management"),
    ("Microsoft", "MSFT", "Technology", "Cloud"),
    ("Amazon", "AMZN", "Technology", "Cloud"),
    ("Google", "GOOGL", "Technology", "Cloud"),
    ("Meta", "META", "Technology", "Cloud"),
    ("Tesla", "TSLA", "Consumer Cyclical", "Electric Vehicles and AI"),
    ("Palantir", "PLTR", "Technology", "AI Software"),
]

THEMES = [
    "AI Infrastructure",
    "Semiconductor",
    "Data Center",
    "HBM Memory",
    "Advanced Foundry",
    "Cloud Capex",
    "Data Center Power and Cooling",
    "Data Center Networking",
    "Cloud Infrastructure",
    "Semiconductor Equipment / EDA",
    "Memory / HBM",
]

COMPANY_THEME_MAPPINGS = {
    "NVDA": ["AI Infrastructure", "Semiconductor"],
    "AMD": ["AI Infrastructure", "Semiconductor"],
    "AAPL": ["Advanced Foundry", "AI Infrastructure"],
    "ORCL": ["Cloud Capex", "Cloud Infrastructure", "AI Infrastructure"],
    "CRM": ["AI Infrastructure", "Cloud Infrastructure"],
    "SMCI": ["AI Infrastructure", "Data Center"],
    "DELL": ["AI Infrastructure", "Data Center"],
    "HPE": ["AI Infrastructure", "Data Center"],
    "TSM": ["Advanced Foundry", "Semiconductor"],
    "SAMSF": ["Advanced Foundry", "Semiconductor"],
    "INTC": ["Semiconductor"],
    "QCOM": ["Semiconductor", "AI Infrastructure"],
    "MRVL": ["Data Center Networking", "Semiconductor"],
    "ARM": ["Semiconductor"],
    "GFS": ["Advanced Foundry", "Semiconductor"],
    "UMC": ["Advanced Foundry", "Semiconductor"],
    "ASML": ["Semiconductor"],
    "AMAT": ["Semiconductor"],
    "LRCX": ["Semiconductor"],
    "KLAC": ["Semiconductor", "Semiconductor Equipment / EDA"],
    "TOELY": ["Semiconductor", "Semiconductor Equipment / EDA"],
    "SNPS": ["Semiconductor", "Semiconductor Equipment / EDA"],
    "CDNS": ["Semiconductor", "Semiconductor Equipment / EDA"],
    "000660": ["HBM Memory", "Semiconductor"],
    "MU": ["HBM Memory", "Semiconductor"],
    "005930": ["HBM Memory", "Semiconductor"],
    "WDC": ["Memory / HBM", "Data Center"],
    "STX": ["Memory / HBM", "Data Center"],
    "AVGO": ["Data Center Networking", "AI Infrastructure"],
    "ANET": ["Data Center Networking"],
    "CSCO": ["Data Center Networking"],
    "JNPR": ["Data Center Networking"],
    "VRT": ["Data Center", "Data Center Power and Cooling"],
    "ETN": ["Data Center Power and Cooling"],
    "SBGSY": ["Data Center Power and Cooling"],
    "ABBNY": ["Data Center Power and Cooling"],
    "MSFT": ["Cloud Capex", "AI Infrastructure"],
    "AMZN": ["Cloud Capex", "AI Infrastructure"],
    "GOOGL": ["Cloud Capex", "AI Infrastructure"],
    "META": ["Cloud Capex", "AI Infrastructure"],
    "TSLA": ["AI Infrastructure"],
    "PLTR": ["AI Infrastructure"],
}

RELATIONSHIPS = [
    ("NVDA", "TSM", "SUPPLY_CHAIN", "foundry_partner", 0.95, "source_to_target", True, True, "curated"),
    ("NVDA", "000660", "SUPPLY_CHAIN", "memory_supplier", 0.90, "source_to_target", True, True, "curated"),
    ("NVDA", "MU", "SUPPLY_CHAIN", "memory_supplier", 0.75, "source_to_target", True, True, "curated"),
    ("NVDA", "005930", "SUPPLY_CHAIN", "memory_supplier", 0.70, "source_to_target", True, True, "curated"),
    ("AMD", "TSM", "SUPPLY_CHAIN", "foundry_partner", 0.90, "source_to_target", True, True, "curated"),
    ("ASML", "TSM", "SUPPLY_CHAIN", "lithography_equipment_supplier", 0.95, "source_to_target", True, True, "curated"),
    ("ASML", "SAMSF", "SUPPLY_CHAIN", "lithography_equipment_supplier", 0.90, "source_to_target", True, True, "curated"),
    ("AMAT", "TSM", "SUPPLY_CHAIN", "semiconductor_equipment_supplier", 0.80, "source_to_target", True, True, "curated"),
    ("LRCX", "000660", "SUPPLY_CHAIN", "semiconductor_equipment_supplier", 0.75, "source_to_target", True, True, "curated"),
    ("AAPL", "TSM", "SUPPLY_CHAIN", "foundry_partner", 0.92, "source_to_target", True, True, "curated"),
    ("QCOM", "TSM", "SUPPLY_CHAIN", "foundry_partner", 0.88, "source_to_target", True, True, "curated"),
    ("MRVL", "TSM", "SUPPLY_CHAIN", "foundry_partner", 0.80, "source_to_target", True, True, "curated"),
    ("ARM", "NVDA", "SUPPLY_CHAIN", "technology_ip_dependency", 0.68, "source_to_target", True, True, "curated"),
    ("ARM", "QCOM", "SUPPLY_CHAIN", "technology_ip_dependency", 0.86, "source_to_target", True, True, "curated"),
    ("SNPS", "NVDA", "SUPPLY_CHAIN", "eda_software_supplier", 0.68, "source_to_target", True, True, "curated"),
    ("SNPS", "AMD", "SUPPLY_CHAIN", "eda_software_supplier", 0.66, "source_to_target", True, True, "curated"),
    ("SNPS", "INTC", "SUPPLY_CHAIN", "eda_software_supplier", 0.62, "source_to_target", True, True, "curated"),
    ("CDNS", "NVDA", "SUPPLY_CHAIN", "eda_software_supplier", 0.66, "source_to_target", True, True, "curated"),
    ("CDNS", "AMD", "SUPPLY_CHAIN", "eda_software_supplier", 0.64, "source_to_target", True, True, "curated"),
    ("CDNS", "QCOM", "SUPPLY_CHAIN", "eda_software_supplier", 0.65, "source_to_target", True, True, "curated"),
    ("KLAC", "TSM", "SUPPLY_CHAIN", "semiconductor_process_control_supplier", 0.76, "source_to_target", True, True, "curated"),
    ("TOELY", "TSM", "SUPPLY_CHAIN", "semiconductor_equipment_supplier", 0.74, "source_to_target", True, True, "curated"),
    ("MSFT", "NVDA", "BUSINESS", "cloud_customer", 0.85, "source_to_target", True, True, "curated"),
    ("AMZN", "NVDA", "BUSINESS", "cloud_customer", 0.85, "source_to_target", True, True, "curated"),
    ("GOOGL", "NVDA", "BUSINESS", "cloud_customer", 0.80, "source_to_target", True, True, "curated"),
    ("META", "NVDA", "BUSINESS", "cloud_customer", 0.80, "source_to_target", True, True, "curated"),
    ("ORCL", "NVDA", "BUSINESS", "cloud_customer", 0.76, "source_to_target", True, True, "curated"),
    ("DELL", "NVDA", "BUSINESS", "ai_server_partner", 0.82, "source_to_target", True, True, "curated"),
    ("SMCI", "NVDA", "BUSINESS", "ai_server_partner", 0.84, "source_to_target", True, True, "curated"),
    ("HPE", "NVDA", "BUSINESS", "ai_server_partner", 0.74, "source_to_target", True, True, "curated"),
    ("MSFT", "AMD", "BUSINESS", "cloud_customer", 0.70, "source_to_target", True, True, "curated"),
    ("AMZN", "AMD", "BUSINESS", "cloud_customer", 0.65, "source_to_target", True, True, "curated"),
    ("NVDA", "AMD", "COMPETITIVE", "ai_accelerator_competitor", 0.90, "bidirectional", True, True, "curated"),
    ("NVDA", "INTC", "COMPETITIVE", "semiconductor_competitor", 0.75, "bidirectional", True, True, "curated"),
    ("NVDA", "QCOM", "COMPETITIVE", "ai_edge_chip_competitor", 0.62, "bidirectional", True, True, "curated"),
    ("AVGO", "MRVL", "COMPETITIVE", "networking_semiconductor_competitor", 0.70, "bidirectional", True, True, "curated"),
    ("ANET", "CSCO", "COMPETITIVE", "data_center_networking_competitor", 0.78, "bidirectional", True, True, "curated"),
    ("CSCO", "JNPR", "COMPETITIVE", "data_center_networking_competitor", 0.70, "bidirectional", True, True, "curated"),
    ("GFS", "UMC", "COMPETITIVE", "mature_node_foundry_competitor", 0.58, "bidirectional", True, True, "curated"),
    ("CRM", "NVDA", "THEMATIC", "enterprise_ai_platform_theme", 0.36, "bidirectional", True, False, "curated"),
    ("TSLA", "NVDA", "THEMATIC", "ai_compute_theme", 0.40, "bidirectional", True, False, "curated"),
    ("PLTR", "NVDA", "THEMATIC", "ai_infrastructure_theme", 0.34, "bidirectional", True, False, "curated"),
    ("SBGSY", "VRT", "THEMATIC", "data_center_power_and_cooling_theme", 0.44, "bidirectional", True, False, "curated"),
    ("ABBNY", "ETN", "THEMATIC", "data_center_power_and_cooling_theme", 0.42, "bidirectional", True, False, "curated"),
    ("VRT", "NVDA", "DERIVED", "news_co_mentioned", 0.30, "source_to_target", False, False, "mock"),
    ("ETN", "NVDA", "DERIVED", "news_co_mentioned", 0.25, "source_to_target", False, False, "mock"),
    ("WDC", "NVDA", "DERIVED", "mock_data_center_storage_signal", 0.24, "source_to_target", False, False, "mock"),
    ("STX", "NVDA", "DERIVED", "mock_data_center_storage_signal", 0.22, "source_to_target", False, False, "mock"),
]

ATTENTION_SCENARIOS = [
    ("NVDA", "TSM", "foundry_partner", -14, 0.42, "none", None),
    ("NVDA", "TSM", "foundry_partner", -7, 0.88, "supply_constraint", "Mock: Advanced node supply tightening reported"),
    ("NVDA", "TSM", "foundry_partner", 0, 0.72, "product_launch", "Mock: Next-gen GPU production ramp commentary"),
    ("MSFT", "NVDA", "cloud_customer", -14, 0.35, "none", None),
    ("MSFT", "NVDA", "cloud_customer", -7, 0.91, "capex_commentary", "Mock: Hyperscaler capex increase guidance"),
    ("MSFT", "NVDA", "cloud_customer", 0, 0.60, "none", None),
    ("VRT", "NVDA", "news_co_mentioned", -7, 0.78, "major_customer_news", "Mock: Data center power demand surge co-mentioned"),
    ("VRT", "NVDA", "news_co_mentioned", 0, 0.20, "none", None),
    ("SMCI", "NVDA", "ai_server_partner", -7, 0.86, "major_customer_news", "Mock: AI server demand commentary elevated attention"),
    ("SMCI", "NVDA", "ai_server_partner", 0, 0.74, "capex_commentary", "Mock: AI server platform activity remained visible"),
    ("ORCL", "NVDA", "cloud_customer", -7, 0.81, "capex_commentary", "Mock: Cloud infrastructure spending commentary"),
    ("ORCL", "NVDA", "cloud_customer", 0, 0.56, "none", None),
    ("AAPL", "TSM", "foundry_partner", -7, 0.70, "product_launch", "Mock: Advanced foundry demand attention"),
    ("AAPL", "TSM", "foundry_partner", 0, 0.38, "none", None),
    ("NVDA", "AMD", "ai_accelerator_competitor", -7, 0.84, "product_launch", "Mock: Accelerator roadmap comparison attention"),
    ("NVDA", "AMD", "ai_accelerator_competitor", 0, 0.68, "none", None),
    ("SNPS", "NVDA", "eda_software_supplier", 0, 0.47, "none", None),
    ("WDC", "NVDA", "mock_data_center_storage_signal", 0, 0.77, "major_customer_news", "Mock: Storage demand co-mentioned with AI infrastructure"),
]
MARKET_SNAPSHOT_TICKERS = [ticker for _, ticker, _, _ in COMPANIES]


def seed_database(db: Session) -> None:
    """Seed deterministic Phase 1 data, skipping records that already exist."""
    seed_companies(db)
    print("Seeded companies.")

    seed_themes(db)
    print("Seeded themes.")

    seed_company_theme_mappings(db)
    print("Seeded company-theme mappings.")

    seed_relationships(db)
    # STRUCTURAL: No seeded data in Phase 1. Model supports it for future use.
    print("Seeded relationships.")

    seed_attention_snapshots(db)
    print("Seeded relationship attention snapshots.")

    seed_market_snapshots(db)
    print("Seeded market snapshots.")

    db.commit()
    print("Phase 1 seed data complete.")


def seed_companies(db: Session) -> None:
    for name, ticker, sector, industry in COMPANIES:
        existing = db.execute(
            select(Company).where(Company.ticker == ticker)
        ).scalars().first()
        if existing:
            continue
        db.add(
            Company(
                name=name,
                ticker=ticker,
                sector=sector,
                industry=industry,
                description=f"{name} is included in the SignalGraph AI Phase 1 market intelligence dataset.",
            )
        )
    db.flush()


def seed_themes(db: Session) -> None:
    for name in THEMES:
        existing = db.execute(select(Theme).where(Theme.name == name)).scalars().first()
        if existing:
            continue
        db.add(Theme(name=name, description=f"Phase 1 theme: {name}."))
    db.flush()


def seed_company_theme_mappings(db: Session) -> None:
    companies = _companies_by_ticker(db)
    themes = _themes_by_name(db)

    for ticker, theme_names in COMPANY_THEME_MAPPINGS.items():
        company = companies[ticker]
        for theme_name in theme_names:
            theme = themes[theme_name]
            existing = db.execute(
                select(CompanyThemeMap).where(
                    CompanyThemeMap.company_id == company.id,
                    CompanyThemeMap.theme_id == theme.id,
                )
            ).scalars().first()
            if existing:
                continue
            db.add(CompanyThemeMap(company_id=company.id, theme_id=theme.id))
    db.flush()


def seed_relationships(db: Session) -> None:
    companies = _companies_by_ticker(db)

    for (
        source_ticker,
        target_ticker,
        category,
        sub_type,
        structural_weight,
        directionality,
        is_curated,
        is_verified,
        source_type,
    ) in RELATIONSHIPS:
        source = companies[source_ticker]
        target = companies[target_ticker]
        existing = _find_relationship(db, source.id, target.id, sub_type)
        if existing:
            continue
        db.add(
            Relationship(
                source_company_id=source.id,
                target_company_id=target.id,
                relationship_category=category,
                sub_type=sub_type,
                description=_relationship_description(source.name, target.name, sub_type),
                structural_weight=structural_weight,
                directionality=directionality,
                confidence_score=structural_weight,
                source_type=source_type,
                source_name="SignalGraph AI Phase 1 seed data",
                is_curated=is_curated,
                is_verified=is_verified,
            )
        )
    db.flush()


def seed_attention_snapshots(db: Session) -> None:
    today = date.today()
    companies = _companies_by_ticker(db)

    for source_ticker, target_ticker, sub_type, offset, score, trigger, summary in ATTENTION_SCENARIOS:
        relationship = _find_relationship(
            db,
            companies[source_ticker].id,
            companies[target_ticker].id,
            sub_type,
        )
        if relationship is None:
            continue

        snapshot_date = today + timedelta(days=offset)
        existing = db.execute(
            select(RelationshipAttentionSnapshot).where(
                RelationshipAttentionSnapshot.relationship_id == relationship.id,
                RelationshipAttentionSnapshot.snapshot_date == snapshot_date,
            )
        ).scalars().first()
        if existing:
            continue

        db.add(
            RelationshipAttentionSnapshot(
                relationship_id=relationship.id,
                snapshot_date=snapshot_date,
                market_attention_score=score,
                attention_trigger=trigger,
                trigger_summary=summary,
                news_count=1 if trigger != "none" else 0,
                event_count=1 if trigger != "none" else 0,
                co_movement_score=round(score * 0.6, 4),
            )
        )
    db.flush()


def seed_market_snapshots(db: Session) -> None:
    today = date.today()
    companies = _companies_by_ticker(db)

    for ticker_index, ticker in enumerate(MARKET_SNAPSHOT_TICKERS):
        company = companies[ticker]
        for day_offset in range(0, 8):
            snapshot_date = today - timedelta(days=day_offset)
            existing = db.execute(
                select(MarketSnapshot).where(
                    MarketSnapshot.company_id == company.id,
                    MarketSnapshot.snapshot_date == snapshot_date,
                )
            ).scalars().first()
            if existing:
                continue

            daily_change = round((((ticker_index + 2) * (day_offset + 1)) % 10) - 5 + 0.4, 2)
            db.add(
                MarketSnapshot(
                    company_id=company.id,
                    snapshot_date=snapshot_date,
                    daily_change_percent=daily_change,
                    five_day_change_percent=round(daily_change * 1.7, 2),
                    thirty_day_change_percent=round(daily_change * 3.2, 2),
                    volume_change_percent=round(8.0 + ticker_index * 2.5 - day_offset, 2),
                )
            )
    db.flush()


def _companies_by_ticker(db: Session) -> dict[str, Company]:
    return {company.ticker: company for company in db.execute(select(Company)).scalars()}


def _themes_by_name(db: Session) -> dict[str, Theme]:
    return {theme.name: theme for theme in db.execute(select(Theme)).scalars()}


def _find_relationship(
    db: Session,
    source_company_id: int,
    target_company_id: int,
    sub_type: str,
) -> Optional[Relationship]:
    return db.execute(
        select(Relationship).where(
            Relationship.source_company_id == source_company_id,
            Relationship.target_company_id == target_company_id,
            Relationship.sub_type == sub_type,
        )
    ).scalars().first()


def _relationship_description(source_name: str, target_name: str, sub_type: str) -> str:
    readable_sub_type = sub_type.replace("_", " ")
    return f"{source_name} is linked to {target_name} through {readable_sub_type} context."


def main() -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()


if __name__ == "__main__":
    main()
