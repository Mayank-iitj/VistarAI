import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { dashboardApi, agentsApi } from '../lib/api'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, PieChart, Pie
} from 'recharts'
import { TrendingUp, Users, AlertTriangle, MapPin, DollarSign, Target, Zap, Activity } from 'lucide-react'

/* ── Fade stagger container ── */
const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } }
}
const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as any } }
}

/* ── KPI card ── */
function KPI({ icon: Icon, label, value, delta, deltaUp, color = 'var(--em)' }: any) {
  return (
    <motion.div variants={item} className="kpi-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: `${color}18`, border: `1px solid ${color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={16} color={color} />
        </div>
        {delta && (
          <span className={`kpi-delta ${deltaUp ? 'up' : 'down'}`}>
            {deltaUp ? '↑' : '↓'} {delta}
          </span>
        )}
      </div>
      <div className="kpi-value">{value}</div>
      <div className="kpi-label">{label}</div>
    </motion.div>
  )
}

/* ── Mock chart data ── */
const revenueData = [
  { month: 'Jan', value: 38 }, { month: 'Feb', value: 42 }, { month: 'Mar', value: 39 },
  { month: 'Apr', value: 48 }, { month: 'May', value: 52 }, { month: 'Jun', value: 57 },
  { month: 'Jul', value: 61 }, { month: 'Aug', value: 68 }, { month: 'Sep', value: 72 },
  { month: 'Oct', value: 79 }, { month: 'Nov', value: 85 }, { month: 'Dec', value: 91 },
]
const stateData = [
  { state: 'UP', dealers: 28, revenue: 38 },
  { state: 'Bihar', dealers: 18, revenue: 22 },
  { state: 'MH', dealers: 24, revenue: 45 },
  { state: 'RJ', dealers: 16, revenue: 19 },
  { state: 'KA', dealers: 14, revenue: 28 },
]
const statusData = [
  { name: 'Active', value: 58, fill: '#10B981' },
  { name: 'Dormant', value: 26, fill: '#F59E0B' },
  { name: 'Inactive', value: 16, fill: '#EF4444' },
]

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border-em)', borderRadius: 10, padding: '10px 16px' }}>
      <div style={{ fontSize: 11, color: 'var(--text-3)', marginBottom: 4, fontFamily: 'var(--mono)' }}>{label}</div>
      {payload.map((p: any, i: number) => (
        <div key={i} style={{ fontSize: 14, fontWeight: 700, color: 'var(--em)' }}>₹{p.value}Cr</div>
      ))}
    </div>
  )
}

