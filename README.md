# 🗺️ VistarAI — Distribution Intelligence Platform

[![Vercel Deployment](https://img.shields.io/badge/Vercel-Ready-000000?style=flat&logo=vercel)](https://vercel.com)
[![FastAPI Backend](https://img.shields.io/badge/FastAPI-v0.110.0-009688?style=flat&logo=fastapi)](https://fastapi.tiangolo.com)
[![TypeScript Frontend](https://img.shields.io/badge/React-v19.0-61DAFB?style=flat&logo=react)](https://react.dev)
[![ML Frameworks](https://img.shields.io/badge/ML-XGBoost%20%7C%20LightGBM-ff69b4?style=flat)](https://github.com/dmlc/xgboost)

VistarAI transforms traditional, reactive "push-based" distribution networks into predictive, high-yielding "demand-pull" ecosystems. By unifying geospatial analysis, advanced machine learning, and multi-agent AI command, VistarAI empowers FMCG leaders to pinpoint dormant dealers, uncover untapped white-space territories, optimize regional SKU mix, and run boardroom simulations — all in a premium, high-fidelity dark interface.

---

## 🚀 Key Features

*   **Executive Command Center**: A comprehensive dashboard displaying 8 high-level KPIs, real-time alert streams, monthly revenue forecasts, and visual breakdown of dealer network health.
*   **Dealer Reactivation Engine**: Uses predictive models (XGBoost + LightGBM) to forecast dormancy durations, calculate reactivation probabilities, and recommend specific outreach campaigns.
*   **Geospatial Intelligence Map**: An interactive map powered by Leaflet to visualize dealer density, identify high-priority reactivation targets, and overlay regional demand metrics.
*   **White Space Discovery**: Demographic, satellite, and competitor density metrics merged into a composite index (VistarScore™) to identify expansion-ready territories.
*   **SKU Portfolio Optimizer**: Price elasticity and association rules mapping velocity vs. margins to recommend exactly which products to stock, maintain, or remove.
*   **AI Agent Orchestration**: 6 autonomous agents (built on LangChain and CrewAI concepts) that simulate pipeline routines from supply chain optimization to boardroom reports.
*   **Natural Language AI Copilot**: Type plain-English queries (e.g., *"Show top dormant dealers in UP"*) and get structured metrics, charts, and actionable summaries instantly.

---

## 🎨 Premium Visual Elements (React Bits)

The landing page features high-performance WebGL and physics-based components integrated verbatim from **React Bits**:
1.  **Gooey Nav**: Fluid blob transitions in the header navbar to track section navigation.
2.  **Logo Loop**: A seamless, hardware-accelerated ticker scrolling partner FMCG brands with hover-scale magnification.
3.  **Floating Lines**: A three.js WebGL shader rendering interactive sine waves with parallax scrolling behind the pricing grid.
4.  **Plasma**: An OGL shader creating animated, dark-emerald background ripples in the Hero and CTA sections.
5.  **Line Waves**: Custom GLSL waves in each full-screen Module card that react dynamically to mouse coordinates.
6.  **Border Glow**: Edge-sensitive gradient borders outlining plan options on cursor proximity.

---

## 💻 Tech Stack

### Frontend
*   **Framework**: React (v19) + TypeScript + Vite
*   **Routing**: React Router DOM (v7)
*   **Animations**: Framer Motion (v12) + GSAP (v3)
*   **Rendering/WebGL**: Three.js + OGL
*   **Data Fetching**: TanStack React Query (v5)
*   **Icons**: Lucide React

### Backend
*   **Framework**: FastAPI (Python 3.11)
*   **Database ORM**: SQLAlchemy 2.0 (async) + SQLite (aiosqlite)
*   **AI Agent Layer**: CrewAI + LangChain concepts
*   **ML Engines**: Scikit-Learn, XGBoost, LightGBM
*   **Async Tasks**: Celery + Redis

---

## 📂 Project Structure

```
vistarai/
├── frontend/                  # React Frontend (Vite + TS)
│   ├── src/
│   │   ├── components/        # UI & Layout components (GooeyNav, LogoLoop, FloatingLines)
│   │   ├── pages/             # Core dashboards & interactive pages
│   │   ├── lib/api.ts         # Axios client interfacing with FastAPI
│   │   └── index.css          # Core visual style guides and theme definitions
│   ├── vercel.json            # Vercel SPA routing rewrite rules
│   └── package.json           # Frontend dependencies & scripts
│
└── backend/                   # FastAPI Backend (Python)
    ├── app/
    │   ├── core/              # Database configurations and settings
    │   ├── routers/           # API endpoints (Dealers, Map, SKU, Simulator, Copilot)
    │   ├── seed/              # Seed script generating realistic distribution nodes
    │   └── main.py            # Main FastAPI launch sequence
    └── requirements.txt       # Python backend dependencies
```

---

## 🛠️ Local Setup & Installation

### Prerequisite
Ensure you have **Node.js (v18+)** and **Python (3.10+)** installed on your system.

### 1. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   .\venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Seed mock data & run the server:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```
   *The FastAPI server will be available at `http://localhost:8000` with interactive Swagger docs at `http://localhost:8000/docs`.*

### 2. Frontend Setup
1. Open a new terminal window and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install Node packages:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
   *The client application will run at `http://localhost:5173/`.*

---

## 🌐 Production & Vercel Deployment

The frontend contains a `vercel.json` file designed to handle client-side routing rewrites for SPAs:
```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

To deploy the frontend to Vercel:
1. Push your changes to your Git repository.
2. Link the repository in the Vercel Dashboard.
3. Configure the **Root Directory** as `frontend`.
4. Leave build command as `npm run build` and output directory as `dist`. Click **Deploy**.
