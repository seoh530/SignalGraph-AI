def test_get_watchlist_returns_list(client):
    response = client.get("/watchlist")

    assert response.status_code == 200
    assert isinstance(response.json(), list)


def test_post_watchlist_adds_seeded_company(client):
    client.delete("/watchlist/NVDA")
    response = client.post(
        "/watchlist",
        json={
            "ticker": "NVDA",
            "priority": 1,
            "notes": "Core AI infrastructure watchlist company",
        },
    )

    assert response.status_code == 201
    item = response.json()
    assert item["ticker"] == "NVDA"
    assert item["daily_change_percent"] is not None


def test_patch_watchlist_updates_priority_and_notes(client):
    client.delete("/watchlist/AMD")
    client.post("/watchlist", json={"ticker": "AMD", "priority": 3, "notes": "Initial"})

    response = client.patch(
        "/watchlist/AMD",
        json={"priority": 2, "notes": "Updated note"},
    )

    assert response.status_code == 200
    item = response.json()
    assert item["priority"] == 2
    assert item["notes"] == "Updated note"


def test_delete_watchlist_removes_item(client):
    client.delete("/watchlist/SMCI")
    client.post("/watchlist", json={"ticker": "SMCI", "priority": 2})

    response = client.delete("/watchlist/SMCI")

    assert response.status_code == 204
    list_response = client.get("/watchlist")
    assert all(item["ticker"] != "SMCI" for item in list_response.json())


def test_post_watchlist_invalid_ticker_returns_404(client):
    response = client.post("/watchlist", json={"ticker": "INVALID"})

    assert response.status_code == 404


def test_post_watchlist_duplicate_ticker_returns_conflict(client):
    client.delete("/watchlist/AAPL")
    first_response = client.post("/watchlist", json={"ticker": "AAPL"})
    second_response = client.post("/watchlist", json={"ticker": "AAPL"})

    assert first_response.status_code == 201
    assert second_response.status_code == 409
