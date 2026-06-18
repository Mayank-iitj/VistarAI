from sqlalchemy import Column, Integer, String, Float, Date, JSON, DateTime, ForeignKey, Text, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base

class Dealer(Base):
    __tablename__ = "dealers"
    id = Column(Integer, primary_key=True, index=True)
    dealer_code = Column(String(20), unique=True, index=True)
    name = Column(String(200))
    region = Column(String(100))
    district = Column(String(100))
    state = Column(String(100))
    lat = Column(Float)
    lng = Column(Float)
    revenue_monthly = Column(Float, default=0)
    revenue_annual = Column(Float, default=0)
    last_active_date = Column(Date)
    product_categories = Column(JSON)
    dealer_score = Column(Float, default=0)
    churn_probability = Column(Float, default=0)
    reactivation_probability = Column(Float, default=0)
    status = Column(String(20), default="active")  # active, dormant, inactive
    years_active = Column(Integer, default=1)
    visit_frequency = Column(Float, default=0)
    order_frequency = Column(Float, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    transactions = relationship("Transaction", back_populates="dealer")

class Retailer(Base):
    __tablename__ = "retailers"
    id = Column(Integer, primary_key=True, index=True)
    retailer_code = Column(String(20), unique=True, index=True)
    name = Column(String(200))
    dealer_id = Column(Integer, ForeignKey("dealers.id"))
    district = Column(String(100))
    state = Column(String(100))
    lat = Column(Float)
    lng = Column(Float)
    demand_index = Column(Float, default=0)
    product_requests = Column(JSON)
    order_frequency = Column(Float, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class MarketZone(Base):
    __tablename__ = "market_zones"
    id = Column(Integer, primary_key=True, index=True)
    district = Column(String(100), index=True)
    state = Column(String(100))
    lat = Column(Float)
    lng = Column(Float)
    population = Column(Integer, default=0)
    competitor_density = Column(Float, default=0)
    dealer_density = Column(Float, default=0)
    demand_index = Column(Float, default=0)
    vistar_score = Column(Float, default=0)
    zone_type = Column(String(30), default="neutral")  # opportunity, risk, dormant
    potential_revenue = Column(Float, default=0)
    recommended_dealers = Column(Integer, default=0)

class SKUAnalytic(Base):
    __tablename__ = "sku_analytics"
    id = Column(Integer, primary_key=True, index=True)
    sku_code = Column(String(50), unique=True, index=True)
    name = Column(String(200))
    category = Column(String(100))
    pack_size = Column(String(50))
    demand_score = Column(Float, default=0)
    velocity = Column(Float, default=0)
    profitability = Column(Float, default=0)
    elasticity = Column(Float, default=0)
    region = Column(String(100))
    recommendation = Column(String(20), default="maintain")  # stock, remove, promote, new
    monthly_units = Column(Integer, default=0)
    margin_percent = Column(Float, default=0)

class RouteOptimization(Base):
    __tablename__ = "route_optimization"
    id = Column(Integer, primary_key=True, index=True)
    route_name = Column(String(100))
    state = Column(String(100))
    dealer_ids = Column(JSON)
    coverage_km = Column(Float, default=0)
    cost_inr = Column(Float, default=0)
    delivery_time_hrs = Column(Float, default=0)
    efficiency_score = Column(Float, default=0)
    stops = Column(Integer, default=0)

class Transaction(Base):
    __tablename__ = "transactions"
    id = Column(Integer, primary_key=True, index=True)
    dealer_id = Column(Integer, ForeignKey("dealers.id"))
    sku_code = Column(String(50))
    sku_name = Column(String(200))
    quantity = Column(Integer, default=0)
    amount_inr = Column(Float, default=0)
    transaction_date = Column(Date)
    region = Column(String(100))
    state = Column(String(100))
    dealer = relationship("Dealer", back_populates="transactions")

class AgentRun(Base):
    __tablename__ = "agent_runs"
    id = Column(Integer, primary_key=True, index=True)
    agent_name = Column(String(100))
    status = Column(String(20), default="pending")  # pending, running, completed, failed
    input_params = Column(JSON)
    output_json = Column(JSON)
    started_at = Column(DateTime(timezone=True), server_default=func.now())
    completed_at = Column(DateTime(timezone=True))
    duration_ms = Column(Integer, default=0)
