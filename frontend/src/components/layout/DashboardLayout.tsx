import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useState } from 'react'
import { Zap, LayoutDashboard, MapPin, Users, Globe, Package, Bot, MessageSquare, ChevronLeft, ChevronRight, TrendingUp } from 'lucide-react'

const NAV = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Overview', exact: true },
  { section: 'Intelligence' },
  { to: '/dashboard/map', icon: MapPin, label: 'Geospatial Map' },
  { to: '/dashboard/reactivation', icon: Users, label: 'Reactivation Engine' },
  { to: '/dashboard/whitespace', icon: Globe, label: 'White Space' },
  { section: 'Optimization' },
  { to: '/dashboard/sku', icon: Package, label: 'SKU Optimizer' },
  { to: '/dashboard/simulator', icon: TrendingUp, label: 'Simulator' },
  { section: 'AI Systems' },
  { to: '/dashboard/agents', icon: Bot, label: 'AI Agents' },
  { to: '/dashboard/copilot', icon: MessageSquare, label: 'AI Copilot' },
]

function LiveClock() {
  const [t, setT] = useState(new Date())
  useState(() => { const id = setInterval(() => setT(new Date()), 1000); return () => clearInterval(id) })
  return <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text-3)' }}>{t.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
}

export default function DashboardLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const location = useLocation()

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--bg)' }}>
      {/* Sidebar */}
      <motion.div
        animate={{ width: collapsed ? 60 : 220 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        style={{
          background: 'var(--bg-2)', borderRight: '1px solid var(--border)',
          display: 'flex', flexDirection: 'column', flexShrink: 0, overflow: 'hidden',
          position: 'relative', zIndex: 10,
        }}
      >
        {/* Logo */}
        <div style={{ padding: collapsed ? '20px 14px' : '20px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          <div style={{ width: 30, height: 30, borderRadius: 8, background: 'linear-gradient(135deg,#10B981,#059669)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Zap size={14} color="white" strokeWidth={2.5} />
          </div>
          {!collapsed && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
              style={{ fontSize: 14, fontWeight: 800, letterSpacing: '-0.03em', whiteSpace: 'nowrap' }}>
              Vistar<span style={{ color: 'var(--em)' }}>AI</span>
            </motion.div>
          )}
        </div>

        {/* Nav items */}
        <nav style={{ flex: 1, overflowY: 'auto', padding: '10px 8px' }}>
          {NAV.map((item, i) => {
            if ('section' in item) {
              return !collapsed ? (
                <div key={i} style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--text-3)', padding: '14px 8px 5px', fontFamily: 'var(--mono)' }}>
                  {item.section}
                </div>
              ) : <div key={i} style={{ margin: '8px 0', height: 1, background: 'var(--border)' }} />
            }

            const isActive = item.exact
              ? location.pathname === item.to
              : location.pathname.startsWith(item.to!)

            return (
              <NavLink key={i} to={item.to!} style={{ textDecoration: 'none', display: 'block' }}>
                <motion.div
                  whileHover={{ x: collapsed ? 0 : 3 }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: collapsed ? '10px 14px' : '10px 12px',
                    borderRadius: 9, marginBottom: 2, cursor: 'pointer',
                    background: isActive ? 'var(--em-dim)' : 'transparent',
                    borderLeft: isActive ? '2px solid var(--em)' : '2px solid transparent',
                    transition: 'all 0.2s',
                  }}
                >
                  <item.icon size={16} color={isActive ? 'var(--em)' : 'var(--text-3)'} strokeWidth={isActive ? 2 : 1.5} />
                  {!collapsed && (
                    <span style={{ fontSize: 13, fontWeight: isActive ? 600 : 400, color: isActive ? 'var(--em)' : 'var(--text-2)', whiteSpace: 'nowrap' }}>
                      {item.label}
                    </span>
                  )}
                </motion.div>
              </NavLink>
            )
          })}
        </nav>

        {/* Footer */}
        <div style={{ borderTop: '1px solid var(--border)', padding: collapsed ? '12px 14px' : '12px 16px', flexShrink: 0 }}>
          {!collapsed && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--em)' }} />
              <span style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text-3)' }}>All systems live</span>
            </motion.div>
          )}
          <button onClick={() => setCollapsed(c => !c)} className="btn btn-outline btn-sm"
            style={{ width: '100%', justifyContent: 'center', padding: '6px 10px' }}>
            {collapsed ? <ChevronRight size={13} /> : <ChevronLeft size={13} />}
          </button>
        </div>
      </motion.div>

      {/* Main */}
      <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        {/* Top bar */}
        <div style={{ height: 56, borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 28px', flexShrink: 0, background: 'rgba(12,12,16,0.8)', backdropFilter: 'blur(12px)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text-3)' }}>IST</span>
            <LiveClock />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span className="badge badge-green" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10 }}>
              <span className="live-dot" style={{ width: 5, height: 5 }} /> Live · 5 states
            </span>
            <NavLink to="/" style={{ textDecoration: 'none' }}>
              <button className="btn btn-outline btn-sm" style={{ fontSize: 11 }}>← Landing</button>
            </NavLink>
          </div>
        </div>

        {/* Page content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '32px 32px' }}>
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          >
            <Outlet />
          </motion.div>
        </div>
      </div>
    </div>
  )
}
