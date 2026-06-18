import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform, useInView, AnimatePresence, useMotionValue, useSpring } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Zap, Target, Shield, Globe, Award, Activity } from 'lucide-react'
import Plasma from '../components/Plasma'
import LineWaves from '../components/LineWaves'
import ClickSpark from '../components/ClickSpark'
import FlowingMenu from '../components/FlowingMenu'
import BorderGlow from '../components/BorderGlow'
import GooeyNav from '../components/GooeyNav'
import LogoLoop from '../components/LogoLoop'
import FloatingLines from '../components/FloatingLines'

/* ─── Live Clock ─── */
function LiveClock() {
  const [t, setT] = useState(new Date())
  useEffect(() => { const id = setInterval(() => setT(new Date()), 1000); return () => clearInterval(id) }, [])
  return (
    <span className="nav-time">
      {t.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
    </span>
  )
}

/* ─── Loader ─── */
function Loader({ onDone }: { onDone: () => void }) {
  const [pct, setPct] = useState(0)
  useEffect(() => {
    let v = 0
    const id = setInterval(() => {
      v += Math.random() * 12
      if (v >= 100) { v = 100; clearInterval(id); setTimeout(onDone, 400) }
      setPct(Math.floor(v))
    }, 60)
    return () => clearInterval(id)
  }, [onDone])

  return (
    <motion.div className="loader" exit={{ opacity: 0, scale: 1.04 }} transition={{ duration: 0.7, ease: [0.16,1,0.3,1] }}>
      {/* Orbs */}
      <div className="orb orb-em" style={{ width: 600, height: 600, top: '50%', left: '50%', transform: 'translate(-50%,-50%)' }} />

      {/* Brand + icon */}
      <motion.div
        initial={{ scale: 0.4, opacity: 0, rotate: -20 }}
        animate={{ scale: 1, opacity: 1, rotate: 0 }}
        transition={{ duration: 1, ease: [0.16,1,0.3,1] }}
        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}
      >
        <motion.div
          animate={{ rotate: [0, 10, -8, 6, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            width: 100, height: 100, borderRadius: 24,
            background: 'linear-gradient(135deg,#10B981,#059669)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 80px rgba(16,185,129,0.5)',
          }}
        >
          <Zap size={52} color="white" strokeWidth={2.5} />
        </motion.div>
        <div className="loader-brand">
          Vistar<span className="g-em">AI</span>
        </div>
        <div style={{ fontSize: 13, color: 'var(--text-3)', fontFamily: 'var(--mono)', letterSpacing: '0.12em' }}>
          DISTRIBUTION INTELLIGENCE
        </div>
      </motion.div>

      {/* Counter */}
      <div className="loader-counter mono">{String(pct).padStart(2, '0')}%</div>

      {/* Progress line */}
      <div style={{ position: 'absolute', bottom: 0, left: 0, height: 2, background: 'linear-gradient(90deg,var(--em),var(--em-2))', width: `${pct}%`, transition: 'width 0.06s', borderRadius: 1 }} />
    </motion.div>
  )
}

/* ─── Animated text reveal ─── */
function Reveal({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-10% 0px' })
  return (
    <div ref={ref} style={{ overflow: 'hidden' }}>
      <motion.div
        className={className}
        initial={{ y: '110%', opacity: 0 }}
        animate={inView ? { y: 0, opacity: 1 } : {}}
        transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.div>
    </div>
  )
}

/* ─── Reveal fade-up ─── */
function FadeUp({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-8% 0px' })
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  )
}

/* ─── Magnetic button ─── */
function MagneticBtn({ children, className = '', ...props }: any) {
  const ref = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0); const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 300, damping: 25 })
  const sy = useSpring(y, { stiffness: 300, damping: 25 })

  const handleMove = (e: React.MouseEvent) => {
    const el = ref.current!; const r = el.getBoundingClientRect()
    x.set((e.clientX - r.left - r.width / 2) * 0.35)
    y.set((e.clientY - r.top - r.height / 2) * 0.35)
  }
  const handleLeave = () => { x.set(0); y.set(0) }

  return (
    <motion.div ref={ref} style={{ x: sx, y: sy }} onMouseMove={handleMove} onMouseLeave={handleLeave}>
      <motion.button className={`btn ${className}`} whileTap={{ scale: 0.96 }} {...props}>
        {children}
      </motion.button>
    </motion.div>
  )
}

/* ─── Horizontal module ticker ─── */
const MODULES = ['Dealer Reactivation Engine', 'White Space Discovery', 'Geospatial Intelligence', 'Demand Signal AI', 'SKU Optimizer', 'Territory Expansion', 'Market Penetration Simulator', 'Executive Copilot', 'AI Agent Orchestration', 'Boardroom Mode']

