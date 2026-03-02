import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  BarChart, Bar,
} from 'recharts'
import { useTransactions } from '../hooks/useTransactions'
import { useSettings } from '../hooks/useSettings'
import { getCategoryMeta } from '../utils/categories'
import { formatCurrency, formatCurrencyCompact, getWeekRanges, getMonthRanges } from '../utils/formatters'
import { ChartSkeleton } from '../components/LoadingSkeleton'
import { isWithinInterval, parseISO } from 'date-fns'

const pageVariants = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] } },
  exit:    { opacity: 0, transition: { duration: 0.1 } },
}

const CHART_TOOLTIP_STYLE = {
  contentStyle: {
    background: 'rgba(16,16,28,0.97)',
    border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: 12,
    backdropFilter: 'blur(20px)',
    color: '#ffffff',
    fontSize: 13,
    fontFamily: 'Inter, sans-serif',
    boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
  },
  itemStyle: { color: '#ffffff', fontSize: 13 },
  labelStyle: { color: 'rgba(255,255,255,0.6)', fontSize: 11, marginBottom: 4 },
  cursor: { fill: 'rgba(255,255,255,0.04)' },
  wrapperStyle: { outline: 'none' },
}

const AXIS_STYLE = {
  stroke: 'rgba(255,255,255,0.12)',
  tick: { fill: 'rgba(255,255,255,0.4)', fontSize: 11, fontFamily: 'Inter' },
}

const TABS = ['Pie', 'Line', 'Bar']

function CustomPieLabel({ cx, cy, totalExpenses, currency }) {
  return (
    <text x={cx} y={cy} textAnchor="middle" fill="white">
      <tspan x={cx} dy="-8" fontSize="11" fill="rgba(255,255,255,0.5)">Total Spent</tspan>
      <tspan x={cx} dy="20" fontSize="15" fontWeight="700" fill="white">
        {formatCurrencyCompact(totalExpenses, currency)}
      </tspan>
    </text>
  )
}

