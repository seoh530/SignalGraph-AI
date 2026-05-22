def test_get_companies_returns_seeded_companies(client):
    response = client.get("/companies")

    assert response.status_code == 200
    companies = response.json()
    assert len(companies) >= 30
    assert any(company["ticker"] == "NVDA" for company in companies)


def test_get_company_nvda_returns_nvidia(client):
    response = client.get("/companies/NVDA")

    assert response.status_code == 200
    assert response.json()["name"] == "NVIDIA"


def test_get_company_smci_returns_super_micro(client):
    response = client.get("/companies/SMCI")

    assert response.status_code == 200
    assert response.json()["name"] == "Super Micro Computer"


def test_get_company_aapl_returns_apple(client):
    response = client.get("/companies/AAPL")

    assert response.status_code == 200
    assert response.json()["name"] == "Apple"


def test_get_company_orcl_returns_oracle(client):
    response = client.get("/companies/ORCL")

    assert response.status_code == 200
    assert response.json()["name"] == "Oracle"


def test_get_company_invalid_returns_404(client):
    response = client.get("/companies/INVALID")

    assert response.status_code == 404


def test_get_company_relationships_includes_category_and_sub_type(client):
    response = client.get("/companies/NVDA/relationships")

    assert response.status_code == 200
    relationships = response.json()
    assert relationships
    assert "relationship_category" in relationships[0]
    assert "sub_type" in relationships[0]
    assert "counterparty" in relationships[0]


def test_get_company_market_snapshot_returns_latest_snapshot(client):
    response = client.get("/companies/NVDA/market-snapshot")

    assert response.status_code == 200
    snapshot = response.json()
    assert snapshot["company_id"] is not None
    assert "daily_change_percent" in snapshot