function Ticker() {
  return (
    <div style={{ overflow: 'hidden', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', padding: '14px 0', background: 'rgba(16,185,129,0.03)' }}>
      <div className="ticker-track">
        {[...MODULES, ...MODULES].map((m, i) => (
          <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 32, padding: '0 32px', fontSize: 13, fontWeight: 500, color: 'var(--text-2)', whiteSpace: 'nowrap' }}>
            <span style={{ width: 4, height: 4, borderRadius: '50%', background: 'var(--em)', display: 'inline-block' }} />
            {m}
          </span>
        ))}
      </div>
    </div>
  )
}

/* ─── Module card (Impressa full-screen black) ─── */
const MODULE_CARDS = [
  { num: '/01', emoji: '🔄', name: 'Dealer Reactivation', cat: 'AI Engine', color: '#10B981', desc: 'XGBoost + LightGBM predicts which dormant dealers will restart — and when.' },
  { num: '/02', emoji: '🗺️', name: 'White Space Discovery', cat: 'Geospatial', color: '#6366F1', desc: 'Satellite + census data reveals untapped territories before competitors do.' },
  { num: '/03', emoji: '📡', name: 'Demand Signal Intel', cat: 'Real-time AI', color: '#F59E0B', desc: 'Aggregates Google Trends, retailer data & social signals into demand forecasts.' },
  { num: '/04', emoji: '📦', name: 'SKU Optimizer', cat: 'ML Engine', color: '#EC4899', desc: 'Price elasticity + association rules determine the perfect product mix per zone.' },
  { num: '/05', emoji: '🚀', name: 'Territory Expansion', cat: 'Strategy AI', color: '#8B5CF6', desc: 'Generates expansion roadmaps with VistarScore™, revenue projections and timelines.' },
  { num: '/06', emoji: '🤖', name: 'AI Agent System', cat: 'Multi-Agent', color: '#10B981', desc: '6 autonomous CrewAI agents — from market expansion to board-level reporting.' },
]

function ModuleCard({ mod, index }: { mod: typeof MODULE_CARDS[0]; index: number }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-20%' })
  const [hovered, setHovered] = useState(false)

  return (
    <motion.section
      ref={ref}
      className="module-card"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      id={`module-${index}`}
    >
      {/* ── LineWaves WebGL background ── */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 0, opacity: hovered ? 0.55 : 0.25, transition: 'opacity 0.7s ease', mixBlendMode: 'screen' }}>
        <LineWaves
          speed={0.25}
          brightness={0.35}
          warpIntensity={0.8}
          color1={mod.color}
          color2={mod.color}
          color3="#ffffff"
          rotation={index % 2 === 0 ? -30 : 30}
          colorCycleSpeed={0.6}
          enableMouseInteraction={hovered}
          mouseInfluence={1.5}
        />
      </div>

      {/* Number */}
      <motion.div
        className="module-card-num"
        initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}}
        transition={{ delay: 0.2 }}
        style={{ position: 'relative', zIndex: 2 }}
      >
        {mod.num}
      </motion.div>

      {/* Center emoji orb */}
      <motion.div
        className="module-card-bg"
        initial={{ scale: 0, opacity: 0 }}
        animate={inView ? { scale: 1, opacity: 1 } : {}}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
        style={{
          background: `radial-gradient(circle at center, ${mod.color}28 0%, ${mod.color}08 40%, transparent 70%)`,
          filter: `drop-shadow(0 0 100px ${mod.color}60)`,
          position: 'relative', zIndex: 2,
        }}
        whileHover={{ scale: 1.08 }}
      >
        <motion.span
          style={{ fontSize: 'clamp(72px,10vw,160px)' }}
          animate={{ rotate: hovered ? [0, -8, 8, 0] : 0 }}
          transition={{ duration: 0.6 }}
        >
          {mod.emoji}
        </motion.span>
      </motion.div>

      {/* Name left */}
      <div style={{ position: 'absolute', left: 32, bottom: 80, zIndex: 2 }}>
        <motion.div
          initial={{ x: -60, opacity: 0 }}
          animate={inView ? { x: 0, opacity: 1 } : {}}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
        >
          <div style={{ fontSize: 'clamp(22px,2.8vw,42px)', fontWeight: 800, letterSpacing: '-0.03em', color: 'white', lineHeight: 1.1 }}>
            {mod.name}
          </div>
          <div style={{ marginTop: 12, fontSize: 14, color: 'rgba(255,255,255,0.5)', maxWidth: 340, lineHeight: 1.6 }}>
            {mod.desc}
          </div>
        </motion.div>
      </div>

      {/* Category right */}
      <motion.div
        className="module-card-cat"
        initial={{ x: 60, opacity: 0 }}
        animate={inView ? { x: 0, opacity: 1 } : {}}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
        style={{ bottom: 80, top: 'auto', fontSize: 12, position: 'absolute', zIndex: 2 }}
      >
        {mod.cat}
      </motion.div>

      {/* Year */}
      <div className="module-card-year" style={{ position: 'relative', zIndex: 2 }}>©2026</div>

      {/* Hover color overlay */}
      <motion.div
        style={{ position: 'absolute', inset: 0, zIndex: 1, background: `linear-gradient(135deg, ${mod.color}10 0%, transparent 60%)` }}
        animate={{ opacity: hovered ? 1 : 0 }}
        transition={{ duration: 0.4 }}
      />
    </motion.section>
  )
}

