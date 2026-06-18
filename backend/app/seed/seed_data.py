import random
import math
from datetime import date, timedelta
from faker import Faker
import asyncio
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import AsyncSessionLocal, init_db
from app.models import Dealer, Retailer, MarketZone, SKUAnalytic, RouteOptimization, Transaction

fake = Faker('en_IN')
random.seed(42)

STATES = {
    "Uttar Pradesh": {
        "districts": ["Lucknow", "Kanpur", "Agra", "Varanasi", "Gorakhpur", "Allahabad", "Meerut", "Mathura", "Jhansi", "Bareilly"],
        "center": (26.8467, 80.9462)
    },
    "Bihar": {
        "districts": ["Patna", "Gaya", "Bhagalpur", "Muzaffarpur", "Darbhanga", "Purnia", "Arrah", "Begusarai"],
        "center": (25.0961, 85.3131)
    },
    "Maharashtra": {
        "districts": ["Mumbai", "Pune", "Nagpur", "Nashik", "Aurangabad", "Kolhapur", "Solapur", "Thane"],
        "center": (19.7515, 75.7139)
    },
    "Rajasthan": {
        "districts": ["Jaipur", "Jodhpur", "Udaipur", "Kota", "Ajmer", "Bikaner", "Alwar", "Sikar"],
        "center": (27.0238, 74.2179)
    },
    "Karnataka": {
        "districts": ["Bengaluru", "Mysuru", "Hubli", "Mangaluru", "Belagavi", "Kalaburagi", "Tumkur"],
        "center": (15.3173, 75.7139)
    }
}

PRODUCT_CATEGORIES = ["Personal Care", "Home Care", "Food & Beverages", "Dairy", "Snacks", "Packaged Foods"]

SKUS = [
    {"code": "SKU-PC-001", "name": "Shampoo 200ml", "category": "Personal Care", "pack_size": "200ml"},
    {"code": "SKU-PC-002", "name": "Shampoo 400ml", "category": "Personal Care", "pack_size": "400ml"},
    {"code": "SKU-PC-003", "name": "Conditioner 180ml", "category": "Personal Care", "pack_size": "180ml"},
    {"code": "SKU-HC-001", "name": "Detergent Powder 1kg", "category": "Home Care", "pack_size": "1kg"},
    {"code": "SKU-HC-002", "name": "Detergent Powder 500g", "category": "Home Care", "pack_size": "500g"},
    {"code": "SKU-HC-003", "name": "Dish Soap 500ml", "category": "Home Care", "pack_size": "500ml"},
    {"code": "SKU-FB-001", "name": "Instant Noodles 70g", "category": "Food & Beverages", "pack_size": "70g"},
    {"code": "SKU-FB-002", "name": "Biscuits 150g", "category": "Food & Beverages", "pack_size": "150g"},
    {"code": "SKU-SN-001", "name": "Chips 50g", "category": "Snacks", "pack_size": "50g"},
    {"code": "SKU-SN-002", "name": "Namkeen 200g", "category": "Snacks", "pack_size": "200g"},
    {"code": "SKU-PF-001", "name": "Atta 5kg", "category": "Packaged Foods", "pack_size": "5kg"},
    {"code": "SKU-PF-002", "name": "Rice 2kg", "category": "Packaged Foods", "pack_size": "2kg"},
    {"code": "SKU-DY-001", "name": "Milk Powder 200g", "category": "Dairy", "pack_size": "200g"},
]

def rand_coord(center, spread=2.5):
    return (
        center[0] + random.uniform(-spread, spread),
        center[1] + random.uniform(-spread, spread)
    )

def vistar_score(pop, comp_density, dealer_density, demand_idx):
    pop_score = min(pop / 1_000_000, 1) * 30
    comp_score = (1 - comp_density) * 20
    dealer_score = (1 - min(dealer_density, 1)) * 25
    demand_score = demand_idx * 25
    return round(pop_score + comp_score + dealer_score + demand_score, 1)

