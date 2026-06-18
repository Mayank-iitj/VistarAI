from fastapi import APIRouter, Body
import random, math

router = APIRouter(prefix="/api/simulator", tags=["simulator"])

@router.post("/run")
async def run_simulation(body: dict = Body(...)):
    action = body.get("action", "add_dealer")
    params = body.get("params", {})
    
    base_revenue = 45_000_000
    base_coverage = 68.5
    
    if action == "add_dealer":
        count = params.get("count", 1)
        revenue_increase = count * random.uniform(180_000, 420_000)
        coverage_increase = count * random.uniform(1.2, 2.8)
        return {
            "action": action, "params": params,
            "results": {
                "revenue_change": round(revenue_increase, 2),
                "revenue_change_percent": round(revenue_increase / base_revenue * 100, 1),
                "coverage_change_percent": round(coverage_increase, 1),
                "new_revenue": round(base_revenue + revenue_increase, 2),
                "new_coverage": round(base_coverage + coverage_increase, 1),
                "roi_months": round(random.uniform(3, 9), 1),
                "break_even_days": random.randint(45, 120)
            },
            "monthly_projection": [
                {"month": f"Month {i+1}", "revenue": round(base_revenue + revenue_increase * (i+1)/6, 2)}
                for i in range(6)
            ]
        }
    elif action == "remove_dealer":
        count = params.get("count", 1)
        revenue_loss = count * random.uniform(150_000, 380_000)
        return {
            "action": action, "params": params,
            "results": {
                "revenue_change": round(-revenue_loss, 2),
                "revenue_change_percent": round(-revenue_loss / base_revenue * 100, 1),
                "coverage_change_percent": round(-(count * random.uniform(1.5, 3.0)), 1),
                "new_revenue": round(base_revenue - revenue_loss, 2),
                "risk_level": "HIGH" if revenue_loss > 300_000 else "MEDIUM"
            }
        }
    elif action == "launch_campaign":
        uplift = random.uniform(0.15, 0.35)
        return {
            "action": action, "params": params,
            "results": {
                "revenue_uplift": round(base_revenue * uplift, 2),
                "dealer_activation_rate": f"{random.uniform(25, 45):.1f}%",
                "campaign_roi": f"{random.uniform(3.2, 7.8):.1f}x",
                "reach_retailers": random.randint(800, 1400),
                "estimated_new_orders": random.randint(250, 600)
            }
        }
    elif action == "new_sku":
        return {
            "action": action, "params": params,
            "results": {
                "projected_monthly_revenue": round(random.uniform(500_000, 2_000_000), 2),
                "adoption_rate": f"{random.uniform(35, 65):.1f}%",
                "payback_period_months": round(random.uniform(3, 8), 1),
                "cannibalization_risk": f"{random.uniform(5, 20):.1f}%",
                "net_revenue_impact": round(random.uniform(400_000, 1_800_000), 2)
            }
        }
    
    return {"error": "Unknown action"}
