import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { dealersApi } from '../lib/api'
import { Search, ChevronRight, Phone } from 'lucide-react'

const MOCK_DATA = Array.from({ length: 20 }, (_, i) => ({
  id: i + 1,
  dealer_code: `DLR-${String(i + 1).padStart(4, '0')}`,
  name: ['Sharma Enterprises', 'Rajesh Traders', 'Patel Distribution', 'Kumar Agencies', 'Singh Brothers', 'Gupta & Sons', 'Mehta Wholesale', 'Verma Trading', 'Mishra Depot', 'Joshi Distributors'][i % 10] + (i > 9 ? ` #${Math.floor(i / 10) + 1}` : ''),
  state: ['Uttar Pradesh', 'Bihar', 'Maharashtra', 'Rajasthan', 'Karnataka'][i % 5],
  district: ['Gorakhpur', 'Muzaffarpur', 'Nashik', 'Jaipur', 'Bengaluru'][i % 5],
  days_inactive: 60 + i * 8,
  reactivation_probability: parseFloat((0.95 - i * 0.025).toFixed(2)),
  expected_revenue_recovery: Math.floor((420000 - i * 18000)),
  revenue_monthly: Math.floor(Math.random() * 1500000 + 200000),
  status: i < 3 ? 'dormant' : 'inactive',
  recommended_action: i < 3
    ? 'Immediate outreach + promotional scheme + high-velocity SKU push'
    : i < 8
    ? 'Schedule field visit + offer credit terms'
    : 'Digital nudge via WhatsApp + exclusive discount',
  churn_probability: parseFloat((0.2 + i * 0.04).toFixed(2)),
}))

