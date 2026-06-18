import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { simulatorApi } from '../lib/api'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Cpu, Plus, Minus, Megaphone, Package } from 'lucide-react'

const ACTIONS = [
  { id: 'add_dealer', icon: Plus, label: 'Add Dealers', desc: 'Simulate adding new dealers to the network', color: '#10B981' },
  { id: 'remove_dealer', icon: Minus, label: 'Remove Dealers', desc: 'Simulate dealer churn impact on revenue', color: '#EF4444' },
  { id: 'launch_campaign', icon: Megaphone, label: 'Launch Campaign', desc: 'Simulate a market activation campaign', color: '#6366F1' },
  { id: 'new_sku', icon: Package, label: 'Introduce SKU', desc: 'Project impact of a new product launch', color: '#F59E0B' },
]

export default function Simulator() {
  const [action, setAction] = useState('add_dealer')
  const [count, setCount] = useState(5)
  const [running, setRunning] = useState(false)
  const [result, setResult] = useState<any>(null)

  const run = async () => {
    setRunning(true); setResult(null)
    try {
      const res = await simulatorApi.run(action, { count, region: 'Uttar Pradesh' })
      setResult(res)
    } catch {
      // Mock result
      const mockResults: any = {
        add_dealer: { results: { revenue_change: count * 285000, revenue_change_percent: count * 0.6, coverage_change_percent: count * 2.1, roi_months: 5.4, break_even_days: 72 }, monthly_projection: Array.from({ length: 6 }, (_, i) => ({ month: `Month ${i + 1}`, revenue: 45200000 + (count * 285000 * (i + 1)) / 6 })) },
        remove_dealer: { results: { revenue_change: -(count * 240000), revenue_change_percent: -(count * 0.5), risk_level: count > 5 ? 'HIGH' : 'MEDIUM' } },
        launch_campaign: { results: { revenue_uplift: 8200000, dealer_activation_rate: '38.2%', campaign_roi: '5.4x', reach_retailers: 1240, estimated_new_orders: 420 } },
        new_sku: { results: { projected_monthly_revenue: 1400000, adoption_rate: '52.3%', payback_period_months: 4.2, net_revenue_impact: 1200000 } },
      }
      setResult(mockResults[action])
    }
    setRunning(false)
  }

  const activeAction = ACTIONS.find(a => a.id === action)!

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}>
        <div className="label" style={{ marginBottom: 6 }}>DIGITAL TWIN</div>
        <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 4 }}>Market Penetration Simulator</h1>
        <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 24 }}>Simulate distribution network changes and project revenue impact in real-time</p>
      </motion.div>

      <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: 24 }}>
        {/* Control panel */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
          <div className="card" style={{ padding: 24 }}>
            <div className="label" style={{ marginBottom: 16 }}>Simulation Controls</div>

            {/* Action selector */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
              {ACTIONS.map(a => (
                <motion.div key={a.id} onClick={() => { setAction(a.id); setResult(null) }}
                  whileHover={{ x: 4 }} whileTap={{ scale: 0.98 }}
                  style={{
                    padding: '12px 16px', borderRadius: 10, cursor: 'pointer',
                    border: `1px solid ${action === a.id ? a.color + '50' : 'var(--border)'}`,
                    background: action === a.id ? `${a.color}10` : 'transparent',
                    display: 'flex', alignItems: 'center', gap: 12,
                    transition: 'all 0.2s',
                  }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: `${a.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <a.icon size={15} color={a.color} />
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: action === a.id ? a.color : 'var(--text)' }}>{a.label}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 2 }}>{a.desc}</div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Count slider */}
            {(action === 'add_dealer' || action === 'remove_dealer') && (
              <div style={{ marginBottom: 24 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                  <span className="label">Dealer Count</span>
                  <span style={{ fontFamily: 'var(--mono)', fontWeight: 700, color: activeAction.color, fontSize: 18 }}>{count}</span>
                </div>
                <input type="range" min={1} max={30} value={count} onChange={e => setCount(+e.target.value)}
                  style={{ width: '100%', accentColor: activeAction.color, cursor: 'pointer', background: 'transparent', border: 'none' }} />
              </div>
            )}

            <motion.button
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center', background: `linear-gradient(135deg, ${activeAction.color}, ${activeAction.color}bb)` }}
              onClick={run}
              disabled={running}
              whileTap={{ scale: 0.97 }}
            >
              {running ? (
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>
                  <Cpu size={15} />
                </motion.div>
              ) : <Cpu size={15} />}
              {running ? 'Simulating…' : 'Run Simulation'}
            </motion.button>
          </div>
        </motion.div>

        {/* Results */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }}>
          <AnimatePresence mode="wait">
            {!result && !running ? (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="card" style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 48, gap: 16 }}>
                <div style={{ fontSize: 64 }}>🧪</div>
                <div style={{ fontWeight: 700, fontSize: 18 }}>Configure & Run</div>
                <div style={{ fontSize: 14, color: 'var(--text-3)', textAlign: 'center', maxWidth: 300 }}>
                  Select a simulation type and parameters, then hit "Run Simulation" to see projected impact.
                </div>
              </motion.div>
            ) : running ? (
              <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="card" style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 48, gap: 20 }}>
                <motion.div animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 1.2, repeat: Infinity }}>
                  <div style={{ width: 72, height: 72, borderRadius: 20, background: `${activeAction.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Cpu size={32} color={activeAction.color} />
                  </div>
                </motion.div>
                <div style={{ fontWeight: 700 }}>Running simulation…</div>
                <div style={{ width: 200, height: 3, background: 'var(--border)', borderRadius: 2 }}>
                  <motion.div style={{ height: '100%', background: activeAction.color, borderRadius: 2 }}
                    animate={{ width: ['0%', '100%'] }} transition={{ duration: 1.8, ease: 'easeInOut', repeat: Infinity }} />
                </div>
              </motion.div>
            ) : (
              <motion.div key="result" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
                className="card" style={{ padding: 28 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                  <div>
                    <div className="label" style={{ marginBottom: 4 }}>Simulation Results</div>
                    <div style={{ fontWeight: 700, fontSize: 16 }}>{activeAction.label} — Impact Analysis</div>
                  </div>
                  <span className="badge badge-green">Complete</span>
                </div>

                {/* Key metrics */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
                  {Object.entries(result.results).filter(([k]) => !k.includes('projection')).slice(0, 6).map(([k, v]: any, i) => (
                    <motion.div key={k} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                      style={{ padding: '16px', background: 'var(--surface-2)', borderRadius: 12, border: '1px solid var(--border)' }}>
                      <div style={{ fontSize: 11, color: 'var(--text-3)', fontFamily: 'var(--mono)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                        {k.replace(/_/g, ' ')}
                      </div>
                      <div style={{ fontSize: 22, fontWeight: 800, color: typeof v === 'number' && v < 0 ? '#EF4444' : activeAction.color, letterSpacing: '-0.02em' }}>
                        {typeof v === 'number' ? (Math.abs(v) > 1000 ? `${v > 0 ? '+' : '-'}₹${(Math.abs(v) / 1e5).toFixed(1)}L` : `${v > 0 ? '+' : ''}${v}${k.includes('percent') ? '%' : ''}`) : String(v)}
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Monthly projection chart */}
                {result.monthly_projection && (
                  <div>
                    <div style={{ fontWeight: 600, marginBottom: 16, fontSize: 14 }}>Revenue Projection (6 months)</div>
                    <ResponsiveContainer width="100%" height={180}>
                      <AreaChart data={result.monthly_projection}>
                        <defs>
                          <linearGradient id="simGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={activeAction.color} stopOpacity={0.3} />
                            <stop offset="95%" stopColor={activeAction.color} stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `₹${(v / 1e7).toFixed(1)}Cr`} />
                        <Tooltip formatter={(v: any) => [`₹${(v / 1e7).toFixed(2)}Cr`, 'Revenue']} contentStyle={{ background: 'var(--surface-2)', border: '1px solid var(--border-em)', borderRadius: 10 }} />
                        <Area type="monotone" dataKey="revenue" stroke={activeAction.color} strokeWidth={2} fill="url(#simGrad)" dot={false} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  )
}
