import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { copilotApi } from '../lib/api'
import { Send, Sparkles, Lightbulb } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'

interface Message {
  id: number
  role: 'user' | 'assistant'
  content: string
  response?: any
  loading?: boolean
}

const SUGGESTIONS = [
  'Show top 50 dormant dealers',
  'Which district has highest growth potential?',
  'How much revenue can we recover in Bihar?',
  'Which SKU should be launched in UP?',
  'What is VistarScore for Gorakhpur?',
  'Identify white space territories in Maharashtra',
]

function TypingDots() {
  return (
    <div style={{ display: 'flex', gap: 4, alignItems: 'center', padding: '8px 0' }}>
      {[0, 1, 2].map(i => (
        <motion.div key={i}
          style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--em)' }}
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </div>
  )
}

function ResponseCard({ response }: { response: any }) {
  if (!response) return null

  const isTable = response.type === 'table' && Array.isArray(response.data) && response.data.length > 0
  const hasChart = response.chart

  // Chart data for bar
  const chartData = isTable && hasChart
    ? response.data.map((row: any) => ({
        name: Object.values(row)[0] as string,
        value: typeof Object.values(row)[1] === 'number' ? Object.values(row)[1] : parseFloat(Object.values(row)[1] as string) || 0,
      }))
    : null

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
      {/* Insight header */}
      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 16 }}>
        <div style={{ width: 28, height: 28, borderRadius: 8, background: 'var(--em-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Lightbulb size={14} color="var(--em)" />
        </div>
        <div style={{ fontSize: 14, color: 'var(--text)', lineHeight: 1.7 }}>{response.insight}</div>
      </div>

      {/* Table */}
      {isTable && (
        <div style={{ background: 'var(--surface-2)', borderRadius: 10, overflow: 'hidden', border: '1px solid var(--border)', marginBottom: chartData ? 16 : 0 }}>
          <table className="table">
            <thead>
              <tr>
                {Object.keys(response.data[0]).map((k: string) => (
                  <th key={k}>{k.replace(/_/g, ' ')}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {response.data.map((row: any, i: number) => (
                <tr key={i}>
                  {Object.values(row).map((v: any, j: number) => (
                    <td key={j} style={{ color: typeof v === 'number' && v > 0.7 ? 'var(--em)' : undefined, fontFamily: typeof v === 'number' ? 'var(--mono)' : undefined }}>
                      {typeof v === 'number' ? (v > 1 ? v.toLocaleString() : `${(v * 100).toFixed(0)}%`) : String(v)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Non-table data */}
      {!isTable && response.data?.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginBottom: 16 }}>
          {response.data.map((d: any, i: number) => (
            <div key={i} style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 10, padding: '14px 16px' }}>
              <div style={{ fontSize: 11, color: 'var(--text-3)', marginBottom: 6 }}>{d.metric || d.district || d.sku}</div>
              <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--em)' }}>{d.value || d.potential || d.action}</div>
              {d.trend && <div style={{ fontSize: 12, color: d.trend === '↑' ? 'var(--em)' : '#EF4444', marginTop: 4 }}>{d.trend}</div>}
            </div>
          ))}
        </div>
      )}

      {/* Chart */}
      {chartData && chartData.length > 0 && (
        <div style={{ background: 'var(--surface-2)', borderRadius: 10, padding: 16, border: '1px solid var(--border)' }}>
          <div style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 12, fontFamily: 'var(--mono)' }}>
            {response.chart.label}
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 9 }} />
              <YAxis tick={{ fontSize: 9 }} />
              <Tooltip contentStyle={{ background: 'var(--surface-2)', border: '1px solid var(--border-em)', borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {chartData.map((_: any, i: number) => (
                  <Cell key={i} fill={i === 0 ? '#10B981' : i === 1 ? '#34D399' : '#6EE7B7'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </motion.div>
  )
}

export default function Copilot() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 0,
      role: 'assistant',
      content: 'Hello! I\'m VistarAI Copilot. Ask me anything about your distribution network — dealer performance, market opportunities, SKU recommendations, or revenue projections.',
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const send = async (query: string) => {
    if (!query.trim() || loading) return
    const userMsg: Message = { id: Date.now(), role: 'user', content: query }
    const loadingMsg: Message = { id: Date.now() + 1, role: 'assistant', content: '', loading: true }
    setMessages(m => [...m, userMsg, loadingMsg])
    setInput('')
    setLoading(true)

    try {
      const res = await copilotApi.query(query)
      setMessages(m => m.map(msg => msg.loading ? { ...msg, loading: false, content: res.response.insight || 'Here are the insights:', response: res.response } : msg))
    } catch {
      setMessages(m => m.map(msg => msg.loading ? { ...msg, loading: false, content: 'Sorry, I couldn\'t process that query. Please try again.' } : msg))
    }
    setLoading(false)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 120px)' }}>
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}>
        <div className="label" style={{ marginBottom: 6 }}>NATURAL LANGUAGE AI</div>
        <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 4 }}>AI Copilot</h1>
        <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 20 }}>Ask in plain English — get insights, charts, and recommendations instantly</p>
      </motion.div>

      {/* Suggestions */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
        style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {SUGGESTIONS.map((s, i) => (
          <motion.button key={i} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            className="btn btn-outline btn-sm"
            style={{ fontSize: 11, display: 'flex', alignItems: 'center', gap: 6 }}
            onClick={() => send(s)}>
            <Sparkles size={11} color="var(--em)" /> {s}
          </motion.button>
        ))}
      </motion.div>

      {/* Chat */}
      <div className="card" style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', padding: 0 }}>
        {/* Messages */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <AnimatePresence>
            {messages.map(msg => (
              <motion.div key={msg.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
                style={{ display: 'flex', gap: 12, flexDirection: msg.role === 'user' ? 'row-reverse' : 'row' }}
              >
                {/* Avatar */}
                <div style={{
                  width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                  background: msg.role === 'user' ? 'linear-gradient(135deg,#6366F1,#4F46E5)' : 'linear-gradient(135deg,#10B981,#059669)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 14
                }}>
                  {msg.role === 'user' ? '👤' : '🤖'}
                </div>

                {/* Bubble */}
                <div style={{
                  maxWidth: '80%',
                  background: msg.role === 'user' ? 'rgba(99,102,241,0.12)' : 'var(--surface)',
                  border: `1px solid ${msg.role === 'user' ? 'rgba(99,102,241,0.25)' : 'var(--border)'}`,
                  borderRadius: msg.role === 'user' ? '16px 4px 16px 16px' : '4px 16px 16px 16px',
                  padding: '14px 18px',
                }}>
                  {msg.loading ? <TypingDots /> : (
                    <div style={{ fontSize: 14, lineHeight: 1.7 }}>
                      {msg.content && <div style={{ marginBottom: msg.response ? 16 : 0 }}>{msg.content}</div>}
                      {msg.response && <ResponseCard response={msg.response} />}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div style={{ borderTop: '1px solid var(--border)', padding: '16px 20px', display: 'flex', gap: 12 }}>
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send(input)}
            placeholder="Ask about dealers, markets, SKUs, revenue…"
            style={{ flex: 1, padding: '12px 16px', fontSize: 14, borderRadius: 12 }}
          />
          <motion.button
            className="btn btn-primary"
            onClick={() => send(input)}
            disabled={loading || !input.trim()}
            whileTap={{ scale: 0.95 }}
            style={{ padding: '12px 20px' }}
          >
            <Send size={15} />
          </motion.button>
        </div>
      </div>
    </div>
  )
}