async def seed_database():
    await init_db()
    async with AsyncSessionLocal() as db:
        # ---------- Market Zones ----------
        zones = []
        for state, info in STATES.items():
            for district in info["districts"]:
                lat, lng = rand_coord(info["center"], 1.8)
                pop = random.randint(200_000, 5_000_000)
                comp = round(random.uniform(0.1, 0.9), 2)
                dealer_d = round(random.uniform(0.05, 0.7), 2)
                demand = round(random.uniform(0.3, 1.0), 2)
                vs = vistar_score(pop, comp, dealer_d, demand)
                zone_type = "opportunity" if vs > 65 else ("risk" if comp > 0.7 else "neutral")
                zone = MarketZone(
                    district=district, state=state, lat=lat, lng=lng,
                    population=pop, competitor_density=comp,
                    dealer_density=dealer_d, demand_index=demand,
                    vistar_score=vs, zone_type=zone_type,
                    potential_revenue=round(pop * demand * random.uniform(0.001, 0.004), 2),
                    recommended_dealers=random.randint(5, 25)
                )
                zones.append(zone)
                db.add(zone)
        await db.flush()

        # ---------- Dealers (100) ----------
        dealers = []
        states_list = list(STATES.keys())
        for i in range(1, 101):
            state = states_list[i % 5]
            info = STATES[state]
            district = random.choice(info["districts"])
            lat, lng = rand_coord(info["center"], 2)
            days_inactive = random.randint(0, 400)
            last_active = date.today() - timedelta(days=days_inactive)
            status = "active" if days_inactive < 60 else ("dormant" if days_inactive < 180 else "inactive")
            churn = min(round(days_inactive / 400, 2), 1.0)
            react = round(random.uniform(0.4, 0.95) if status != "active" else 0.1, 2)
            rev_monthly = round(random.uniform(80_000, 2_500_000) if status == "active" else random.uniform(0, 300_000), 2)
            cats = random.sample(PRODUCT_CATEGORIES, random.randint(2, 4))
            dealer = Dealer(
                dealer_code=f"DLR-{i:04d}",
                name=fake.company(),
                region=district, district=district, state=state,
                lat=lat, lng=lng,
                revenue_monthly=rev_monthly,
                revenue_annual=rev_monthly * 12,
                last_active_date=last_active,
                product_categories=cats,
                dealer_score=round(random.uniform(20, 95), 1),
                churn_probability=churn,
                reactivation_probability=react,
                status=status,
                years_active=random.randint(1, 12),
                visit_frequency=round(random.uniform(1, 8), 1),
                order_frequency=round(random.uniform(0.5, 4), 1)
            )
            dealers.append(dealer)
            db.add(dealer)
        await db.flush()

        # ---------- Retailers (1000) ----------
        for i in range(1, 1001):
            dealer = random.choice(dealers)
            lat, lng = rand_coord((dealer.lat, dealer.lng), 0.3)
            retailer = Retailer(
                retailer_code=f"RTL-{i:05d}",
                name=fake.company() + " Store",
                dealer_id=dealer.id,
                district=dealer.district, state=dealer.state,
                lat=lat, lng=lng,
                demand_index=round(random.uniform(0.3, 1.0), 2),
                product_requests=random.sample([s["code"] for s in SKUS], random.randint(2, 6)),
                order_frequency=round(random.uniform(1, 12), 1)
            )
            db.add(retailer)

        # ---------- SKU Analytics ----------
        for sku in SKUS:
            demand = round(random.uniform(0.4, 1.0), 2)
            vel = round(random.uniform(100, 5000), 0)
            profit = round(random.uniform(0.08, 0.35), 2)
            elastic = round(random.uniform(-2.5, -0.5), 2)
            rec = "stock" if demand > 0.75 else ("remove" if demand < 0.4 else "maintain")
            db.add(SKUAnalytic(
                sku_code=sku["code"], name=sku["name"],
                category=sku["category"], pack_size=sku["pack_size"],
                demand_score=demand, velocity=vel,
                profitability=profit, elasticity=elastic,
                region="Pan India", recommendation=rec,
                monthly_units=int(vel * 4),
                margin_percent=round(profit * 100, 1)
            ))

        # ---------- Route Optimization ----------
        for state in STATES.keys():
            state_dealers = [d for d in dealers if d.state == state]
            for j in range(3):
                route_dealers = random.sample([d.id for d in state_dealers], min(6, len(state_dealers)))
                db.add(RouteOptimization(
                    route_name=f"{state[:3].upper()}-ROUTE-{j+1:02d}",
                    state=state,
                    dealer_ids=route_dealers,
                    coverage_km=round(random.uniform(80, 350), 1),
                    cost_inr=round(random.uniform(5000, 45000), 0),
                    delivery_time_hrs=round(random.uniform(4, 18), 1),
                    efficiency_score=round(random.uniform(60, 95), 1),
                    stops=len(route_dealers)
                ))

        # ---------- Transactions (5000) ----------
        for i in range(5000):
            dealer = random.choice(dealers)
            sku = random.choice(SKUS)
            qty = random.randint(10, 500)
            price = random.uniform(20, 500)
            days_back = random.randint(0, 365)
            db.add(Transaction(
                dealer_id=dealer.id,
                sku_code=sku["code"],
                sku_name=sku["name"],
                quantity=qty,
                amount_inr=round(qty * price, 2),
                transaction_date=date.today() - timedelta(days=days_back),
                region=dealer.district,
                state=dealer.state
            ))

        await db.commit()
        print("✅ Database seeded: 5 states, 100 dealers, 1000 retailers, 5000 transactions, 13 SKUs")

if __name__ == "__main__":
    asyncio.run(seed_database())