function ProbBar({ value }: { value: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{ width: 80, height: 4, background: 'rgba(255,255,255,0.06)', borderRadius: 2 }}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value * 100}%` }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          style={{ height: '100%', borderRadius: 2, background: value > 0.7 ? '#10B981' : value > 0.5 ? '#F59E0B' : '#EF4444' }}
        />
      </div>
      <span style={{ fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 700, color: value > 0.7 ? 'var(--em)' : value > 0.5 ? '#F59E0B' : '#EF4444' }}>
        {(value * 100).toFixed(0)}%
      </span>
    </div>
  )
}

export default function Reactivation() {
  const [search, setSearch] = useState('')
  const [stateFilter, setStateFilter] = useState('All')
  const [selected, setSelected] = useState<any>(null)

  const { data: raw } = useQuery({ queryKey: ['reactivation'], queryFn: () => dealersApi.getReactivationScores({ top_n: 30 }), retry: false })
  const dealers = raw || MOCK_DATA

  const filtered = dealers.filter((d: any) =>
    (stateFilter === 'All' || d.state === stateFilter) &&
    (d.name?.toLowerCase().includes(search.toLowerCase()) || d.dealer_code?.includes(search))
  )

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}>
        <div className="label" style={{ marginBottom: 6 }}>AI ENGINE</div>
        <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 4 }}>Dealer Reactivation</h1>
        <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 20 }}>XGBoost + LightGBM · {dealers.length} dormant dealers ranked by reactivation probability</p>
      </motion.div>

      {/* Summary KPIs */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
        style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
        {[
          { label: 'Dormant Dealers', value: dealers.length, color: '#F59E0B', icon: '😴' },
          { label: 'High Probability (>70%)', value: dealers.filter((d: any) => d.reactivation_probability > 0.7).length, color: 'var(--em)', icon: '🎯' },
          { label: 'Recovery Potential', value: `₹${(dealers.reduce((s: number, d: any) => s + (d.expected_revenue_recovery || 0), 0) / 1e5).toFixed(0)}L`, color: '#6366F1', icon: '💰' },
          { label: 'Avg Reactivation Prob', value: `${(dealers.reduce((s: number, d: any) => s + d.reactivation_probability, 0) / dealers.length * 100).toFixed(0)}%`, color: 'var(--em)', icon: '📊' },
        ].map((k, i) => (
          <div key={i} className="kpi-card">
            <div style={{ fontSize: 24, marginBottom: 8 }}>{k.icon}</div>
            <div className="kpi-value" style={{ color: k.color, fontSize: 24 }}>{k.value}</div>
            <div className="kpi-label">{k.label}</div>
          </div>
        ))}
      </motion.div>

      {/* Filters */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}
        style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10, padding: '8px 14px', flex: 1, maxWidth: 320 }}>
          <Search size={14} color="var(--text-3)" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search dealer name or code…" style={{ background: 'transparent !important', border: 'none !important', fontSize: 13, flex: 1, color: 'var(--text)' }} />
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {['All', 'Uttar Pradesh', 'Bihar', 'Maharashtra', 'Rajasthan', 'Karnataka'].map(s => (
            <button key={s} onClick={() => setStateFilter(s)}
              className={`btn btn-sm ${stateFilter === s ? 'btn-ghost' : 'btn-outline'}`} style={{ fontSize: 11 }}>
              {s === 'All' ? 'All States' : s.split(' ')[0]}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Table */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="card" style={{ overflow: 'hidden' }}>
        <table className="table">
          <thead>
            <tr>
              <th>Dealer</th>
              <th>Location</th>
              <th>Days Inactive</th>
              <th>Reactivation Prob.</th>
              <th>Recovery/Month</th>
              <th>Action</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {filtered.map((d: any, i: number) => (
              <motion.tr key={d.id}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                style={{ cursor: 'pointer' }}
                onClick={() => setSelected(selected?.id === d.id ? null : d)}
              >
                <td>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{d.name}</div>
                  <div style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text-3)', marginTop: 2 }}>{d.dealer_code}</div>
                </td>
                <td>
                  <div style={{ fontSize: 13 }}>{d.district}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-3)' }}>{d.state}</div>
                </td>
                <td>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: 13, color: d.days_inactive > 120 ? '#EF4444' : '#F59E0B' }}>
                    {d.days_inactive}d
                  </span>
                </td>
                <td><ProbBar value={d.reactivation_probability} /></td>
                <td>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: 13, color: 'var(--em)', fontWeight: 700 }}>
                    ₹{(d.expected_revenue_recovery / 1e5).toFixed(1)}L
                  </span>
                </td>
                <td>
                  <span style={{ fontSize: 11, color: 'var(--text-3)', maxWidth: 200, display: 'block', lineHeight: 1.4 }}>
                    {d.recommended_action?.split(' + ')[0]}…
                  </span>
                </td>
                <td>
                  <ChevronRight size={14} color="var(--text-3)" style={{ transform: selected?.id === d.id ? 'rotate(90deg)' : 'none', transition: 'transform 0.3s' }} />
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>

        {/* Expanded row */}
        <AnimatePresence>
          {selected && (
            <motion.div
              initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              style={{ overflow: 'hidden', borderTop: '1px solid var(--border-em)', background: 'rgba(16,185,129,0.03)' }}
            >
              <div style={{ padding: '24px 32px', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 24 }}>
                <div>
                  <div className="label" style={{ marginBottom: 8 }}>Full Recommendation</div>
                  <div style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 1.6 }}>{selected.recommended_action}</div>
                </div>
                <div>
                  <div className="label" style={{ marginBottom: 8 }}>Revenue Impact</div>
                  <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--em)', letterSpacing: '-0.03em' }}>
                    ₹{(selected.expected_revenue_recovery / 1e5).toFixed(1)}L
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-3)' }}>per month recovery</div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <button className="btn btn-primary btn-sm" style={{ justifyContent: 'center' }}>
                    <Phone size={12} /> Trigger Outreach
                  </button>
                  <button className="btn btn-outline btn-sm" style={{ justifyContent: 'center' }}>
                    View Full Profile
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
