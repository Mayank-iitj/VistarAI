import { motion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { marketZonesApi } from '../lib/api'
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ZAxis } from 'recharts'

const MOCK_ZONES = [
  { id: 1, district: 'Gorakhpur', state: 'Uttar Pradesh', lat: 26.76, lng: 83.37, vistar_score: 88, zone_type: 'opportunity', population: 3200000, potential_revenue: 18000000, recommended_dealers: 12, competitor_density: 0.22, demand_index: 0.91 },
  { id: 2, district: 'Muzaffarpur', state: 'Bihar', lat: 26.12, lng: 85.39, vistar_score: 82, zone_type: 'opportunity', population: 1800000, potential_revenue: 12500000, recommended_dealers: 9, competitor_density: 0.31, demand_index: 0.85 },
  { id: 3, district: 'Nashik', state: 'Maharashtra', lat: 20.01, lng: 73.79, vistar_score: 79, zone_type: 'opportunity', population: 2100000, potential_revenue: 7200000, recommended_dealers: 7, competitor_density: 0.38, demand_index: 0.82 },
  { id: 4, district: 'Jhansi', state: 'Uttar Pradesh', lat: 25.45, lng: 78.55, vistar_score: 74, zone_type: 'opportunity', population: 1100000, potential_revenue: 5800000, recommended_dealers: 6, competitor_density: 0.27, demand_index: 0.78 },
  { id: 5, district: 'Darbhanga', state: 'Bihar', lat: 26.15, lng: 85.89, vistar_score: 71, zone_type: 'opportunity', population: 900000, potential_revenue: 4200000, recommended_dealers: 5, competitor_density: 0.19, demand_index: 0.72 },
  { id: 6, district: 'Jodhpur', state: 'Rajasthan', lat: 26.29, lng: 73.01, vistar_score: 62, zone_type: 'neutral', population: 1500000, potential_revenue: 3800000, recommended_dealers: 4, competitor_density: 0.52, demand_index: 0.65 },
  { id: 7, district: 'Hubli', state: 'Karnataka', lat: 15.36, lng: 75.12, vistar_score: 58, zone_type: 'neutral', population: 900000, potential_revenue: 2900000, recommended_dealers: 3, competitor_density: 0.61, demand_index: 0.58 },
  { id: 8, district: 'Kalaburagi', state: 'Karnataka', lat: 17.33, lng: 76.82, vistar_score: 44, zone_type: 'risk', population: 1100000, potential_revenue: 1200000, recommended_dealers: 1, competitor_density: 0.78, demand_index: 0.41 },
]

const TYPE_COLOR = { opportunity: '#10B981', neutral: '#6366F1', risk: '#EF4444' }

