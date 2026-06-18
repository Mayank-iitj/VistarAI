import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Cpu, Play, CheckCircle2, ChevronDown } from 'lucide-react'

const AGENTS = [
  { id: 'market_expansion', name: 'Market Expansion Agent', icon: '🗺️', desc: 'Identifies white space territories and generates expansion roadmaps with ROI projections.', color: '#10B981', capabilities: ['Territory scoring', 'Competitor analysis', 'ROI modeling', 'Expansion roadmap'] },
  { id: 'dealer_recovery', name: 'Dealer Recovery Agent', icon: '🔄', desc: 'Activates dormant dealers through targeted nudges, scheme recommendations, and outreach.', color: '#6366F1', capabilities: ['Dormancy scoring', 'Campaign design', 'Recovery playbooks', 'Outreach automation'] },
  { id: 'demand_forecast', name: 'Demand Forecast Agent', icon: '📈', desc: 'Aggregates multi-source demand signals and generates 90-day SKU-level forecasts.', color: '#F59E0B', capabilities: ['Signal aggregation', 'Google Trends', 'Retail data', 'Seasonal adjustment'] },
  { id: 'route_optimizer', name: 'Route Optimization Agent', icon: '🚛', desc: 'Redesigns delivery routes to maximize coverage and reduce cost-to-serve.', color: '#EC4899', capabilities: ['TSP solving', 'Multi-depot routing', 'Cost optimization', 'Coverage maximization'] },
  { id: 'sku_optimizer', name: 'SKU Portfolio Agent', icon: '📦', desc: 'Recommends optimal product mix per dealer segment using price elasticity models.', color: '#8B5CF6', capabilities: ['Price elasticity', 'Portfolio analysis', 'Bundle design', 'Margin optimization'] },
  { id: 'board_report', name: 'Boardroom Report Agent', icon: '📊', desc: 'Generates executive-ready PDF reports with insights, KPIs, and strategic recommendations.', color: '#0EA5E9', capabilities: ['PDF generation', 'Executive narrative', 'KPI compilation', 'Data visualization'] },
]

interface AgentRun {
  agentId: string
  status: 'running' | 'done' | 'error'
  steps: string[]
  result?: any
}

