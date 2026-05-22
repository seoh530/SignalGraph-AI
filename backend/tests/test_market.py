def test_get_market_snapshots_returns_seeded_snapshots(client):
    response = client.get("/market-snapshots")

    assert response.status_code == 200
    snapshots = response.json()
    assert snapshots
    assert "daily_change_percent" in snapshots[0]
    assert any(snapshot["ticker"] == "SMCI" for snapshot in snapshots)


def test_get_top_movers_returns_sorted_by_absolute_daily_move(client):
    response = client.get("/market-snapshots/top-movers", params={"limit": 20})

    assert response.status_code == 200
    movers = response.json()
    assert movers
    moves = [abs(mover["daily_change_percent"] or 0) for mover in movers]
    assert moves == sorted(moves, reverse=True)


def test_get_top_movers_includes_new_seeded_high_movers(client):
    response = client.get("/market-snapshots/top-movers", params={"limit": 10})

    assert response.status_code == 200
    tickers = {mover["ticker"] for mover in response.json()}
    assert tickers.intersection({"HPE", "GFS", "WDC", "TSLA"})


def test_get_top_movers_supports_snapshot_date(client):
    snapshots_response = client.get("/market-snapshots")
    snapshot_date = snapshots_response.json()[0]["snapshot_date"]

    response = client.get(
        "/market-snapshots/top-movers",
        params={"snapshot_date": snapshot_date, "limit": 5},
    )

    assert response.status_code == 200
    assert all(mover["snapshot_date"] <= snapshot_date for mover in response.json())
