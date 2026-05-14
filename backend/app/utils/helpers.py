from typing import Optional


def normalize_ticker(ticker: str) -> str:
    """Normalize ticker symbols for lookup and response consistency."""
    return ticker.strip().upper()


def clamp(value: float, minimum: float = 0.0, maximum: float = 100.0) -> float:
    """Clamp a numeric value to an inclusive range."""
    return max(minimum, min(maximum, value))


def format_relationship_label(sub_type: str) -> str:
    """Convert a relationship subtype into a readable graph edge label."""
    return sub_type.replace("_", " ").title()


def optional_float(value: Optional[float]) -> Optional[float]:
    """Round float values for stable API responses while preserving nulls."""
    if value is None:
        return None
    return round(float(value), 4)
