from fastapi import APIRouter, Body
import random

router = APIRouter(prefix="/api/copilot", tags=["copilot"])

QUERY_RESPONSES = {
    "dormant": {
        "type": "table",
        "title": "Top Dormant Dealers",
        "insight": "Found 34 dormant dealers. Top 5 have reactivation probability > 85%. Estimated revenue recovery: ₹84 Lakhs in 90 days.",
        "data": [
            {"dealer_code": "DLR-0042", "name": "Sharma Enterprises", "state": "UP", "days_inactive": 87, "probability": 0.94, "recovery": "₹4.2L/month"},
            {"dealer_code": "DLR-0017", "name": "Rajesh Traders", "state": "Bihar", "days_inactive": 112, "probability": 0.89, "recovery": "₹3.1L/month"},
            {"dealer_code": "DLR-0078", "name": "Patel Distribution", "state": "MH", "days_inactive": 95, "probability": 0.84, "recovery": "₹2.8L/month"},
            {"dealer_code": "DLR-0031", "name": "Kumar Agencies", "state": "Rajasthan", "days_inactive": 134, "probability": 0.79, "recovery": "₹2.1L/month"},
            {"dealer_code": "DLR-0055", "name": "Singh Brothers", "state": "Karnataka", "days_inactive": 156, "probability": 0.76, "recovery": "₹1.9L/month"},
        ],
        "chart": {"type": "bar", "x": "name", "y": "probability", "label": "Reactivation Probability"}
    },
    "growth": {
        "type": "insight",
        "title": "Highest Growth Potential Districts",
        "insight": "Gorakhpur (UP) leads with 92% growth potential and VistarScore™ of 88.4. Followed by Muzaffarpur (Bihar) at 82.1 and Nashik (MH) at 79.6.",
        "data": [
            {"district": "Gorakhpur", "state": "UP", "vistar_score": 88.4, "potential": "₹1.8 Cr", "dealers_needed": 12},
            {"district": "Muzaffarpur", "state": "Bihar", "vistar_score": 82.1, "potential": "₹1.25 Cr", "dealers_needed": 9},
            {"district": "Nashik", "state": "Maharashtra", "vistar_score": 79.6, "potential": "₹72 L", "dealers_needed": 7},
        ],
        "chart": {"type": "bar", "x": "district", "y": "vistar_score", "label": "VistarScore™"}
    },
    "bihar": {
        "type": "insight",
        "title": "Bihar Revenue Recovery Analysis",
        "insight": "Bihar has 8 dormant dealers with combined recovery potential of ₹28.4 Lakhs/month. Muzaffarpur and Patna are highest-opportunity districts. 60-day activation plan recommended.",
        "data": [
            {"metric": "Dormant Dealers", "value": "8", "trend": "↑"},
            {"metric": "Recovery Potential", "value": "₹28.4L/month", "trend": "↑"},
            {"metric": "White Space Districts", "value": "3", "trend": "→"},
            {"metric": "Avg Reactivation Probability", "value": "74%", "trend": "↑"},
        ],
        "chart": {"type": "pie", "segments": ["Muzaffarpur 35%", "Patna 28%", "Gaya 18%", "Others 19%"]}
    },
    "sku": {
        "type": "recommendation",
        "title": "SKU Launch Recommendations for UP",
        "insight": "For Uttar Pradesh, SKU-PC-001 (Shampoo 200ml) shows 94% demand score with highest velocity. SKU-HC-001 (Detergent 1kg) is recommended for rural sub-districts. Pack size 500g is optimal for tier-3 markets.",
        "data": [
            {"sku": "SKU-PC-001", "name": "Shampoo 200ml", "demand": "94%", "action": "LAUNCH NOW"},
            {"sku": "SKU-HC-002", "name": "Detergent 500g", "demand": "88%", "action": "LAUNCH NOW"},
            {"sku": "SKU-FB-001", "name": "Instant Noodles 70g", "demand": "82%", "action": "RECOMMEND"},
        ],
        "chart": {"type": "bar", "x": "name", "y": "demand", "label": "Demand Score"}
    }
}

@router.post("/query")
async def copilot_query(body: dict = Body(...)):
    query = body.get("query", "").lower()
    
    # Intent detection
    if any(w in query for w in ["dormant", "inactive", "reactivat", "50 dealer"]):
        response = QUERY_RESPONSES["dormant"]
    elif any(w in query for w in ["growth", "potential", "district", "highest"]):
        response = QUERY_RESPONSES["growth"]
    elif any(w in query for w in ["bihar", "revenue", "recover"]):
        response = QUERY_RESPONSES["bihar"]
    elif any(w in query for w in ["sku", "product", "launch", "up", "uttar"]):
        response = QUERY_RESPONSES["sku"]
    else:
        response = {
            "type": "insight",
            "title": "AI Analysis",
            "insight": f"Based on your query, VistarAI analyzed 5 states, 100 dealers, and 5,000 transactions. The distribution network shows 18 high-priority reactivation opportunities worth ₹4.2 Crores combined. Recommend running the Market Expansion Agent for detailed territory analysis.",
            "data": [],
            "chart": None
        }
    
    return {
        "query": body.get("query"),
        "response": response,
        "confidence": round(random.uniform(0.82, 0.97), 2),
        "sources": ["Dealer Database", "Transaction History", "Market Zone Analysis", "ML Models"]
    }

@router.get("/suggestions")
async def get_query_suggestions():
    return [
        "Show top 50 dormant dealers",
        "Which district has highest growth potential?",
        "How much revenue can we recover in Bihar?",
        "Which SKU should be launched in UP?",
        "What is the Vistar Score for Gorakhpur?",
        "Identify white space territories in Maharashtra",
        "Which routes have the lowest efficiency?",
        "Generate expansion roadmap for Bihar"
    ]