export default function WhiteSpace() {
  const { data: raw } = useQuery({ queryKey: ['whitespace'], queryFn: () => marketZonesApi.getWhitespace(), retry: false })
  const zones = ((raw as any)?.zones || MOCK_ZONES).sort((a: any, b: any) => b.vistar_score - a.vistar_score)

  const radarData = zones.slice(0, 6).map((z: any) => ({
    district: z.district.slice(0, 6),
    score: z.vistar_score,
    demand: Math.round(z.demand_index * 100),
    comp_gap: Math.round((1 - z.competitor_density) * 100),
  }))

  const scatterData = zones.map((z: any) => ({
    x: Math.round((1 - z.competitor_density) * 100),
    y: Math.round(z.demand_index * 100),
    z: z.population / 100000,
    name: z.district,
    type: z.zone_type,
    score: z.vistar_score,
  }))

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}>
        <div className="label" style={{ marginBottom: 6 }}>GEOSPATIAL DISCOVERY</div>
        <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 4 }}>White Space Market Discovery</h1>
        <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 20 }}>
          Untapped territories sorted by VistarScore™ · ₹{(zones.filter((z: any) => z.zone_type === 'opportunity').reduce((s: number, z: any) => s + z.potential_revenue, 0) / 1e7).toFixed(1)}Cr total opportunity
        </p>
      </motion.div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }} className="card" style={{ padding: 24 }}>
          <div className="label" style={{ marginBottom: 4 }}>Zone Intelligence Radar</div>
          <div style={{ fontWeight: 700, marginBottom: 16 }}>VistarScore™ Composition</div>
          <ResponsiveContainer width="100%" height={240}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(255,255,255,0.06)" />
              <PolarAngleAxis dataKey="district" tick={{ fontSize: 11, fill: 'var(--text-3)' }} />
              <Radar name="Score" dataKey="score" stroke="#10B981" fill="#10B981" fillOpacity={0.15} strokeWidth={1.5} />
              <Radar name="Demand" dataKey="demand" stroke="#6366F1" fill="#6366F1" fillOpacity={0.1} strokeWidth={1.5} />
            </RadarChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="card" style={{ padding: 24 }}>
          <div className="label" style={{ marginBottom: 4 }}>Opportunity Matrix</div>
          <div style={{ fontWeight: 700, marginBottom: 4 }}>Competition Gap vs Demand</div>
          <div style={{ fontSize: 11, color: 'var(--text-3)', marginBottom: 16 }}>Bubble size = population</div>
          <ResponsiveContainer width="100%" height={220}>
            <ScatterChart margin={{ top: 8, right: 8, bottom: 8, left: 8 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="x" name="Competition Gap %" tick={{ fontSize: 10 }} label={{ value: 'Competition Gap %', position: 'insideBottom', offset: -4, fontSize: 10, fill: 'var(--text-3)' }} />
              <YAxis dataKey="y" name="Demand Index %" tick={{ fontSize: 10 }} />
              <ZAxis dataKey="z" range={[40, 400]} />
              <Tooltip
                cursor={{ strokeDasharray: '3 3' }}
                content={({ payload }) => payload?.[0] ? (
                  <div style={{ background: 'var(--surface-2)', border: '1px solid var(--border-em)', borderRadius: 10, padding: '10px 14px' }}>
                    <div style={{ fontWeight: 700, marginBottom: 4 }}>{payload[0].payload.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-2)' }}>VistarScore™: <strong style={{ color: 'var(--em)' }}>{payload[0].payload.score}</strong></div>
                  </div>
                ) : null}
              />
              {['opportunity', 'neutral', 'risk'].map(type => (
                <Scatter
                  key={type}
                  name={type}
                  data={scatterData.filter((d: any) => d.type === type)}
                  fill={TYPE_COLOR[type as keyof typeof TYPE_COLOR]}
                  fillOpacity={0.7}
                />
              ))}
            </ScatterChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Zone cards grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
        {zones.map((z: any, i: number) => (
          <motion.div key={z.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            className="card" style={{ padding: 22, cursor: 'pointer' }}
            whileHover={{ y: -4, borderColor: TYPE_COLOR[z.zone_type as keyof typeof TYPE_COLOR] + '60' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 2 }}>{z.district}</div>
                <div style={{ fontSize: 12, color: 'var(--text-3)' }}>{z.state}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontFamily: 'var(--mono)', fontSize: 28, fontWeight: 900, color: TYPE_COLOR[z.zone_type as keyof typeof TYPE_COLOR] || 'var(--em)', lineHeight: 1 }}>
                  {z.vistar_score}
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-3)', fontFamily: 'var(--mono)' }}>VistarScore™</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
              <span className={`badge badge-${z.zone_type === 'opportunity' ? 'green' : z.zone_type === 'risk' ? 'red' : 'blue'}`} style={{ fontSize: 10 }}>
                {z.zone_type}
              </span>
              <span style={{ fontSize: 11, color: 'var(--text-3)', fontFamily: 'var(--mono)' }}>
                Pop: {(z.population / 1e6).toFixed(1)}M
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 12 }}>
              <div>
                <div style={{ color: 'var(--text-3)', marginBottom: 2 }}>Potential Revenue</div>
                <div style={{ fontWeight: 700, color: 'var(--em)' }}>₹{(z.potential_revenue / 1e7).toFixed(1)}Cr</div>
              </div>
              <div>
                <div style={{ color: 'var(--text-3)', marginBottom: 2 }}>Recommended Dealers</div>
                <div style={{ fontWeight: 700 }}>{z.recommended_dealers}</div>
              </div>
            </div>

            {z.zone_type === 'opportunity' && (
              <div style={{ fontSize: 12, color: 'var(--text-2)', background: 'var(--em-dim)', border: '1px solid var(--border-em)', borderRadius: 8, padding: '8px 12px', lineHeight: 1.5 }}>
                🤖 Activate {z.recommended_dealers} dealers to unlock ₹{(z.potential_revenue / 1e7).toFixed(1)}Cr annual revenue
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  )
}