export default function Charts() {
  const [activeTab, setActiveTab] = useState('Pie')
  const { transactions, isLoading, getByDateRange, totalExpenses } = useTransactions()
  const { settings } = useSettings()
  const currency = settings.currency || 'INR'

  const pieData = useMemo(() => {
    const totals = {}
    transactions.filter(t => t.type === 'expense').forEach(t => {
      totals[t.category] = (totals[t.category] || 0) + t.amount
    })
    return Object.entries(totals)
      .map(([cat, value]) => ({ name: cat, value, meta: getCategoryMeta(cat) }))
      .sort((a, b) => b.value - a.value)
  }, [transactions])

  const lineData = useMemo(() => {
    const weeks = getWeekRanges(8)
    return weeks.map(({ start, end, label }) => {
      const weekTxns = transactions.filter(t => {
        if (!t.date || t.type !== 'expense') return false
        try { return isWithinInterval(parseISO(t.date), { start, end }) } catch { return false }
      })
      return {
        week: label,
        amount: weekTxns.reduce((s, t) => s + t.amount, 0),
      }
    })
  }, [transactions])

  const barData = useMemo(() => {
    const months = getMonthRanges(6)
    return months.map(({ start, end, label }) => {
      const monthTxns = transactions.filter(t => {
        if (!t.date) return false
        try { return isWithinInterval(parseISO(t.date), { start, end }) } catch { return false }
      })
      return {
        month: label,
        income: monthTxns.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0),
        expenses: monthTxns.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
      }
    })
  }, [transactions])

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="page-scroll pb-safe"
    >
      <div className="px-5 pt-12">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold page-title">Analytics</h1>
          <p className="text-sm text-muted mt-1">Your spending insights</p>
        </div>

        {/* Tab switcher */}
        <div className="flex gap-1 p-1 rounded-2xl mb-6 glass-card">
          {TABS.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 text-muted"
              style={activeTab === tab ? {
                background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                color: '#fff',
                boxShadow: '0 2px 12px rgba(99,102,241,0.35)',
              } : {}}
            >
              {tab === 'Pie' ? '🥧 ' : tab === 'Line' ? '📈 ' : '📊 '}{tab}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="space-y-4">
            <ChartSkeleton />
          </div>
        ) : (
          <>
            {/* PIE CHART */}
            {activeTab === 'Pie' && (
              <motion.div
                key="pie"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                <div className="glass-card p-4">
                  <h3 className="text-sm font-semibold page-title mb-4">Spending by Category</h3>
                  {pieData.length === 0 ? (
                    <div className="flex flex-col items-center py-12 gap-3">
                      <div className="text-5xl">🥧</div>
                      <p className="page-title font-semibold text-sm">No expense data yet</p>
                      <p className="text-muted text-xs text-center">Add some transactions to see your spending breakdown</p>
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height={280}>
                      <PieChart>
                        <defs>
                          {pieData.map((entry, i) => (
                            <radialGradient key={i} id={`pieGrad${i}`} cx="50%" cy="50%" r="50%">
                              <stop offset="0%" stopColor={entry.meta.color} stopOpacity={0.9} />
                              <stop offset="100%" stopColor={entry.meta.color} stopOpacity={0.7} />
                            </radialGradient>
                          ))}
                        </defs>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          innerRadius={70}
                          outerRadius={105}
                          paddingAngle={3}
                          dataKey="value"
                          stroke="none"
                        >
                          {pieData.map((entry, i) => (
                            <Cell key={i} fill={entry.meta.color} opacity={0.85} />
                          ))}
                        </Pie>
                        <Tooltip
                          {...CHART_TOOLTIP_STYLE}
                          formatter={(value, name) => [formatCurrency(value, currency), name]}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </div>

                {/* Category breakdown list */}
                {pieData.length > 0 && (
                  <div className="glass-card overflow-hidden">
                    {pieData.map((item, i) => {
                      const pct = totalExpenses > 0 ? (item.value / totalExpenses * 100) : 0
                      return (
                        <div key={item.name}
                          className="flex items-center gap-3 px-4 py-3"
                          style={i < pieData.length - 1 ? { borderBottom: '1px solid rgba(255,255,255,0.04)' } : {}}>
                          <span className="text-xl">{item.meta.emoji}</span>
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="text-sm font-semibold page-title">{item.name}</span>
                              <span className="text-sm font-bold page-title">{formatCurrency(item.value, currency)}</span>
                            </div>
                            <div className="h-1.5 rounded-full w-full" style={{ background: 'rgba(255,255,255,0.08)' }}>
                              <div
                                className="h-1.5 rounded-full"
                                style={{ width: `${pct}%`, background: item.meta.color }}
                              />
                            </div>
                          </div>
                          <span className="text-xs text-muted w-10 text-right">{pct.toFixed(0)}%</span>
                        </div>
                      )
                    })}
                  </div>
                )}
              </motion.div>
            )}

            {/* LINE CHART */}
            {activeTab === 'Line' && (
              <motion.div
                key="line"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-4"
              >
                <div className="glass-card p-4">
                  <h3 className="text-sm font-semibold page-title mb-4">Weekly Spending Trend</h3>
                  {lineData.every(d => d.amount === 0) ? (
                    <div className="flex flex-col items-center py-12 gap-3">
                      <div className="text-5xl">📈</div>
                      <p className="page-title font-semibold text-sm">No weekly data yet</p>
                      <p className="text-muted text-xs text-center">Start adding expenses to track weekly trends</p>
                    </div>
                  ) : (
                  <ResponsiveContainer width="100%" height={260}>
                    <LineChart data={lineData} margin={{ top: 5, right: 10, bottom: 5, left: -15 }}>
                      <defs>
                        <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#6366f1" />
                          <stop offset="100%" stopColor="#8b5cf6" />
                        </linearGradient>
                        <linearGradient id="lineAreaGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#6366f1" stopOpacity={0.15} />
                          <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="4 4" vertical={false} />
                      <XAxis
                        dataKey="week"
                        stroke={AXIS_STYLE.stroke}
                        tick={AXIS_STYLE.tick}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        stroke={AXIS_STYLE.stroke}
                        tick={AXIS_STYLE.tick}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={v => formatCurrencyCompact(v)}
                      />
                      <Tooltip
                        {...CHART_TOOLTIP_STYLE}
                        formatter={(v) => [formatCurrency(v, currency), 'Spent']}
                      />
                      <Line
                        type="monotone"
                        dataKey="amount"
                        stroke="url(#lineGrad)"
                        strokeWidth={3}
                        dot={{ fill: '#6366f1', strokeWidth: 2, stroke: '#fff', r: 4 }}
                        activeDot={{ r: 6, fill: '#8b5cf6', stroke: '#fff', strokeWidth: 2 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                  )}
                </div>

                {/* Stats row */}
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: 'Avg/Week', value: lineData.length > 0 ? lineData.reduce((s, d) => s + d.amount, 0) / lineData.filter(d => d.amount > 0).length || 0 : 0 },
                    { label: 'Peak Week', value: Math.max(...lineData.map(d => d.amount)) },
                  ].map(({ label, value }) => (
                    <div key={label} className="glass-card p-4">
                      <p className="text-xs text-muted mb-1">{label}</p>
                      <p className="text-lg font-bold page-title">{formatCurrency(value, currency)}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* BAR CHART */}
            {activeTab === 'Bar' && (
              <motion.div
                key="bar"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-4"
              >
                <div className="glass-card p-4">
                  <h3 className="text-sm font-semibold page-title mb-4">Monthly Income vs Expenses</h3>
                  {barData.every(d => d.income === 0 && d.expenses === 0) ? (
                    <div className="flex flex-col items-center py-12 gap-3">
                      <div className="text-5xl">📊</div>
                      <p className="page-title font-semibold text-sm">No monthly data yet</p>
                      <p className="text-muted text-xs text-center">Add transactions to compare income vs expenses</p>
                    </div>
                  ) : (
                    <>
                      <ResponsiveContainer width="100%" height={260}>
                        <BarChart data={barData} margin={{ top: 5, right: 10, bottom: 5, left: -15 }} barGap={4}>
                          <CartesianGrid stroke="rgba(255,255,255,0.05)" strokeDasharray="4 4" vertical={false} />
                          <XAxis
                            dataKey="month"
                            stroke={AXIS_STYLE.stroke}
                            tick={AXIS_STYLE.tick}
                            axisLine={false}
                            tickLine={false}
                          />
                          <YAxis
                            stroke={AXIS_STYLE.stroke}
                            tick={AXIS_STYLE.tick}
                            axisLine={false}
                            tickLine={false}
                            tickFormatter={v => formatCurrencyCompact(v)}
                          />
                          <Tooltip
                            {...CHART_TOOLTIP_STYLE}
                            formatter={(v, name) => [formatCurrency(v, currency), name.charAt(0).toUpperCase() + name.slice(1)]}
                          />
                          <Bar dataKey="income" fill="rgba(34,197,94,0.75)" radius={[6, 6, 0, 0]} name="income" />
                          <Bar dataKey="expenses" fill="rgba(239,68,68,0.75)" radius={[6, 6, 0, 0]} name="expenses" />
                        </BarChart>
                      </ResponsiveContainer>
                      {/* Legend */}
                      <div className="flex justify-center gap-6 mt-3">
                        {[{ color: 'rgba(34,197,94,0.8)', label: 'Income' }, { color: 'rgba(239,68,68,0.8)', label: 'Expenses' }].map(({ color, label }) => (
                          <div key={label} className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-sm" style={{ background: color }} />
                            <span className="text-xs text-muted">{label}</span>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </motion.div>
            )}
          </>
        )}

        <div className="h-4" />
      </div>
    </motion.div>
  )
}