export default function Agents() {
  const [runs, setRuns] = useState<Record<string, AgentRun>>({})
  const [expanded, setExpanded] = useState<string | null>(null)

  const runAgent = async (agentId: string) => {
    const mockSteps: Record<string, string[]> = {
      market_expansion: ['Analyzing 23 districts...', 'Scoring VistarScore™...', 'Mapping competitor density...', 'Generating expansion roadmap...', 'Calculating ROI projections...'],
      dealer_recovery: ['Scanning 26 dormant dealers...', 'Computing reactivation scores...', 'Building recovery playbooks...', 'Generating outreach campaigns...'],
      demand_forecast: ['Pulling Google Trends signals...', 'Aggregating retailer data...', 'Running LSTM forecast model...', 'Adjusting for seasonality...', 'Generating 90-day forecast...'],
      route_optimizer: ['Loading delivery points...', 'Running TSP solver...', 'Optimizing multi-depot routes...', 'Calculating cost savings...'],
      sku_optimizer: ['Analyzing price elasticity...', 'Running market basket analysis...', 'Scoring SKU portfolio...', 'Generating recommendations...'],
      board_report: ['Compiling KPIs...', 'Generating AI narrative...', 'Building visualizations...', 'Exporting PDF...'],
    }

    const steps = mockSteps[agentId] || ['Processing...']
    setRuns(r => ({ ...r, [agentId]: { agentId, status: 'running', steps: [] } }))
    setExpanded(agentId)

    for (let i = 0; i < steps.length; i++) {
      await new Promise(r => setTimeout(r, 600 + Math.random() * 400))
      setRuns(prev => ({
        ...prev,
        [agentId]: { ...prev[agentId], steps: [...prev[agentId].steps, steps[i]] }
      }))
    }

    await new Promise(r => setTimeout(r, 400))
    setRuns(prev => ({ ...prev, [agentId]: { ...prev[agentId], status: 'done', result: { message: 'Task completed successfully', insights: 3, recommendations: 8 } } }))
  }

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}>
        <div className="label" style={{ marginBottom: 6 }}>MULTI-AGENT SYSTEM</div>
        <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 4 }}>AI Agent Orchestration</h1>
        <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 24 }}>6 autonomous CrewAI agents — deploy individually or as a full pipeline</p>
      </motion.div>

      {/* Full pipeline button */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
        style={{ marginBottom: 28 }}>
        <div className="card" style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'linear-gradient(135deg, rgba(16,185,129,0.08) 0%, var(--surface) 100%)', borderColor: 'var(--border-em)' }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>Run Full Pipeline</div>
            <div style={{ fontSize: 13, color: 'var(--text-2)' }}>Deploy all 6 agents in sequence — complete distribution intelligence in ~5 minutes</div>
          </div>
          <button className="btn btn-primary btn-lg" onClick={() => AGENTS.forEach((a, i) => setTimeout(() => runAgent(a.id), i * 1200))}>
            <Cpu size={16} /> Run All Agents
          </button>
        </div>
      </motion.div>

      {/* Agent grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
        {AGENTS.map((agent, i) => {
          const run = runs[agent.id]
          return (
            <motion.div key={agent.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
            >
              <div className="card" style={{ padding: 24, borderColor: run?.status === 'done' ? agent.color + '40' : undefined, background: run?.status === 'done' ? `${agent.color}06` : undefined }}>
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <div style={{ width: 44, height: 44, borderRadius: 12, background: `${agent.color}15`, border: `1px solid ${agent.color}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>
                      {agent.icon}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14, color: 'var(--text)' }}>{agent.name}</div>
                      <div style={{ fontSize: 11, color: agent.color, fontFamily: 'var(--mono)', marginTop: 2 }}>
                        {run?.status === 'running' ? '● Running' : run?.status === 'done' ? '✓ Complete' : '○ Idle'}
                      </div>
                    </div>
                  </div>
                  {run?.status === 'done' && <CheckCircle2 size={18} color={agent.color} />}
                  {run?.status === 'running' && <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}><Cpu size={18} color={agent.color} /></motion.div>}
                </div>

                <div style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 1.6, marginBottom: 16 }}>{agent.desc}</div>

                {/* Capabilities */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
                  {agent.capabilities.map(cap => (
                    <span key={cap} className="badge" style={{ fontSize: 10, background: `${agent.color}12`, color: agent.color, border: `1px solid ${agent.color}25` }}>{cap}</span>
                  ))}
                </div>

                {/* Progress steps */}
                <AnimatePresence>
                  {expanded === agent.id && run?.steps.length > 0 && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                      style={{ overflow: 'hidden', marginBottom: 16 }}>
                      <div style={{ background: 'var(--bg)', borderRadius: 8, padding: '12px 14px', border: '1px solid var(--border)' }}>
                        {run.steps.map((step, j) => (
                          <motion.div key={j} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                            style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--text-2)', padding: '4px 0' }}>
                            <CheckCircle2 size={11} color={agent.color} />
                            {step}
                          </motion.div>
                        ))}
                        {run.status === 'running' && <div style={{ paddingTop: 6 }}><TypingDots color={agent.color} /></div>}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Actions */}
                <div style={{ display: 'flex', gap: 10 }}>
                  <button
                    className="btn btn-sm"
                    style={{
                      flex: 1, justifyContent: 'center', fontSize: 12,
                      background: `linear-gradient(135deg, ${agent.color}, ${agent.color}cc)`,
                      color: 'white', border: 'none',
                    }}
                    onClick={() => runAgent(agent.id)}
                    disabled={run?.status === 'running'}
                  >
                    <Play size={12} /> {run?.status === 'running' ? 'Running…' : run?.status === 'done' ? 'Run Again' : 'Deploy Agent'}
                  </button>
                  {run?.steps.length > 0 && (
                    <button className="btn btn-outline btn-sm" onClick={() => setExpanded(expanded === agent.id ? null : agent.id)}>
                      <ChevronDown size={13} style={{ transform: expanded === agent.id ? 'rotate(180deg)' : 'none', transition: 'transform 0.3s' }} />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

function TypingDots({ color = 'var(--em)' }: { color?: string }) {
  return (
    <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
      {[0, 1, 2].map(i => (
        <motion.div key={i} style={{ width: 5, height: 5, borderRadius: '50%', background: color }}
          animate={{ y: [0, -5, 0] }} transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.12 }} />
      ))}
    </div>
  )
}
