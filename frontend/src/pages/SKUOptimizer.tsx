import { motion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { skuApi } from '../lib/api'
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ZAxis, BarChart, Bar, Cell } from 'recharts'

const MOCK_SKUS = [
  { id: 1, sku_code: 'SKU-PC-001', name: 'Shampoo 200ml', category: 'Personal Care', pack_size: '200ml', demand_score: 0.94, velocity: 4200, profitability: 0.28, elasticity: -1.2, recommendation: 'stock', monthly_units: 16800, margin_percent: 28 },
  { id: 2, sku_code: 'SKU-HC-001', name: 'Detergent 1kg', category: 'Home Care', pack_size: '1kg', demand_score: 0.88, velocity: 3800, profitability: 0.22, elasticity: -0.8, recommendation: 'stock', monthly_units: 15200, margin_percent: 22 },
  { id: 3, sku_code: 'SKU-FB-001', name: 'Instant Noodles 70g', category: 'Food & Beverages', pack_size: '70g', demand_score: 0.82, velocity: 5100, profitability: 0.18, elasticity: -1.5, recommendation: 'stock', monthly_units: 20400, margin_percent: 18 },
  { id: 4, sku_code: 'SKU-SN-001', name: 'Chips 50g', category: 'Snacks', pack_size: '50g', demand_score: 0.76, velocity: 2900, profitability: 0.32, elasticity: -0.9, recommendation: 'stock', monthly_units: 11600, margin_percent: 32 },
  { id: 5, sku_code: 'SKU-PF-001', name: 'Atta 5kg', category: 'Packaged Foods', pack_size: '5kg', demand_score: 0.71, velocity: 1800, profitability: 0.12, elasticity: -0.6, recommendation: 'maintain', monthly_units: 7200, margin_percent: 12 },
  { id: 6, sku_code: 'SKU-PC-002', name: 'Shampoo 400ml', category: 'Personal Care', pack_size: '400ml', demand_score: 0.68, velocity: 2100, profitability: 0.30, elasticity: -1.1, recommendation: 'maintain', monthly_units: 8400, margin_percent: 30 },
  { id: 7, sku_code: 'SKU-HC-002', name: 'Detergent 500g', category: 'Home Care', pack_size: '500g', demand_score: 0.65, velocity: 2400, profitability: 0.19, elasticity: -0.7, recommendation: 'maintain', monthly_units: 9600, margin_percent: 19 },
  { id: 8, sku_code: 'SKU-SN-002', name: 'Namkeen 200g', category: 'Snacks', pack_size: '200g', demand_score: 0.45, velocity: 900, profitability: 0.24, elasticity: -1.8, recommendation: 'remove', monthly_units: 3600, margin_percent: 24 },
  { id: 9, sku_code: 'SKU-DY-001', name: 'Milk Powder 200g', category: 'Dairy', pack_size: '200g', demand_score: 0.38, velocity: 620, profitability: 0.15, elasticity: -0.5, recommendation: 'remove', monthly_units: 2480, margin_percent: 15 },
  { id: 10, sku_code: 'SKU-PF-002', name: 'Rice 2kg', category: 'Packaged Foods', pack_size: '2kg', demand_score: 0.72, velocity: 1600, profitability: 0.10, elasticity: -0.4, recommendation: 'maintain', monthly_units: 6400, margin_percent: 10 },
]

const REC_COLOR = { stock: '#10B981', maintain: '#6366F1', remove: '#EF4444', promote: '#F59E0B' }
const REC_LABEL = { stock: '📈 Stock Up', maintain: '📊 Maintain', remove: '🗑️ Remove', promote: '🚀 Promote' }