/* ─── Stats section ─── */
const STATS = [
  { value: '25–30%', label: 'Dealer Reactivation Rate', sub: 'vs. 8% industry average' },
  { value: '40%', label: 'Cost Reduction', sub: 'optimized delivery routes' },
  { value: '2×', label: 'Market Expansion Speed', sub: 'white space identification' },
  { value: '₹4.2Cr', label: 'Revenue Unlocked', sub: 'per district cluster' },
]

/* ─── Brand Logos for Loop ─── */
const brandLogos = [
  { node: <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, fontWeight: 700, color: 'var(--text)' }}><Activity size={18} color="var(--em)" /> Hindustan Unilever</div>, title: "HUL" },
  { node: <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, fontWeight: 700, color: 'var(--text)' }}><Shield size={18} color="var(--em)" /> ITC Limited</div>, title: "ITC" },
  { node: <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, fontWeight: 700, color: 'var(--text)' }}><Target size={18} color="var(--em)" /> Britannia</div>, title: "Britannia" },
  { node: <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, fontWeight: 700, color: 'var(--text)' }}><Globe size={18} color="var(--em)" /> Nestlé India</div>, title: "Nestle" },
  { node: <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, fontWeight: 700, color: 'var(--text)' }}><Award size={18} color="var(--em)" /> Procter & Gamble</div>, title: "P&G" },
  { node: <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, fontWeight: 700, color: 'var(--text)' }}><Zap size={18} color="var(--em)" /> Coca-Cola</div>, title: "Coca-Cola" },
]

