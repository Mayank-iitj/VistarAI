import { useState } from 'react'
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { motion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { dealersApi, marketZonesApi } from '../lib/api'

const ZONE_COLOR = { opportunity: '#10B981', risk: '#EF4444', neutral: '#6366F1', dormant: '#F59E0B' }

function LegendControl() {
  return (
    <div style={{
      position: 'absolute', bottom: 24, left: 24, zIndex: 1000,
      background: 'rgba(12,12,16,0.92)', backdropFilter: 'blur(12px)',
      border: '1px solid rgba(255,255,255,0.07)', borderRadius: 12, padding: '14px 18px',
    }}>
      <div style={{ fontSize: 10, color: 'var(--text-3)', fontFamily: 'var(--mono)', marginBottom: 10, letterSpacing: '0.1em' }}>MAP LEGEND</div>
      {[
        { color: '#10B981', label: 'Opportunity Zone' },
        { color: '#F59E0B', label: 'Dormant Dealer' },
        { color: '#EF4444', label: 'Risk Zone' },
        { color: '#6366F1', label: 'Neutral Zone' },
      ].map(({ color, label }) => (
        <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, fontSize: 12, color: 'rgba(240,240,245,0.7)' }}>
          <div style={{ width: 10, height: 10, borderRadius: '50%', background: color, boxShadow: `0 0 8px ${color}80` }} />
          {label}
        </div>
      ))}
    </div>
  )
}

/* ── Dealer clusters from live API or mock ── */
const MOCK_DEALERS = Array.from({ length: 60 }, (_, i) => {
  const states = [
    { lat: 26.84 + (Math.random() - 0.5) * 3, lng: 80.94 + (Math.random() - 0.5) * 3 },
    { lat: 25.09 + (Math.random() - 0.5) * 2, lng: 85.31 + (Math.random() - 0.5) * 2 },
    { lat: 19.75 + (Math.random() - 0.5) * 3, lng: 75.71 + (Math.random() - 0.5) * 3 },
    { lat: 27.02 + (Math.random() - 0.5) * 3, lng: 74.21 + (Math.random() - 0.5) * 3 },
    { lat: 15.31 + (Math.random() - 0.5) * 2.5, lng: 75.71 + (Math.random() - 0.5) * 2.5 },
  ]
  const s = states[i % 5]
  const statuses = ['active', 'dormant', 'inactive']
  const status = statuses[i % 3 === 0 ? 1 : i % 5 === 0 ? 2 : 0]
  return {
    id: i + 1,
    dealer_code: `DLR-${String(i + 1).padStart(4, '0')}`,
    lat: s.lat, lng: s.lng,
    status,
    dealer_score: Math.floor(Math.random() * 60 + 30),
    reactivation_probability: Math.random().toFixed(2),
    revenue_monthly: Math.floor(Math.random() * 2000000 + 100000),
  }
})

const MOCK_ZONES = [
  { id: 1, district: 'Gorakhpur', state: 'Uttar Pradesh', lat: 26.76, lng: 83.37, vistar_score: 88, zone_type: 'opportunity', population: 3200000 },
  { id: 2, district: 'Muzaffarpur', state: 'Bihar', lat: 26.12, lng: 85.39, vistar_score: 82, zone_type: 'opportunity', population: 1800000 },
  { id: 3, district: 'Nashik', state: 'Maharashtra', lat: 20.01, lng: 73.79, vistar_score: 76, zone_type: 'opportunity', population: 2100000 },
  { id: 4, district: 'Jaipur', state: 'Rajasthan', lat: 26.91, lng: 75.78, vistar_score: 61, zone_type: 'neutral', population: 3100000 },
  { id: 5, district: 'Kalaburagi', state: 'Karnataka', lat: 17.33, lng: 76.82, vistar_score: 44, zone_type: 'risk', population: 1100000 },
]

