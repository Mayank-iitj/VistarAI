from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc
from app.core.database import get_db
from app.models import MarketZone

router = APIRouter(prefix="/api/market-zones", tags=["market-zones"])

@router.get("/")
async def get_market_zones(
    state: str = None,
    zone_type: str = None,
    db: AsyncSession = Depends(get_db)
):
    q = select(MarketZone)
    if state:
        q = q.where(MarketZone.state == state)
    if zone_type:
        q = q.where(MarketZone.zone_type == zone_type)
    result = await db.execute(q)
    return [_zone_dict(z) for z in result.scalars().all()]

@router.get("/whitespace")
async def get_whitespace_zones(
    min_vistar_score: float = 60,
    db: AsyncSession = Depends(get_db)
):
    q = select(MarketZone).where(MarketZone.vistar_score >= min_vistar_score).order_by(desc(MarketZone.vistar_score))
    result = await db.execute(q)
    zones = result.scalars().all()
    return {
        "zones": [_zone_dict(z) for z in zones],
        "total_opportunity_revenue": sum(z.potential_revenue for z in zones),
        "total_recommended_dealers": sum(z.recommended_dealers for z in zones),
        "top_opportunity": _zone_dict(zones[0]) if zones else None
    }

@router.get("/heatmap")
async def get_heatmap_data(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(MarketZone))
    zones = result.scalars().all()
    return [{
        "lat": z.lat, "lng": z.lng,
        "weight": z.vistar_score / 100,
        "district": z.district, "state": z.state,
        "zone_type": z.zone_type
    } for z in zones]

@router.get("/expansion-targets")
async def get_expansion_targets(db: AsyncSession = Depends(get_db)):
    q = select(MarketZone).where(MarketZone.zone_type == "opportunity").order_by(desc(MarketZone.vistar_score)).limit(10)
    result = await db.execute(q)
    zones = result.scalars().all()
    return [{
        **_zone_dict(z),
        "ai_recommendation": f"Activate {z.recommended_dealers} dealers in {z.district} cluster to unlock ₹{z.potential_revenue/100000:.1f}L annual revenue.",
        "implementation_days": 30 + (z.recommended_dealers * 2)
    } for z in zones]

def _zone_dict(z):
    return {
        "id": z.id, "district": z.district, "state": z.state,
        "lat": z.lat, "lng": z.lng, "population": z.population,
        "competitor_density": z.competitor_density, "dealer_density": z.dealer_density,
        "demand_index": z.demand_index, "vistar_score": z.vistar_score,
        "zone_type": z.zone_type, "potential_revenue": z.potential_revenue,
        "recommended_dealers": z.recommended_dealers
    }
