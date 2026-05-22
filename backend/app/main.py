from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import (
    routes_companies,
    routes_graph,
    routes_health,
    routes_market,
    routes_relationships,
    routes_watchlist,
)


def create_app() -> FastAPI:
    app = FastAPI(title="SignalGraph AI", version="0.1.0")
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            "http://localhost:5174",
            "http://127.0.0.1:5174",
            "http://localhost:5175",
            "http://127.0.0.1:5175",
            "http://localhost:5176",
            "http://127.0.0.1:5176",
        ],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    app.include_router(routes_health.router)
    app.include_router(routes_companies.router)
    app.include_router(routes_relationships.router)
    app.include_router(routes_graph.router)
    app.include_router(routes_watchlist.router)
    app.include_router(routes_market.router)
    return app


app = create_app()
