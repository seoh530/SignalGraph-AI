from typing import Optional

from app.utils.helpers import clamp


def calculate_relationship_score(
    structural_weight: float,
    market_attention_score: float,
    is_watchlisted: bool = False,
    daily_change_percent: Optional[float] = None,
) -> float:
    """Calculate a deterministic relationship score for Phase 1 graph nodes."""
    score = (structural_weight * 70) + (market_attention_score * 20)
    if is_watchlisted:
        score += 5
    if daily_change_percent and abs(daily_change_percent) > 3:
        score += 5
    return round(clamp(score, 0, 100), 4)