export default function SKUOptimizer() {
  const { data: raw } = useQuery({ queryKey: ['skus'], queryFn: skuApi.getAll, retry: false })
  const skus = raw || MOCK_SKUS

  const matrixData = skus.map((s: any) => ({
    x: s.velocity,
    y: s.margin_percent,
    z: s.demand_score * 100,
    name: s.name,
    recommendation: s.recommendation,
    sku: s.sku_code,
  }))

  const barData = skus.map((s: any) => ({ name: s.name.slice(0, 12), demand: Math.round(s.demand_score * 100), fill: REC_COLOR[s.recommendation as keyof typeof REC_COLOR] || '#6366F1' }))
    .sort((a: any, b: any) => b.demand - a.demand)

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}>
        <div className="label" style={{ marginBottom: 6 }}>ML ENGINE</div>
        <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 4 }}>SKU Optimizer</h1>
        <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 20 }}>Price elasticity · Association rules · Market basket analysis · {skus.length} SKUs analyzed</p>
      </motion.div>

      {/* Summary */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
        style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Fast Movers', value: skus.filter((s: any) => s.recommendation === 'stock').length, color: '#10B981', icon: '📈' },
          { label: 'Maintain', value: skus.filter((s: any) => s.recommendation === 'maintain').length, color: '#6366F1', icon: '📊' },
          { label: 'Remove', value: skus.filter((s: any) => s.recommendation === 'remove').length, color: '#EF4444', icon: '🗑️' },
          { label: 'Avg Margin', value: `${(skus.reduce((s: number, k: any) => s + k.margin_percent, 0) / skus.length).toFixed(1)}%`, color: 'var(--em)', icon: '💰' },
        ].map((k, i) => (
          <div key={i} className="kpi-card">
            <div style={{ fontSize: 24, marginBottom: 8 }}>{k.icon}</div>
            <div className="kpi-value" style={{ color: k.color }}>{k.value}</div>
            <div className="kpi-label">{k.label}</div>
          </div>
        ))}
      </motion.div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="card" style={{ padding: 24 }}>
          <div className="label" style={{ marginBottom: 4 }}>Velocity vs Margin Matrix</div>
          <div style={{ fontWeight: 700, marginBottom: 16 }}>Bubble = Demand Score</div>
          <ResponsiveContainer width="100%" height={260}>
            <ScatterChart margin={{ top: 8, right: 8, bottom: 16, left: 8 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="x" name="Velocity" tick={{ fontSize: 10 }} label={{ value: 'Velocity (units/month)', position: 'insideBottom', offset: -8, fontSize: 10, fill: 'var(--text-3)' }} />
              <YAxis dataKey="y" name="Margin %" tick={{ fontSize: 10 }} label={{ value: 'Margin %', angle: -90, position: 'insideLeft', fontSize: 10, fill: 'var(--text-3)' }} />
              <ZAxis dataKey="z" range={[40, 300]} />
              <Tooltip content={({ payload }) => payload?.[0] ? (
                <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border-em)', borderRadius: 10, padding: '10px 14px' }}>
                  <div style={{ fontWeight: 700, marginBottom: 4 }}>{payload[0].payload.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-2)' }}>{payload[0].payload.sku}</div>
                  <div style={{ fontSize: 12, marginTop: 4, color: REC_COLOR[payload[0].payload.recommendation as keyof typeof REC_COLOR] }}>
                    {REC_LABEL[payload[0].payload.recommendation as keyof typeof REC_LABEL]}
                  </div>
                </div>
              ) : null} />
              {['stock', 'maintain', 'remove'].map(rec => (
                <Scatter key={rec} name={rec} data={matrixData.filter((d: any) => d.recommendation === rec)} fill={REC_COLOR[rec as keyof typeof REC_COLOR]} fillOpacity={0.75} />
              ))}
            </ScatterChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 }} className="card" style={{ padding: 24 }}>
          <div className="label" style={{ marginBottom: 4 }}>Demand Score Ranking</div>
          <div style={{ fontWeight: 700, marginBottom: 16 }}>All SKUs</div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={barData} layout="vertical" margin={{ top: 0, right: 16, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" tick={{ fontSize: 10 }} domain={[0, 100]} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 10 }} width={90} />
              <Tooltip contentStyle={{ background: 'var(--surface-2)', border: '1px solid var(--border-em)', borderRadius: 10 }} />
              <Bar dataKey="demand" radius={[0, 4, 4, 0]}>
                {barData.map((entry: any, i: number) => <Cell key={i} fill={entry.fill} fillOpacity={0.8} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* SKU table */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="card" style={{ overflow: 'hidden' }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ fontWeight: 700 }}>SKU Portfolio Analysis</div>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>SKU</th>
              <th>Category</th>
              <th>Pack Size</th>
              <th>Demand Score</th>
              <th>Velocity/Mo</th>
              <th>Margin</th>
              <th>Recommendation</th>
            </tr>
          </thead>
          <tbody>
            {skus.map((s: any, i: number) => (
              <motion.tr key={s.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}>
                <td>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{s.name}</div>
                  <div style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text-3)' }}>{s.sku_code}</div>
                </td>
                <td style={{ fontSize: 12, color: 'var(--text-2)' }}>{s.category}</td>
                <td><span className="badge badge-blue" style={{ fontSize: 10 }}>{s.pack_size}</span></td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 60, height: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 2 }}>
                      <div style={{ width: `${s.demand_score * 100}%`, height: '100%', background: REC_COLOR[s.recommendation as keyof typeof REC_COLOR] || 'var(--em)', borderRadius: 2 }} />
                    </div>
                    <span style={{ fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 700 }}>{(s.demand_score * 100).toFixed(0)}%</span>
                  </div>
                </td>
                <td><span style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{s.monthly_units?.toLocaleString()}</span></td>
                <td><span style={{ fontFamily: 'var(--mono)', fontSize: 12, color: s.margin_percent > 25 ? 'var(--em)' : 'var(--text-2)' }}>{s.margin_percent}%</span></td>
                <td>
                  <span className={`badge badge-${s.recommendation === 'stock' ? 'green' : s.recommendation === 'remove' ? 'red' : 'blue'}`} style={{ fontSize: 10, whiteSpace: 'nowrap' }}>
                    {REC_LABEL[s.recommendation as keyof typeof REC_LABEL] || s.recommendation}
                  </span>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </motion.div>
    </div>
  )
}