export default function DealerMap() {
  const [activeLayer, setActiveLayer] = useState<'dealers' | 'zones' | 'heatmap'>('dealers')
  const [, setSelectedZone] = useState<any>(null)

  const { data: dealers } = useQuery({ queryKey: ['dealers'], queryFn: () => dealersApi.getAll({ limit: 100 }), retry: false })
  const { data: zones } = useQuery({ queryKey: ['zones'], queryFn: () => marketZonesApi.getAll(), retry: false })

  const dealerList = dealers || MOCK_DEALERS
  const zoneList = (zones || MOCK_ZONES) as any[]

  const DEALER_COLOR = { active: '#10B981', dormant: '#F59E0B', inactive: '#EF4444' }

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}>
        <div className="label" style={{ marginBottom: 6 }}>GEOSPATIAL INTELLIGENCE</div>
        <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 4 }}>Dealer Map</h1>
        <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 20 }}>Interactive India coverage · {dealerList.length} dealers plotted</p>
      </motion.div>

      {/* Layer toggle */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
        style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
        {(['dealers', 'zones', 'heatmap'] as const).map(layer => (
          <button key={layer} onClick={() => setActiveLayer(layer)}
            className={`btn btn-sm ${activeLayer === layer ? 'btn-primary' : 'btn-outline'}`}>
            {layer === 'dealers' ? '👤 Dealers' : layer === 'zones' ? '🗺️ Zones' : '🔥 Heatmap'}
          </button>
        ))}
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 12, alignItems: 'center' }}>
          <span className="badge badge-green" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span className="live-dot" style={{ width: 6, height: 6 }} /> Live
          </span>
        </div>
      </motion.div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 20 }}>
        {/* Map */}
        <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}
          style={{ height: 560, borderRadius: 16, overflow: 'hidden', border: '1px solid var(--border)', position: 'relative' }}>
          <MapContainer
            center={[22.5, 78.9]}
            zoom={5}
            style={{ height: '100%', width: '100%' }}
            zoomControl={false}
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

            {activeLayer === 'dealers' && dealerList.map((d: any) => (
              <CircleMarker
                key={d.id}
                center={[d.lat, d.lng]}
                radius={d.status === 'active' ? 7 : 5}
                pathOptions={{
                  color: DEALER_COLOR[d.status as keyof typeof DEALER_COLOR] || '#10B981',
                  fillColor: DEALER_COLOR[d.status as keyof typeof DEALER_COLOR] || '#10B981',
                  fillOpacity: 0.8, weight: 1.5,
                }}
              >
                <Popup>
                  <div style={{ color: '#0C0C10', minWidth: 160 }}>
                    <div style={{ fontWeight: 700, marginBottom: 4 }}>{d.dealer_code}</div>
                    <div style={{ fontSize: 12 }}>Status: <strong style={{ color: DEALER_COLOR[d.status as keyof typeof DEALER_COLOR] }}>{d.status}</strong></div>
                    {d.reactivation_probability && parseFloat(d.reactivation_probability) > 0.3 && (
                      <div style={{ fontSize: 12 }}>Reactivation: <strong>{(parseFloat(d.reactivation_probability) * 100).toFixed(0)}%</strong></div>
                    )}
                  </div>
                </Popup>
              </CircleMarker>
            ))}

            {(activeLayer === 'zones' || activeLayer === 'heatmap') && zoneList.map((z: any) => (
              <CircleMarker
                key={z.id}
                center={[z.lat, z.lng]}
                radius={activeLayer === 'heatmap' ? Math.max(20, z.vistar_score / 3) : 14}
                pathOptions={{
                  color: ZONE_COLOR[z.zone_type as keyof typeof ZONE_COLOR] || '#10B981',
                  fillColor: ZONE_COLOR[z.zone_type as keyof typeof ZONE_COLOR] || '#10B981',
                  fillOpacity: activeLayer === 'heatmap' ? 0.2 : 0.6,
                  weight: activeLayer === 'heatmap' ? 0 : 1.5,
                }}
                eventHandlers={{ click: () => setSelectedZone(z) }}
              >
                <Popup>
                  <div style={{ color: '#0C0C10', minWidth: 180 }}>
                    <div style={{ fontWeight: 700, marginBottom: 6 }}>{z.district}, {z.state}</div>
                    <div style={{ fontSize: 12, marginBottom: 2 }}>VistarScore™: <strong>{z.vistar_score}</strong></div>
                    <div style={{ fontSize: 12, marginBottom: 2 }}>Type: <strong>{z.zone_type}</strong></div>
                    {z.population && <div style={{ fontSize: 12 }}>Population: <strong>{(z.population / 1e6).toFixed(1)}M</strong></div>}
                  </div>
                </Popup>
              </CircleMarker>
            ))}
          </MapContainer>
          <LegendControl />
        </motion.div>

        {/* Side panel */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
          style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Stats */}
          {[
            { label: 'Active Dealers', value: dealerList.filter((d: any) => d.status === 'active').length, color: 'var(--em)' },
            { label: 'Dormant', value: dealerList.filter((d: any) => d.status === 'dormant').length, color: '#F59E0B' },
            { label: 'Inactive', value: dealerList.filter((d: any) => d.status === 'inactive').length, color: '#EF4444' },
          ].map(s => (
            <div key={s.label} className="card" style={{ padding: '16px 20px' }}>
              <div style={{ fontSize: 28, fontWeight: 800, color: s.color }}>{s.value}</div>
              <div className="label">{s.label}</div>
            </div>
          ))}

          {/* Top zones */}
          <div className="card" style={{ padding: 20, flex: 1 }}>
            <div className="label" style={{ marginBottom: 14 }}>Top Expansion Zones</div>
            {zoneList.filter((z: any) => z.zone_type === 'opportunity').slice(0, 4).map((z: any) => (
              <div key={z.id} onClick={() => setSelectedZone(z)}
                style={{ padding: '10px 0', borderBottom: '1px solid var(--border)', cursor: 'pointer' }}
                onMouseEnter={e => (e.currentTarget.style.background = 'rgba(16,185,129,0.04)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
              >
                <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 4 }}>{z.district}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 11, color: 'var(--text-3)' }}>{z.state}</span>
                  <span style={{ fontFamily: 'var(--mono)', fontSize: 13, fontWeight: 700, color: 'var(--em)' }}>{z.vistar_score}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
