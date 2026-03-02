import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import {
  format, startOfMonth, endOfMonth, startOfWeek, endOfWeek,
  eachDayOfInterval, isToday, isSameMonth, addMonths, subMonths,
  parseISO,
} from 'date-fns'
import { useTransactions } from '../hooks/useTransactions'
import { useSettings } from '../hooks/useSettings'
import { getCategoryMeta } from '../utils/categories'
import { formatCurrency, formatDate } from '../utils/formatters'

const pageVariants = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] } },
  exit:    { opacity: 0, transition: { duration: 0.1 } },
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function Calendar() {
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectedDay, setSelectedDay] = useState(null)

  const { transactions, isLoading } = useTransactions()
  const { settings } = useSettings()
  const currency = settings.currency || 'INR'
  const isDark = (settings.theme || 'dark') === 'dark'

  // Precompute daily totals for heatmap
  const dailyTotals = useMemo(() => {
    const totals = {}
    transactions.filter(t => t.type === 'expense').forEach(t => {
      if (t.date) totals[t.date] = (totals[t.date] || 0) + t.amount
    })
    return totals
  }, [transactions])

  const maxExpense = useMemo(() => Math.max(1, ...Object.values(dailyTotals)), [dailyTotals])

  const getHeatColor = (dateStr) => {
    const amount = dailyTotals[dateStr] || 0
    if (amount === 0) return 'transparent'
    const ratio = amount / maxExpense
    const opacity = (ratio * 0.65 + 0.12).toFixed(2)
    return `rgba(99, 102, 241, ${opacity})`
  }

  // Build calendar grid
  const monthStart = startOfMonth(currentMonth)
  const monthEnd   = endOfMonth(currentMonth)
  const gridStart  = startOfWeek(monthStart)
  const gridEnd    = endOfWeek(monthEnd)
  const days       = eachDayOfInterval({ start: gridStart, end: gridEnd })

  const selectedTransactions = useMemo(() => {
    if (!selectedDay) return []
    return transactions.filter(t => t.date === selectedDay)
  }, [transactions, selectedDay])

  const monthTotal = useMemo(() => {
    const key = format(currentMonth, 'yyyy-MM')
    return transactions
      .filter(t => t.type === 'expense' && t.date?.startsWith(key))
      .reduce((s, t) => s + t.amount, 0)
  }, [transactions, currentMonth])

  // Theme-aware colors
  const cellBorder = isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)'
  const headerBorder = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)'

  return (
    <>
      <motion.div
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        className="page-scroll pb-safe"
      >
        <div className="px-5 pt-12">
          {/* Header */}
          <div className="mb-5">
            <h1 className="text-2xl font-bold page-title">Calendar</h1>
            <p className="text-sm text-muted mt-1">Tap a day to see expenses</p>
          </div>

          {/* Month navigator */}
          <div className="flex items-center justify-between mb-4">
            <button onClick={() => setCurrentMonth(m => subMonths(m, 1))}
              className="w-9 h-9 rounded-xl flex items-center justify-center glass-card">
              <ChevronLeft size={17} className="icon-adaptive" />
            </button>
            <div className="text-center">
              <h2 className="text-base font-bold page-title">{format(currentMonth, 'MMMM yyyy')}</h2>
              <p className="text-xs text-muted">Total: {formatCurrency(monthTotal, currency)}</p>
            </div>
            <button onClick={() => setCurrentMonth(m => addMonths(m, 1))}
              className="w-9 h-9 rounded-xl flex items-center justify-center glass-card">
              <ChevronRight size={17} className="icon-adaptive" />
            </button>
          </div>

          {/* Calendar grid */}
          <div className="glass-card overflow-hidden">
            {/* Weekday headers */}
            <div className="grid grid-cols-7 border-b" style={{ borderColor: headerBorder }}>
              {WEEKDAYS.map(day => (
                <div key={day} className="py-2 text-center">
                  <span className="text-[10px] font-semibold text-muted uppercase tracking-wider">{day}</span>
                </div>
              ))}
            </div>

            {/* Day cells */}
            <div className="grid grid-cols-7">
              {days.map((day, i) => {
                const dateStr = format(day, 'yyyy-MM-dd')
                const inMonth = isSameMonth(day, currentMonth)
                const today   = isToday(day)
                const selected = selectedDay === dateStr
                const heatColor = inMonth ? getHeatColor(dateStr) : 'transparent'
                const hasExpense = inMonth && dailyTotals[dateStr] > 0

                // Day number text color — theme-aware
                let dayColor
                if (!inMonth) {
                  dayColor = isDark ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.2)'
                } else if (selected || today) {
                  dayColor = '#fff'
                } else {
                  dayColor = isDark ? 'rgba(255,255,255,0.82)' : 'rgba(0,0,0,0.78)'
                }

                // Today ring border
                const todayBorder = today && !selected
                  ? `1px solid ${isDark ? 'rgba(255,255,255,0.3)' : 'rgba(99,102,241,0.6)'}`
                  : 'none'

                // Today background (not selected)
                const todayBg = today && !selected
                  ? (isDark ? 'rgba(255,255,255,0.12)' : 'rgba(99,102,241,0.12)')
                  : 'transparent'

                return (
                  <motion.button
                    key={dateStr}
                    whileTap={{ scale: 0.88 }}
                    onClick={() => {
                      if (!inMonth) return
                      setSelectedDay(prev => prev === dateStr ? null : dateStr)
                    }}
                    className="relative flex flex-col items-center justify-center py-2 aspect-square"
                    style={{
                      background: heatColor,
                      borderRight: (i + 1) % 7 !== 0 ? `1px solid ${cellBorder}` : 'none',
                      borderBottom: i < days.length - 7 ? `1px solid ${cellBorder}` : 'none',
                    }}
                  >
                    {/* Day number circle */}
                    <div
                      className="w-7 h-7 flex items-center justify-center rounded-full text-xs font-semibold"
                      style={{
                        background: selected
                          ? 'linear-gradient(135deg, #6366f1, #8b5cf6)'
                          : todayBg,
                        color: dayColor,
                        boxShadow: selected ? '0 2px 10px rgba(99,102,241,0.4)' : undefined,
                        border: todayBorder,
                      }}
                    >
                      {format(day, 'd')}
                    </div>

                    {/* Dot indicator for expense */}
                    {hasExpense && !selected && (
                      <div className="absolute bottom-1.5 w-1 h-1 rounded-full"
                        style={{ background: isDark ? 'rgba(99,102,241,0.9)' : 'rgba(99,102,241,0.7)' }} />
                    )}
                  </motion.button>
                )
              })}
            </div>
          </div>

          {/* Heatmap legend */}
          <div className="flex items-center justify-end gap-2 mt-3 mb-2">
            <span className="text-[10px] text-muted">Low</span>
            {[0.12, 0.3, 0.5, 0.7, 0.85].map(op => (
              <div key={op} className="w-4 h-4 rounded-sm"
                style={{ background: `rgba(99, 102, 241, ${op})` }} />
            ))}
            <span className="text-[10px] text-muted">High</span>
          </div>

          <div className="h-4" />
        </div>
      </motion.div>

      {/* Day detail bottom sheet */}
      <AnimatePresence>
        {selectedDay && (
          <>
            <motion.div
              className="modal-overlay"
              style={{ alignItems: 'flex-end' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedDay(null)}
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 350, damping: 35 }}
              className="modal-sheet"
              style={{
                position: 'fixed',
                bottom: 0,
                left: 0,
                right: 0,
                zIndex: 110,
                borderRadius: '24px 24px 0 0',
                borderBottom: 'none',
                maxHeight: '70vh',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                paddingBottom: 'calc(env(safe-area-inset-bottom,0px) + 16px)',
              }}
            >
              <div className="flex justify-center pt-3 flex-shrink-0">
                <div className="w-10 h-1 rounded-full modal-handle" />
              </div>

              <div className="flex items-center justify-between px-5 py-4 flex-shrink-0">
                <div>
                  <h3 className="text-lg font-bold page-title">{formatDate(selectedDay)}</h3>
                  <p className="text-sm text-muted">{selectedTransactions.length} transaction{selectedTransactions.length !== 1 ? 's' : ''}</p>
                </div>
                <button
                  onClick={() => setSelectedDay(null)}
                  className="w-8 h-8 rounded-full flex items-center justify-center modal-close-btn"
                >
                  <X size={16} className="icon-adaptive" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5">
                {selectedTransactions.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="text-4xl mb-3">🎉</div>
                    <p className="page-title font-semibold">No spending today!</p>
                    <p className="text-muted text-sm mt-1">Great financial discipline</p>
                  </div>
                ) : (
                  <div className="space-y-2 pb-4">
                    {selectedTransactions.map(t => {
                      const meta = getCategoryMeta(t.category)
                      const isIncome = t.type === 'income'
                      return (
                        <div key={t.id}
                          className="flex items-center gap-3 glass-card px-4 py-3">
                          <div className="w-10 h-10 rounded-full flex items-center justify-center text-lg"
                            style={{ background: meta.color + '1a', border: `1px solid ${meta.color}33` }}>
                            {meta.emoji}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold page-title truncate">{t.description}</p>
                            <p className="text-xs text-muted">{meta.label}</p>
                          </div>
                          <span className="text-sm font-bold flex-shrink-0"
                            style={{ color: isIncome ? '#4ade80' : '#f87171' }}>
                            {isIncome ? '+' : '-'}{formatCurrency(t.amount, currency)}
                          </span>
                        </div>
                      )
                    })}

                    {/* Daily total */}
                    {selectedTransactions.some(t => t.type === 'expense') && (
                      <div className="flex items-center justify-between px-4 py-3 rounded-xl mt-2"
                        style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.15)' }}>
                        <span className="text-sm font-semibold page-title">Total Spent</span>
                        <span className="text-base font-bold" style={{ color: '#f87171' }}>
                          {formatCurrency(selectedTransactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0), currency)}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
