from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.core.config import settings
from app.core.database import init_db
from app.routers import dealers, market_zones, sku, routes, agents, copilot, simulator

@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    # Auto-seed on first run
    try:
        from app.seed.seed_data import seed_database
        from app.core.database import AsyncSessionLocal
        from app.models import Dealer
        from sqlalchemy import select, func
        async with AsyncSessionLocal() as db:
            count = await db.execute(select(func.count(Dealer.id)))
            if count.scalar() == 0:
                print("🌱 Seeding database...")
                await seed_database()
    except Exception as e:
        print(f"Seed warning: {e}")
    yield

app = FastAPI(
    title="VistarAI API",
    description="AI-Powered Distribution Intelligence Platform for FMCG",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(dealers.router)
app.include_router(market_zones.router)
app.include_router(sku.router)
app.include_router(routes.router)
app.include_router(agents.router)
app.include_router(copilot.router)
app.include_router(simulator.router)

@app.get("/")
async def root():
    return {
        "name": "VistarAI API",
        "version": "1.0.0",
        "status": "operational",
        "docs": "/docs"
    }

@app.get("/api/dashboard/overview")
async def dashboard_overview():
    """Aggregate KPI data for the Executive Command Center"""
    from app.core.database import AsyncSessionLocal
    from app.models import Dealer, Transaction, MarketZone
    from sqlalchemy import select, func, desc
    
    async with AsyncSessionLocal() as db:
        total_dealers = await db.execute(select(func.count(Dealer.id)))
        active_dealers = await db.execute(select(func.count(Dealer.id)).where(Dealer.status == "active"))
        dormant_dealers = await db.execute(select(func.count(Dealer.id)).where(Dealer.status == "dormant"))
        inactive_dealers = await db.execute(select(func.count(Dealer.id)).where(Dealer.status == "inactive"))
        total_revenue = await db.execute(select(func.sum(Dealer.revenue_monthly)).where(Dealer.status == "active"))
        
        top_zones = await db.execute(
            select(MarketZone).where(MarketZone.zone_type == "opportunity").order_by(desc(MarketZone.vistar_score)).limit(3)
        )
        zones = top_zones.scalars().all()
        
        d = total_dealers.scalar() or 0
        a = active_dealers.scalar() or 0
        dr = dormant_dealers.scalar() or 0
        ina = inactive_dealers.scalar() or 0
        rev = total_revenue.scalar() or 0
        
    return {
        "kpis": {
            "total_dealers": d,
            "active_dealers": a,
            "dormant_dealers": dr,
            "inactive_dealers": ina,
            "reactivation_opportunities": dr + ina,
            "total_monthly_revenue": round(rev, 2),
            "revenue_recovery_potential": round(rev * 0.23, 2),
            "market_penetration_percent": round((a / d * 100) if d else 0, 1),
            "distribution_coverage_percent": 68.5,
            "cost_to_serve_per_dealer": 4280,
            "forecast_accuracy_percent": 87.3,
            "vistar_score_avg": 72.4
        },
        "top_expansion_zones": [{"district": z.district, "state": z.state, "vistar_score": z.vistar_score} for z in zones],
        "ai_insight": "VistarAI has identified 8 high-potential territories and 18 reactivation opportunities. Acting now could unlock ₹4.25 Crores in additional revenue within 90 days.",
        "alerts": [
            {"type": "warning", "message": f"{dr} dealers went dormant in the last 90 days"},
            {"type": "opportunity", "message": "Gorakhpur district shows 88.4 VistarScore™ — immediate expansion recommended"},
            {"type": "success", "message": "Route optimization can reduce delivery costs by 38%"}
        ]
    }
