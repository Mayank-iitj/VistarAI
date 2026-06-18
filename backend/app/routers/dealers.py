from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc, and_
from app.core.database import get_db
from app.models import Dealer, Transaction
from datetime import date, timedelta
import random

router = APIRouter(prefix="/api/dealers", tags=["dealers"])

@router.get("/")
async def get_dealers(
    state: str = None,
    status: str = None,
    limit: int = Query(50, le=200),
    skip: int = 0,
    db: AsyncSession = Depends(get_db)
):
    q = select(Dealer)
    if state:
        q = q.where(Dealer.state == state)
    if status:
        q = q.where(Dealer.status == status)
    q = q.offset(skip).limit(limit)
    result = await db.execute(q)
    dealers = result.scalars().all()
    return [_dealer_dict(d) for d in dealers]

@router.get("/stats")
async def get_dealer_stats(db: AsyncSession = Depends(get_db)):
    total = await db.execute(select(func.count(Dealer.id)))
    active = await db.execute(select(func.count(Dealer.id)).where(Dealer.status == "active"))
    dormant = await db.execute(select(func.count(Dealer.id)).where(Dealer.status == "dormant"))
    inactive = await db.execute(select(func.count(Dealer.id)).where(Dealer.status == "inactive"))
    revenue = await db.execute(select(func.sum(Dealer.revenue_monthly)))
    return {
        "total": total.scalar(), "active": active.scalar(),
        "dormant": dormant.scalar(), "inactive": inactive.scalar(),
        "total_revenue_monthly": round(revenue.scalar() or 0, 2),
        "reactivation_opportunities": dormant.scalar() + inactive.scalar()
    }

@router.get("/reactivation-scores")
async def get_reactivation_scores(
    top_n: int = Query(20, le=100),
    state: str = None,
    db: AsyncSession = Depends(get_db)
):
    q = select(Dealer).where(Dealer.status.in_(["dormant", "inactive"])).order_by(desc(Dealer.reactivation_probability))
    if state:
        q = q.where(Dealer.state == state)
    q = q.limit(top_n)
    result = await db.execute(q)
    dealers = result.scalars().all()
    return [{
        **_dealer_dict(d),
        "recommended_action": _get_recommended_action(d),
        "expected_revenue_recovery": round(d.revenue_monthly * d.reactivation_probability * 1.2, 2),
        "days_inactive": (date.today() - d.last_active_date).days if d.last_active_date else 0
    } for d in dealers]

@router.get("/{dealer_id}")
async def get_dealer(dealer_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Dealer).where(Dealer.id == dealer_id))
    d = result.scalar_one_or_none()
    if not d:
        from fastapi import HTTPException
        raise HTTPException(404, "Dealer not found")
    return _dealer_dict(d)

@router.get("/{dealer_id}/transactions")
async def get_dealer_transactions(dealer_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Transaction).where(Transaction.dealer_id == dealer_id).order_by(desc(Transaction.transaction_date)).limit(50)
    )
    txns = result.scalars().all()
    return [{"id": t.id, "sku_code": t.sku_code, "sku_name": t.sku_name,
             "quantity": t.quantity, "amount_inr": t.amount_inr,
             "date": str(t.transaction_date)} for t in txns]

def _dealer_dict(d):
    return {
        "id": d.id, "dealer_code": d.dealer_code, "name": d.name,
        "region": d.region, "district": d.district, "state": d.state,
        "lat": d.lat, "lng": d.lng,
        "revenue_monthly": d.revenue_monthly, "revenue_annual": d.revenue_annual,
        "last_active_date": str(d.last_active_date) if d.last_active_date else None,
        "product_categories": d.product_categories,
        "dealer_score": d.dealer_score, "churn_probability": d.churn_probability,
        "reactivation_probability": d.reactivation_probability,
        "status": d.status, "years_active": d.years_active,
        "visit_frequency": d.visit_frequency, "order_frequency": d.order_frequency
    }

def _get_recommended_action(d):
    prob = d.reactivation_probability
    if prob > 0.8:
        return "Immediate outreach + promotional scheme + high-velocity SKU push"
    elif prob > 0.6:
        return "Schedule field visit + offer credit terms"
    elif prob > 0.4:
        return "Digital nudge via WhatsApp + exclusive discount"
    else:
        return "Monitor + low-cost digital engagement"
