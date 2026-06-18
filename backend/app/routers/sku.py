from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from app.core.database import get_db
from app.models import SKUAnalytic

router = APIRouter(prefix="/api/sku", tags=["sku"])

@router.get("/")
async def get_skus(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(SKUAnalytic).order_by(desc(SKUAnalytic.demand_score)))
    return [_sku_dict(s) for s in result.scalars().all()]

@router.get("/optimization")
async def get_sku_optimization(region: str = None, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(SKUAnalytic).order_by(desc(SKUAnalytic.demand_score)))
    skus = result.scalars().all()
    return {
        "fast_movers": [_sku_dict(s) for s in skus if s.demand_score > 0.75],
        "slow_movers": [_sku_dict(s) for s in skus if s.demand_score < 0.5],
        "high_margin": [_sku_dict(s) for s in sorted(skus, key=lambda x: -x.profitability)[:5]],
        "recommendations": [
            {"sku": s.sku_code, "name": s.name, "action": s.recommendation,
             "reason": _recommendation_reason(s)} for s in skus
        ]
    }

@router.get("/matrix")
async def get_sku_matrix(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(SKUAnalytic))
    skus = result.scalars().all()
    return [{
        "sku_code": s.sku_code, "name": s.name, "category": s.category,
        "x": s.velocity, "y": s.profitability * 100,
        "size": s.demand_score * 100, "recommendation": s.recommendation
    } for s in skus]

def _sku_dict(s):
    return {
        "id": s.id, "sku_code": s.sku_code, "name": s.name,
        "category": s.category, "pack_size": s.pack_size,
        "demand_score": s.demand_score, "velocity": s.velocity,
        "profitability": s.profitability, "elasticity": s.elasticity,
        "recommendation": s.recommendation, "monthly_units": s.monthly_units,
        "margin_percent": s.margin_percent
    }

def _recommendation_reason(s):
    if s.recommendation == "stock":
        return f"High demand ({s.demand_score:.0%}) with strong velocity ({int(s.velocity)} units/month)"
    elif s.recommendation == "remove":
        return f"Low demand ({s.demand_score:.0%}), high inventory cost, consider discontinuation"
    else:
        return f"Moderate performance — maintain current stock levels"
