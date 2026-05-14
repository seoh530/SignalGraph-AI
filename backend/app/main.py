from fastapi import FastAPI

from app.api import (
    routes_companies,
    routes_graph,
    routes_health,
    routes_relationships,
)


def create_app() -> FastAPI:
    app = FastAPI(title="SignalGraph AI", version="0.1.0")
    app.include_router(routes_health.router)
    app.include_router(routes_companies.router)
    app.include_router(routes_relationships.router)
    app.include_router(routes_graph.router)
    return app


app = create_app()