export default function Dashboard() {
  const { data: overview } = useQuery({ queryKey: ['dashboard'], queryFn: dashboardApi.getOverview, retry: false })
  const { data: agents } = useQuery({ queryKey: ['agents'], queryFn: agentsApi.list, retry: false })

  const kpis = overview?.kpis
  const mockKpis = {
    active_dealers: 58, dormant_dealers: 26, inactive_dealers: 16,
    reactivation_opportunities: 42, total_monthly_revenue: 45_200_000,
    revenue_recovery_potential: 8_400_000, market_penetration_percent: 68.5,
    distribution_coverage_percent: 68.5, cost_to_serve_per_dealer: 4280,
    forecast_accuracy_percent: 87.3, vistar_score_avg: 72.4
  }
  const k = kpis || mockKpis
  const alerts = overview?.alerts || [
    { type: 'warning', message: '26 dealers went dormant in the last 90 days' },
    { type: 'opportunity', message: 'Gorakhpur shows VistarScore™ 88.4 — expansion ready' },
    { type: 'success', message: 'Route optimization can reduce delivery costs by 38%' },
  ]

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text-3)', marginBottom: 6, letterSpacing: '0.1em' }}>
                EXECUTIVE COMMAND CENTER
              </div>
              <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.03em' }}>Distribution Intelligence</h1>
              <p style={{ fontSize: 13, color: 'var(--text-2)', marginTop: 4 }}>Real-time overview · 5 states · 100 dealers · ₹{(k.total_monthly_revenue / 1e7).toFixed(1)}Cr monthly revenue</p>
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <button className="btn btn-outline btn-sm">Export PDF</button>
              <button className="btn btn-primary btn-sm">
                <Zap size={13} /> Run AI Agents
              </button>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Alert bar */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
        style={{ display: 'flex', gap: 12, marginBottom: 28, flexWrap: 'wrap' }}>
        {alerts.map((a: any, i: number) => (
          <div key={i} style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '8px 14px', borderRadius: 999, fontSize: 12, fontWeight: 500,
            background: a.type === 'success' ? 'rgba(16,185,129,0.1)' : a.type === 'warning' ? 'rgba(245,158,11,0.1)' : 'rgba(99,102,241,0.1)',
            border: `1px solid ${a.type === 'success' ? 'rgba(16,185,129,0.25)' : a.type === 'warning' ? 'rgba(245,158,11,0.25)' : 'rgba(99,102,241,0.25)'}`,
            color: a.type === 'success' ? 'var(--em)' : a.type === 'warning' ? '#F59E0B' : '#818CF8',
          }}>
            <span>{a.type === 'success' ? '✓' : a.type === 'warning' ? '⚠' : '◆'}</span>
            {a.message}
          </div>
        ))}
      </motion.div>

      {/* KPI Grid */}
      <motion.div className="kpi-grid" style={{ marginBottom: 28 }} variants={container} initial="hidden" animate="show">
        <KPI icon={Users} label="Active Dealers" value={k.active_dealers} delta="4.2%" deltaUp />
        <KPI icon={AlertTriangle} label="Dormant Dealers" value={k.dormant_dealers} delta="2 this week" color="#F59E0B" />
        <KPI icon={Target} label="Reactivation Opps" value={k.reactivation_opportunities} delta="18 high-priority" deltaUp color="#6366F1" />
        <KPI icon={Activity} label="Market Penetration" value={`${k.market_penetration_percent}%`} delta="3.1%" deltaUp />
        <KPI icon={DollarSign} label="Monthly Revenue" value={`₹${(k.total_monthly_revenue / 1e7).toFixed(1)}Cr`} delta="12.4%" deltaUp />
        <KPI icon={MapPin} label="Recovery Potential" value={`₹${(k.revenue_recovery_potential / 1e5).toFixed(1)}L`} delta="ready to unlock" deltaUp color="#F59E0B" />
        <KPI icon={TrendingUp} label="Forecast Accuracy" value={`${k.forecast_accuracy_percent}%`} delta="1.2%" deltaUp />
        <KPI icon={Zap} label="VistarScore™ Avg" value={`${k.vistar_score_avg}`} delta="2.1 pts" deltaUp />
      </motion.div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20, marginBottom: 20 }}>
        {/* Revenue forecast */}
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
            <div>
              <div className="label" style={{ marginBottom: 4 }}>Revenue Forecast</div>
              <div style={{ fontWeight: 700 }}>2026 Monthly Projection</div>
            </div>
            <span className="badge badge-green">+18.4% YoY</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="value" stroke="#10B981" strokeWidth={2} fill="url(#grad)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Dealer status */}
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="card" style={{ padding: 24 }}>
          <div className="label" style={{ marginBottom: 4 }}>Dealer Status</div>
          <div style={{ fontWeight: 700, marginBottom: 20 }}>Network Health</div>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={statusData} cx="50%" cy="50%" innerRadius={48} outerRadius={72} dataKey="value" strokeWidth={0}>
                {statusData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
            {statusData.map((d, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 8, height: 8, borderRadius: 2, background: d.fill }} />
                  <span style={{ color: 'var(--text-2)' }}>{d.name}</span>
                </div>
                <span style={{ fontFamily: 'var(--mono)', fontWeight: 700 }}>{d.value}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* State breakdown + AI insight */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* State performance */}
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="card" style={{ padding: 24 }}>
          <div className="label" style={{ marginBottom: 4 }}>State Performance</div>
          <div style={{ fontWeight: 700, marginBottom: 20 }}>Dealers & Revenue</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={stateData} barGap={6}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="state" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ background: 'var(--surface-2)', border: '1px solid var(--border-em)', borderRadius: 10, color: 'var(--text)' }} />
              <Bar dataKey="dealers" fill="#6366F1" radius={[4, 4, 0, 0]} name="Dealers" />
              <Bar dataKey="revenue" fill="#10B981" radius={[4, 4, 0, 0]} name="Revenue (₹Cr)" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* AI Insight panel */}
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="card" style={{ padding: 24, display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
            <div>
              <div className="label" style={{ marginBottom: 4 }}>AI Insight</div>
              <div style={{ fontWeight: 700 }}>Executive Summary</div>
            </div>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--em-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>🤖</div>
          </div>
          <div style={{ flex: 1, fontSize: 14, color: 'var(--text-2)', lineHeight: 1.7, marginBottom: 20, fontStyle: 'italic' }}>
            "{overview?.ai_insight || 'VistarAI has identified 8 high-potential territories and 18 reactivation opportunities. Acting now could unlock ₹4.25 Crores in additional revenue within 90 days.'}"
          </div>

          {/* Agent status */}
          <div>
            <div className="label" style={{ marginBottom: 10 }}>Agent Status</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {(agents || [
                { id: 'market_expansion', name: 'Market Expansion Agent', status: 'idle', icon: '🗺️' },
                { id: 'dealer_recovery', name: 'Dealer Recovery Agent', status: 'idle', icon: '🔄' },
                { id: 'demand_forecast', name: 'Demand Forecast Agent', status: 'idle', icon: '📈' },
              ]).slice(0, 3).map((a: any) => (
                <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span>{a.icon || '🤖'}</span>
                    <span style={{ color: 'var(--text-2)' }}>{a.name}</span>
                  </div>
                  <span className="badge badge-green" style={{ fontSize: 9 }}>Idle</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
