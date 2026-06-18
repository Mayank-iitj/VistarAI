from fastapi import APIRouter, Body
from sqlalchemy.ext.asyncio import AsyncSession
from datetime import datetime
import random, asyncio

router = APIRouter(prefix="/api/agents", tags=["agents"])

AGENT_CONFIGS = {
    "market_expansion": {
        "name": "Market Expansion Agent",
        "description": "Identifies high-potential territories for dealer expansion",
        "icon": "🗺️"
    },
    "dealer_recovery": {
        "name": "Dealer Recovery Agent",
        "description": "Prioritizes dormant dealer reactivation opportunities",
        "icon": "🔄"
    },
    "demand_forecast": {
        "name": "Demand Forecast Agent",
        "description": "Predicts 30/60/90-day demand across regions and SKUs",
        "icon": "📈"
    },
    "inventory": {
        "name": "Inventory Agent",
        "description": "Recommends optimal SKU allocation per dealer/region",
        "icon": "📦"
    },
    "route_optimizer": {
        "name": "Route Optimizer Agent",
        "description": "Minimizes delivery cost through smart route planning",
        "icon": "🚛"
    },
    "executive": {
        "name": "Executive Strategy Agent",
        "description": "Synthesizes board-level reports and strategic recommendations",
        "icon": "👔"
    }
}

@router.get("/")
async def list_agents():
    return [{"id": k, **v, "status": "idle"} for k, v in AGENT_CONFIGS.items()]

@router.post("/run/{agent_id}")
async def run_agent(agent_id: str, params: dict = Body(default={})):
    if agent_id not in AGENT_CONFIGS:
        from fastapi import HTTPException
        raise HTTPException(404, f"Agent '{agent_id}' not found")
    
    # Simulate agent run with realistic output
    await asyncio.sleep(0.5)  # Simulate processing
    
    outputs = {
        "market_expansion": {
            "territories_identified": 8,
            "total_opportunity_revenue": 42_500_000,
            "top_districts": [
                {"district": "Gorakhpur", "state": "Uttar Pradesh", "vistar_score": 88.4, "potential": 18_000_000, "recommended_dealers": 12},
                {"district": "Muzaffarpur", "state": "Bihar", "vistar_score": 82.1, "potential": 12_500_000, "recommended_dealers": 9},
                {"district": "Nashik", "state": "Maharashtra", "vistar_score": 79.6, "potential": 7_200_000, "recommended_dealers": 7},
            ],
            "ai_recommendation": "Activate 12 dealers in Gorakhpur cluster and introduce SKU-PC-001 200ml pack to unlock ₹1.8 Cr annual revenue. Priority: HIGH",
            "implementation_roadmap": [
                {"week": 1, "action": "Identify and contact potential dealers"},
                {"week": 2, "action": "On-board 4 high-priority dealers"},
                {"week": 4, "action": "Launch promotional scheme"},
                {"week": 8, "action": "Full market activation"},
            ]
        },
        "dealer_recovery": {
            "dormant_dealers_analyzed": 34,
            "high_probability_reactivations": 18,
            "expected_revenue_recovery": 8_400_000,
            "top_targets": [
                {"dealer_code": "DLR-0042", "name": "Sharma Enterprises", "probability": 0.94, "expected_recovery": 420000, "days_inactive": 87},
                {"dealer_code": "DLR-0017", "name": "Rajesh Traders", "probability": 0.89, "expected_recovery": 310000, "days_inactive": 112},
                {"dealer_code": "DLR-0078", "name": "Patel Distribution", "probability": 0.84, "expected_recovery": 280000, "days_inactive": 95},
            ],
            "campaign_recommendations": [
                "WhatsApp campaign: Exclusive 15% discount for first re-order",
                "Field visit program: Assign RSM to top 10 dormant dealers this week",
                "Credit terms: Offer 30-day credit to high-probability reactivations"
            ]
        },
        "demand_forecast": {
            "forecast_period_days": 90,
            "regions_analyzed": 5,
            "monthly_forecast": [
                {"month": "July 2026", "demand_index": 0.82, "revenue_forecast": 45_200_000},
                {"month": "August 2026", "demand_index": 0.88, "revenue_forecast": 51_000_000},
                {"month": "September 2026", "demand_index": 0.91, "revenue_forecast": 54_600_000},
            ],
            "high_demand_skus": ["SKU-PC-001", "SKU-HC-001", "SKU-FB-001"],
            "demand_spikes": [
                {"region": "Uttar Pradesh", "event": "Festive Season", "spike_factor": 1.8, "week": "Week 36"},
                {"region": "Maharashtra", "event": "Monsoon demand shift", "spike_factor": 1.3, "week": "Week 32"},
            ]
        },
        "inventory": {
            "skus_analyzed": 13,
            "recommendations": [
                {"sku": "SKU-PC-001", "action": "INCREASE stock 40%", "reason": "High demand, below optimal inventory"},
                {"sku": "SKU-SN-002", "action": "REDUCE stock 25%", "reason": "Low velocity, high holding cost"},
                {"sku": "SKU-PF-001", "action": "MAINTAIN", "reason": "Stable demand pattern"},
            ],
            "total_savings": 1_200_000,
            "stock_health_score": 74.2
        },
        "route_optimizer": {
            "routes_optimized": 15,
            "cost_reduction_percent": 38,
            "time_reduction_percent": 24,
            "fuel_savings_liters": 8400,
            "optimized_routes": [
                {"route": "UP-ROUTE-01", "old_cost": 42000, "new_cost": 26000, "savings": 16000},
                {"route": "MH-ROUTE-02", "old_cost": 38000, "new_cost": 23000, "savings": 15000},
            ]
        },
        "executive": {
            "report_type": "Q2 2026 Distribution Intelligence Report",
            "executive_summary": "VistarAI identifies ₹4.25 Cr revenue opportunity across 8 territories. Immediate action on 18 dormant dealer reactivations can recover ₹84L in 90 days. Route optimization delivers 38% cost reduction saving ₹18L annually.",
            "key_metrics": {
                "reactivation_opportunity": "₹84 Lakhs", "expansion_potential": "₹4.25 Crores",
                "cost_savings": "₹18 Lakhs", "coverage_increase": "23%"
            },
            "strategic_priorities": [
                "PRIORITY 1: Activate Gorakhpur cluster — 12 dealers, ₹1.8 Cr potential",
                "PRIORITY 2: Recover 18 dormant dealers — ₹84L in 90 days",
                "PRIORITY 3: Optimize 15 delivery routes — 38% cost reduction"
            ]
        }
    }
    
    return {
        "agent_id": agent_id,
        "agent_name": AGENT_CONFIGS[agent_id]["name"],
        "status": "completed",
        "started_at": datetime.now().isoformat(),
        "completed_at": datetime.now().isoformat(),
        "duration_ms": random.randint(800, 2400),
        "output": outputs.get(agent_id, {})
    }
