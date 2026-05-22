from datetime import date, timedelta


def test_graph_depth_one_returns_nodes_and_edges(client):
    response = client.get("/graph/NVDA", params={"depth": 1})

    assert response.status_code == 200
    graph = response.json()
    assert graph["root"]["ticker"] == "NVDA"
    assert graph["nodes"]
    assert graph["edges"]


def test_graph_edges_include_required_relationship_fields(client):
    response = client.get("/graph/NVDA", params={"depth": 1})

    assert response.status_code == 200
    edge = response.json()["edges"][0]
    assert "structural_weight" in edge
    assert "market_attention_score" in edge
    assert "relationship_category" in edge
    assert "sub_type" in edge


def test_graph_smci_returns_nvidia_ai_server_relationship(client):
    response = client.get("/graph/SMCI", params={"depth": 1})

    assert response.status_code == 200
    graph = response.json()
    assert graph["root"]["ticker"] == "SMCI"
    assert any(node["ticker"] == "NVDA" for node in graph["nodes"])
    assert any(edge["sub_type"] == "ai_server_partner" for edge in graph["edges"])


def test_graph_aapl_returns_tsmc_foundry_relationship(client):
    response = client.get("/graph/AAPL", params={"depth": 1})

    assert response.status_code == 200
    graph = response.json()
    assert graph["root"]["ticker"] == "AAPL"
    assert any(node["ticker"] == "TSM" for node in graph["nodes"])
    assert any(edge["sub_type"] == "foundry_partner" for edge in graph["edges"])


def test_graph_returns_date_aware_attention_values(client):
    snapshot_date = (date.today() - timedelta(days=6)).isoformat()
    response = client.get(
        "/graph/NVDA",
        params={"depth": 1, "snapshot_date": snapshot_date},
    )

    assert response.status_code == 200
    graph = response.json()
    assert graph["snapshot_date"] == snapshot_date
    assert any(edge["market_attention_score"] is not None for edge in graph["edges"])


def test_graph_depth_two_returns_phase_one_limitation(client):
    response = client.get("/graph/NVDA", params={"depth": 2})

    assert response.status_code == 200
    graph = response.json()
    assert graph["depth"] == 1
    assert graph["phase1_limitation"] is not None
    assert graph["nodes"]
    assert graph["edges"]