/* ─── Main Landing ─── */
export default function Landing() {
  const [loaded, setLoaded] = useState(false)
  const containerRef = useRef(null)
  const { scrollYProgress } = useScroll({ target: containerRef })
  const heroY = useTransform(scrollYProgress, [0, 0.15], [0, -80])
  const heroOpacity = useTransform(scrollYProgress, [0, 0.12], [1, 0])

  return (
    <ClickSpark sparkColor="#10B981" sparkSize={12} sparkRadius={28} sparkCount={8} duration={550} extraScale={1.2}>
    <div ref={containerRef}>
      {/* Loader */}
      <AnimatePresence mode="wait">
        {!loaded && <Loader key="loader" onDone={() => setLoaded(true)} />}
      </AnimatePresence>

      {/* ── NAV ── */}
      <motion.nav
        className="nav"
        initial={{ y: -80, opacity: 0 }}
        animate={loaded ? { y: 0, opacity: 1 } : {}}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
      >
        {/* Left: logo + time */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <Link to="/" className="nav-logo">
            <div className="nav-logo-dot">
              <Zap size={14} color="white" strokeWidth={2.5} />
            </div>
            Vistar<span style={{ color: 'var(--em)' }}>AI</span>
          </Link>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, opacity: 0.45 }}>
            <span style={{ fontFamily: 'var(--mono)', fontSize: 11 }}>IST</span>
            <LiveClock />
          </div>
        </div>

        {/* Center: nav links with GooeyNav */}
        <div className="nav-center" style={{ display: 'flex', alignItems: 'center' }}>
          <GooeyNav
            items={[
              { label: 'Platform', href: '#platform' },
              { label: 'Modules', href: '#modules' },
              { label: 'Intelligence', href: '#intelligence' },
              { label: 'Pricing', href: '#pricing' },
            ]}
          />
        </div>

        {/* Right: CTA */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text-3)' }}>vistarai@platform.ai</span>
          <Link to="/dashboard">
            <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
              <button className="btn btn-primary btn-sm">
                Launch Platform <ArrowUpRight size={13} />
              </button>
            </motion.div>
          </Link>
        </div>
      </motion.nav>

      {/* ── HERO ── */}
      <section className="section" style={{ minHeight: '100vh', justifyContent: 'flex-end', paddingBottom: 80 }}>
        {/* Plasma WebGL background */}
        <div style={{ position: 'absolute', inset: 0, zIndex: 0, opacity: 0.55, mixBlendMode: 'screen' }}>
          <Plasma
            color="#10B981"
            speed={0.5}
            direction="forward"
            scale={1.2}
            opacity={0.85}
            mouseInteractive={true}
          />
        </div>
        {/* Dark vignette over plasma */}
        <div style={{ position: 'absolute', inset: 0, zIndex: 1, background: 'radial-gradient(ellipse at center, rgba(12,12,16,0.1) 0%, rgba(12,12,16,0.75) 70%, rgba(12,12,16,0.97) 100%)', pointerEvents: 'none' }} />
        {/* Subtle bottom fade */}
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '30%', zIndex: 1, background: 'linear-gradient(to bottom, transparent, var(--bg))', pointerEvents: 'none' }} />

        <motion.div style={{ y: heroY, opacity: heroOpacity, position: 'relative', zIndex: 2 }}>
          {/* Pill label */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={loaded ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.5, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            style={{ marginBottom: 32 }}
          >
            <span className="badge badge-green">
              <span className="live-dot" style={{ width: 6, height: 6 }} />
              AI-Powered Distribution Intelligence
            </span>
          </motion.div>

          {/* Headline */}
          <div style={{ overflow: 'hidden' }}>
            <motion.h1
              className="display-xl"
              initial={{ y: '110%' }}
              animate={loaded ? { y: 0 } : {}}
              transition={{ delay: 0.6, duration: 1, ease: [0.16, 1, 0.3, 1] }}
              style={{ maxWidth: '14ch' }}
            >
              Turn Dormant<br />
              Dealers into<br />
              <span className="g-em">Revenue Engines.</span>
            </motion.h1>
          </div>

          {/* Subtext + CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={loaded ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.9, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            style={{ marginTop: 40, display: 'flex', alignItems: 'flex-start', gap: 64 }}
          >
            <p style={{ fontSize: 17, color: 'var(--text-2)', maxWidth: 420, lineHeight: 1.65 }}>
              VistarAI transforms traditional push-based distribution into a predictive demand-pull ecosystem — surfacing opportunities your sales team can't see.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, flexShrink: 0 }}>
              <Link to="/dashboard">
                <MagneticBtn className="btn-primary btn-lg">
                  Launch Platform <ArrowUpRight size={16} />
                </MagneticBtn>
              </Link>
              <MagneticBtn className="btn-outline btn-lg">
                Watch Simulation
              </MagneticBtn>
            </div>
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={loaded ? { opacity: 1 } : {}}
          transition={{ delay: 1.4 }}
          style={{ position: 'absolute', bottom: 32, left: 32, display: 'flex', alignItems: 'center', gap: 10 }}
        >
          <motion.div
            style={{ width: 20, height: 34, borderRadius: 10, border: '1.5px solid rgba(255,255,255,0.2)', display: 'flex', justifyContent: 'center', paddingTop: 6 }}
          >
            <motion.div
              style={{ width: 3, height: 8, background: 'var(--em)', borderRadius: 2 }}
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
            />
          </motion.div>
          <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text-3)' }}>Scroll to explore</span>
        </motion.div>
      </section>

      {/* ── TICKER ── */}
      <Ticker />

      {/* ── TRUSTED BY LOGO LOOP ── */}
      <section style={{ padding: '48px 0 32px', background: 'var(--bg-2)', borderBottom: '1px solid var(--border)', overflow: 'hidden' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 32px', marginBottom: 24, textAlign: 'center' }}>
          <span className="label" style={{ fontSize: 10, letterSpacing: '0.15em' }}>Trusted by Leading FMCG Brands</span>
        </div>
        <LogoLoop
          logos={brandLogos}
          speed={50}
          gap={60}
          logoHeight={32}
          fadeOut={true}
          fadeOutColor="var(--bg-2)"
          pauseOnHover={true}
          scaleOnHover={true}
        />
      </section>

      {/* ── FLOWING MENU — AI Platform Navigator ── */}
      <section style={{ height: '60vh', minHeight: 380, position: 'relative', overflow: 'hidden' }} id="platform-nav">
        <FlowingMenu
          items={[
            { link: '/dashboard/reactivation', text: 'Dealer Reactivation Engine', image: 'https://picsum.photos/seed/vistar1/600/400' },
            { link: '/dashboard/map',          text: 'Geospatial Intelligence',    image: 'https://picsum.photos/seed/vistar2/600/400' },
            { link: '/dashboard/whitespace',   text: 'White Space Discovery',      image: 'https://picsum.photos/seed/vistar3/600/400' },
            { link: '/dashboard/sku',          text: 'SKU Optimizer',              image: 'https://picsum.photos/seed/vistar4/600/400' },
            { link: '/dashboard/agents',       text: 'AI Agent Orchestration',     image: 'https://picsum.photos/seed/vistar5/600/400' },
            { link: '/dashboard/copilot',      text: 'Executive Copilot',          image: 'https://picsum.photos/seed/vistar6/600/400' },
          ]}
          speed={18}
          textColor="rgba(240,240,245,0.85)"
          bgColor="#0C0C10"
          marqueeBgColor="#10B981"
          marqueeTextColor="#0C0C10"
          borderColor="rgba(255,255,255,0.06)"
        />
      </section>

      {/* ── PROBLEM / SOLUTION (Impressa bracketed heading) ── */}
      <section className="section" id="platform" style={{ background: 'var(--bg-2)' }}>
        <div className="orb orb-blue" style={{ width: 600, height: 600, bottom: '-20%', right: '-10%' }} />
        <div style={{ maxWidth: 1200, margin: '0 auto', width: '100%' }}>
          <FadeUp>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
              <span className="label">The Problem</span>
              <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
              <span className="label">01</span>
            </div>
          </FadeUp>

          <div style={{ overflow: 'hidden' }}>
            <Reveal>
              <h2 className="display-lg">
                ⟨VistarAI — ©2026⟩
              </h2>
            </Reveal>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, marginTop: 80 }}>
            <div>
              <Reveal delay={0.1}>
                <div style={{ fontSize: 'clamp(22px,3vw,48px)', fontWeight: 900, letterSpacing: '-0.03em', lineHeight: 1.1, color: 'var(--text-2)' }}>
                  Traditional distribution is<br />
                  <span style={{ color: 'var(--text)' }}>blind, reactive, and broken.</span>
                </div>
              </Reveal>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24, paddingTop: 8 }}>
              {[
                { icon: '📉', title: 'Push-based chaos', desc: 'Sales reps manually activate dealers with no data — missing 60% of opportunities.' },
                { icon: '🗺️', title: 'Territory blindness', desc: 'White space markets go undiscovered for years while competitors move in.' },
                { icon: '📦', title: 'SKU misalignment', desc: 'Wrong products in wrong markets — ₹100Cr+ in annual revenue left on the table.' },
              ].map((item, i) => (
                <FadeUp key={i} delay={i * 0.12}>
                  <div className="card" style={{ padding: '20px 24px', display: 'flex', gap: 16 }}>
                    <span style={{ fontSize: 24 }}>{item.icon}</span>
                    <div>
                      <div style={{ fontWeight: 700, marginBottom: 4 }}>{item.title}</div>
                      <div style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 1.5 }}>{item.desc}</div>
                    </div>
                  </div>
                </FadeUp>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── MODULE CARDS (full-screen Impressa style) ── */}
      <div id="modules">
        {/* Horizontal module nav */}
        <div style={{ background: 'var(--bg)', padding: '20px 32px', borderBottom: '1px solid var(--border)', display: 'flex', gap: 48, overflowX: 'auto' }}>
          <span className="label" style={{ whiteSpace: 'nowrap', flexShrink: 0 }}>AI Modules</span>
          {MODULE_CARDS.map((m, i) => (
            <a key={i} href={`#module-${i}`} style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text-3)', whiteSpace: 'nowrap', textDecoration: 'none', transition: 'color 0.2s' }}
              onMouseEnter={e => (e.currentTarget.style.color = 'var(--em)')}
              onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-3)')}
            >
              {m.num} {m.name}
            </a>
          ))}
        </div>

        {MODULE_CARDS.map((mod, i) => <ModuleCard key={i} mod={mod} index={i} />)}
      </div>

      {/* ── STATS (Impressa giant numbers) ── */}
      <section className="section" id="intelligence" style={{ background: 'var(--bg-2)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', width: '100%' }}>
          <FadeUp>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 80 }}>
              <span className="label">Impact</span>
              <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
              <span className="label">02</span>
            </div>
          </FadeUp>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1px', background: 'var(--border)' }}>
            {STATS.map((s, i) => (
              <FadeUp key={i} delay={i * 0.1}>
                <div style={{ padding: '64px 48px', background: 'var(--bg-2)' }}>
                  <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text-3)', marginBottom: 20, letterSpacing: '0.1em' }}>
                    {String(i + 1).padStart(2, '0')}
                  </div>
                  <div style={{ fontSize: 'clamp(48px, 6vw, 88px)', fontWeight: 900, letterSpacing: '-0.04em', lineHeight: 1, color: 'var(--text)', marginBottom: 16 }}>
                    <span className="g-em">{s.value}</span>
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--text)', marginBottom: 8 }}>{s.label}</div>
                  <div style={{ fontSize: 13, color: 'var(--text-3)' }}>{s.sub}</div>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ── VISTAR SCORE section ── */}
      <section className="section" style={{ background: 'var(--bg)' }}>
        <div className="orb orb-em" style={{ width: 700, height: 700, top: '50%', left: '30%', transform: 'translate(-50%, -50%)' }} />
        <div style={{ maxWidth: 1200, margin: '0 auto', width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, alignItems: 'center' }}>
          <div>
            <FadeUp>
              <span className="label" style={{ marginBottom: 24, display: 'block' }}>Proprietary Score</span>
            </FadeUp>
            <div style={{ overflow: 'hidden' }}>
              <Reveal>
                <div className="display-lg">
                  VistarScore™
                </div>
              </Reveal>
            </div>
            <FadeUp delay={0.2}>
              <p style={{ marginTop: 28, fontSize: 16, color: 'var(--text-2)', lineHeight: 1.7, maxWidth: 420 }}>
                Our proprietary 0–100 composite index combining demand signals, population density, dealer distribution, competitor pressure, and logistics cost into a single actionable number.
              </p>
            </FadeUp>
            <FadeUp delay={0.35}>
              <div style={{ marginTop: 40, display: 'flex', gap: 16 }}>
                <Link to="/dashboard">
                  <button className="btn btn-primary btn-lg">Explore Platform <ArrowUpRight size={15} /></button>
                </Link>
              </div>
            </FadeUp>
          </div>

          {/* Animated score widget */}
          <FadeUp delay={0.2}>
            <ScoreWidget />
          </FadeUp>
        </div>
      </section>

      {/* ── ROI CALCULATOR ── */}
      <section className="section" id="pricing" style={{ background: 'var(--bg-2)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', width: '100%' }}>
          <FadeUp>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 64 }}>
              <span className="label">ROI Calculator</span>
              <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
              <span className="label">03</span>
            </div>
          </FadeUp>
          <ROICalculator />
        </div>
      </section>

      {/* ── CASE STUDY ── */}
      <section className="section" style={{ background: 'var(--bg)', overflow: 'hidden' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', width: '100%' }}>
          <FadeUp>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 64 }}>
              <span className="label">Case Study</span>
              <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
              <span className="label">04</span>
            </div>
          </FadeUp>
          <div style={{ overflow: 'hidden', marginBottom: 48 }}>
            <Reveal>
              <div className="display-md" style={{ color: 'var(--text-2)' }}>
                "Activate 12 dealers in Gorakhpur cluster and introduce SKU-A 500g pack to unlock{' '}
                <span className="g-em">₹1.8 Cr annual revenue.</span>"
              </div>
            </Reveal>
          </div>
          <FadeUp delay={0.3}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12, padding: '12px 20px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10 }}>
              <span style={{ fontSize: 20 }}>🤖</span>
              <span style={{ fontSize: 13, color: 'var(--text-2)' }}>Generated by <strong style={{ color: 'var(--em)' }}>VistarAI Executive Agent</strong> — 2.1s</span>
            </div>
          </FadeUp>
        </div>
      </section>

      {/* ── PRICING ── */}
      <section className="section" id="pricing" style={{ background: 'var(--bg-2)', position: 'relative', overflow: 'hidden' }}>
        {/* FloatingLines background */}
        <div style={{ position: 'absolute', inset: 0, zIndex: 0, opacity: 0.45, mixBlendMode: 'screen', pointerEvents: 'none' }}>
          <FloatingLines
            enabledWaves={['top', 'middle', 'bottom']}
            lineCount={[8, 12, 16]}
            lineDistance={[6, 5, 4]}
            bendRadius={4.5}
            bendStrength={-0.45}
            interactive={true}
            parallax={true}
            linesGradient={['#10B981', '#059669', '#34D399', '#6EE7B7']}
          />
        </div>
        
        {/* Dark radial gradient overlay to ensure text is highly readable */}
        <div style={{ position: 'absolute', inset: 0, zIndex: 1, background: 'radial-gradient(circle at center, rgba(12,12,16,0.3) 0%, rgba(12,12,16,0.85) 100%)', pointerEvents: 'none' }} />

        <div style={{ maxWidth: 1200, margin: '0 auto', width: '100%', position: 'relative', zIndex: 2 }}>
          <FadeUp>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 64 }}>
              <span className="label">Pricing</span>
              <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
              <span className="label">05</span>
            </div>
          </FadeUp>
          <PricingCards />
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="section" style={{ background: 'var(--bg)', minHeight: '70vh', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
        {/* Plasma subtle background for CTA */}
        <div style={{ position: 'absolute', inset: 0, zIndex: 0, opacity: 0.3, mixBlendMode: 'screen' }}>
          <Plasma
            color="#10B981"
            speed={0.3}
            direction="pingpong"
            scale={1.8}
            opacity={0.7}
            mouseInteractive={false}
          />
        </div>
        <div style={{ position: 'absolute', inset: 0, zIndex: 1, background: 'radial-gradient(ellipse at center, rgba(12,12,16,0.4) 0%, rgba(12,12,16,0.85) 80%)', pointerEvents: 'none' }} />
        <div style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ overflow: 'hidden', marginBottom: 32 }}>
            <Reveal>
              <div className="display-xl">
                Ready to pull, not push?
              </div>
            </Reveal>
          </div>
          <FadeUp delay={0.2}>
            <p style={{ fontSize: 18, color: 'var(--text-2)', maxWidth: 480, margin: '0 auto 48px', lineHeight: 1.6 }}>
              Join FMCG leaders using VistarAI to discover hidden revenue and activate dormant markets.
            </p>
          </FadeUp>
          <FadeUp delay={0.35}>
            <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/dashboard">
                <MagneticBtn className="btn-primary btn-lg">
                  Launch Platform <ArrowUpRight size={16} />
                </MagneticBtn>
              </Link>
              <MagneticBtn className="btn-outline btn-lg">
                Book a Demo
              </MagneticBtn>
            </div>
          </FadeUp>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ borderTop: '1px solid var(--border)', padding: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="nav-logo-dot" style={{ width: 24, height: 24, borderRadius: 6 }}>
            <Zap size={11} color="white" strokeWidth={2.5} />
          </div>
          <span style={{ fontWeight: 800, fontSize: 14 }}>Vistar<span style={{ color: 'var(--em)' }}>AI</span></span>
        </div>
        <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--text-3)' }}>© 2026 VistarAI · AI Distribution Intelligence</span>
        <div style={{ display: 'flex', gap: 24 }}>
          {['Privacy', 'Terms', 'Contact'].map(l => (
            <a key={l} href="#" style={{ fontSize: 12, color: 'var(--text-3)', textDecoration: 'none', transition: 'color 0.2s' }}
              onMouseEnter={e => (e.currentTarget.style.color = 'var(--em)')}
              onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-3)')}
            >{l}</a>
          ))}
        </div>
      </footer>
    </div>
    </ClickSpark>
  )
}

