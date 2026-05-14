from datetime import date, timedelta


def test_get_relationships_returns_structural_weight(client):
    response = client.get("/relationships")

    assert response.status_code == 200
    relationships = response.json()
    assert relationships
    assert "structural_weight" in relationships[0]


def test_get_relationship_by_id_returns_single_relationship(client):
    relationship_id = _first_relationship_id(client)
    response = client.get(f"/relationships/{relationship_id}")

    assert response.status_code == 200
    assert response.json()["id"] == relationship_id


def test_get_relationship_attention_returns_snapshots(client):
    relationship_id = _first_relationship_id(client)
    response = client.get(f"/relationships/{relationship_id}/attention")

    assert response.status_code == 200
    snapshots = response.json()
    assert snapshots
    assert "market_attention_score" in snapshots[0]


def test_get_relationship_attention_returns_date_aware_result(client):
    relationship_id = _first_relationship_id(client)
    snapshot_date = (date.today() - timedelta(days=6)).isoformat()
    response = client.get(
        f"/relationships/{relationship_id}/attention",
        params={"snapshot_date": snapshot_date},
    )

    assert response.status_code == 200
    snapshot = response.json()
    assert snapshot["relationship_id"] == relationship_id
    assert snapshot["snapshot_date"] <= snapshot_date
    assert snapshot["market_attention_score"] is not None


def _first_relationship_id(client) -> int:
    response = client.get("/relationships")
    assert response.status_code == 200
    return response.json()[0]["id"]