/* ─── Score Widget ─── */
function ScoreWidget() {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  const zones = [
    { name: 'Gorakhpur, UP', score: 88, type: 'opportunity' },
    { name: 'Muzaffarpur, Bihar', score: 82, type: 'opportunity' },
    { name: 'Nashik, MH', score: 76, type: 'opportunity' },
    { name: 'Jodhpur, RJ', score: 61, type: 'neutral' },
    { name: 'Kalaburagi, KA', score: 44, type: 'risk' },
  ]
  return (
    <div ref={ref} className="card" style={{ padding: 32 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
        <div>
          <div className="label" style={{ marginBottom: 6 }}>VistarScore™ Leaderboard</div>
          <div style={{ fontWeight: 700, fontSize: 15 }}>Top Expansion Zones</div>
        </div>
        <span className="badge badge-green">Live</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {zones.map((z, i) => (
          <motion.div
            key={i}
            initial={{ x: 40, opacity: 0 }}
            animate={inView ? { x: 0, opacity: 1 } : {}}
            transition={{ delay: i * 0.1, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <span style={{ fontSize: 13, fontWeight: 500 }}>{z.name}</span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span className={`badge badge-${z.type === 'opportunity' ? 'green' : z.type === 'risk' ? 'red' : 'blue'}`} style={{ fontSize: 10 }}>
                  {z.type}
                </span>
                <span style={{ fontFamily: 'var(--mono)', fontSize: 13, fontWeight: 700, color: z.type === 'opportunity' ? 'var(--em)' : z.type === 'risk' ? '#EF4444' : 'var(--text-2)' }}>
                  {z.score}
                </span>
              </div>
            </div>
            <div className="progress">
              <motion.div
                className="progress-fill"
                style={{ background: z.type === 'opportunity' ? 'linear-gradient(90deg,#10B981,#34D399)' : z.type === 'risk' ? 'linear-gradient(90deg,#EF4444,#F87171)' : 'linear-gradient(90deg,#6366F1,#818CF8)' }}
                initial={{ width: 0 }}
                animate={inView ? { width: `${z.score}%` } : {}}
                transition={{ delay: i * 0.1 + 0.3, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

/* ─── ROI Calculator ─── */
function ROICalculator() {
  const [dealers, setDealers] = useState(50)
  const [avgRev, setAvgRev] = useState(2)
  const recovery = Math.round(dealers * avgRev * 0.27 * 10) / 10
  const expansion = Math.round(dealers * avgRev * 0.18 * 10) / 10
  const total = Math.round((recovery + expansion) * 10) / 10

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 36 }}>
        <div>
          <div className="label" style={{ marginBottom: 12 }}>Dormant dealers in network</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 8 }}>
            <input type="range" min={10} max={500} value={dealers} onChange={e => setDealers(+e.target.value)}
              style={{ flex: 1, accentColor: 'var(--em)', cursor: 'pointer', background: 'transparent', border: 'none' }} />
            <span style={{ fontFamily: 'var(--mono)', fontSize: 20, fontWeight: 700, color: 'var(--em)', minWidth: 48, textAlign: 'right' }}>{dealers}</span>
          </div>
        </div>
        <div>
          <div className="label" style={{ marginBottom: 12 }}>Avg revenue per dealer (₹L/month)</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 8 }}>
            <input type="range" min={0.5} max={25} step={0.5} value={avgRev} onChange={e => setAvgRev(+e.target.value)}
              style={{ flex: 1, accentColor: 'var(--em)', cursor: 'pointer', background: 'transparent', border: 'none' }} />
            <span style={{ fontFamily: 'var(--mono)', fontSize: 20, fontWeight: 700, color: 'var(--em)', minWidth: 48, textAlign: 'right' }}>₹{avgRev}L</span>
          </div>
        </div>
      </div>
      <div className="card" style={{ padding: 32 }}>
        <div className="label" style={{ marginBottom: 24 }}>Projected Annual Recovery</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {[
            { label: 'Dealer Reactivation', value: recovery, color: 'var(--em)' },
            { label: 'Market Expansion', value: expansion, color: '#6366F1' },
          ].map((item, i) => (
            <div key={i}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontSize: 13, color: 'var(--text-2)' }}>{item.label}</span>
                <span style={{ fontFamily: 'var(--mono)', fontWeight: 700, color: item.color }}>₹{item.value}Cr</span>
              </div>
              <div className="progress">
                <motion.div className="progress-fill" style={{ background: item.color, width: `${Math.min(item.value / 20 * 100, 100)}%` }} />
              </div>
            </div>
          ))}
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 20, marginTop: 4 }}>
            <div className="label" style={{ marginBottom: 8 }}>Total Opportunity</div>
            <motion.div
              key={total}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              style={{ fontSize: 'clamp(32px, 5vw, 56px)', fontWeight: 900, letterSpacing: '-0.04em' }}
              className="g-em"
            >
              ₹{total} Cr
            </motion.div>
            <div style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 4, fontFamily: 'var(--mono)' }}>per year · conservative estimate</div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ─── Pricing Cards ─── */
const PLANS = [
  { name: 'Starter', price: '₹2.4L', period: '/year', features: ['Up to 100 dealers', '3 states', 'Reactivation Engine', 'Basic heatmaps', 'Email support'], highlight: false },
  { name: 'Growth', price: '₹8.4L', period: '/year', features: ['Up to 500 dealers', 'Pan-India coverage', 'All 6 AI modules', 'Geospatial intelligence', 'Copilot (50 queries/day)', 'Boardroom export'], highlight: true },
  { name: 'Enterprise', price: 'Custom', period: '', features: ['Unlimited dealers', 'Multi-brand support', 'Custom AI agents', 'Private LLM deployment', 'Dedicated CSM', 'SLA guarantee'], highlight: false },
]

function PricingCards() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
      {PLANS.map((p, i) => (
        <FadeUp key={i} delay={i * 0.1}>
          <BorderGlow
            animated={i === 1}
            glowColor={p.highlight ? '160 72 60' : '240 60 70'}
            backgroundColor="#13131A"
            borderRadius={16}
            glowRadius={36}
            glowIntensity={p.highlight ? 1.4 : 0.9}
            colors={p.highlight ? ['#10B981', '#34D399', '#059669'] : ['#6366F1', '#818CF8', '#4F46E5']}
            style={{ height: '100%' }}
          >
            <div style={{ padding: 32, height: '100%', display: 'flex', flexDirection: 'column' }}>
            {p.highlight && <div className="badge badge-green" style={{ marginBottom: 20 }}>Most Popular</div>}
            <div className="label" style={{ marginBottom: 12 }}>{p.name}</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginBottom: 28 }}>
              <span style={{ fontSize: 'clamp(28px,3.5vw,44px)', fontWeight: 900, letterSpacing: '-0.03em', color: p.highlight ? 'var(--em)' : 'var(--text)' }}>{p.price}</span>
              <span style={{ fontSize: 13, color: 'var(--text-3)' }}>{p.period}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 28 }}>
              {p.features.map((f, j) => (
                <div key={j} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: 'var(--text-2)' }}>
                  <span style={{ color: 'var(--em)', fontSize: 16, lineHeight: 1 }}>✓</span>
                  {f}
                </div>
              ))}
            </div>
              <Link to="/dashboard" style={{ marginTop: 'auto', display: 'block' }}>
                <button className={`btn w-full ${p.highlight ? 'btn-primary' : 'btn-outline'}`} style={{ width: '100%', justifyContent: 'center' }}>
                  {p.price === 'Custom' ? 'Contact Sales' : 'Get Started'} <ArrowUpRight size={13} />
                </button>
              </Link>
            </div>
          </BorderGlow>
        </FadeUp>
      ))}
    </div>
  )
}
