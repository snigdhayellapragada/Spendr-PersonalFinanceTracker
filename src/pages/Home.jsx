import { useState, useRef, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Bell, TrendingUp, TrendingDown, Trash2, RefreshCw, X, Pencil, Pin, Search } from 'lucide-react'
import { useTransactions } from '../hooks/useTransactions'
import { useSettings } from '../hooks/useSettings'
import { useNotifications } from '../hooks/useNotifications'
import { BalanceOrb } from '../components/BalanceOrb'
import { ParticleRain } from '../components/ParticleRain'
import { TransactionModal } from '../components/TransactionModal'
import { TransactionSkeleton } from '../components/LoadingSkeleton'
import { getCategoryMeta } from '../utils/categories'
import { formatCurrency, formatDate, getMonthKey } from '../utils/formatters'
import { db } from '../lib/db'
import { format } from 'date-fns'

const pageVariants = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] } },
  exit:    { opacity: 0, transition: { duration: 0.1 } },
}

const NOTIF_META = {
  budget_exceeded: { icon: '🚨', color: '#ef4444' },
  budget_warning:  { icon: '⚠️',  color: '#f59e0b' },
  income:          { icon: '💰', color: '#4ade80' },
  general:         { icon: '🔔', color: '#818cf8' },
}

const SORT_OPTIONS = ['newest', 'oldest', 'highest', 'lowest']
const SORT_LABELS  = { newest: '↓ Newest', oldest: '↑ Oldest', highest: '↓ Amount', lowest: '↑ Amount' }

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

function timeAgo(ts) {
  const diff = Date.now() - ts
  if (diff < 60000)    return 'just now'
  if (diff < 3600000)  return `${Math.floor(diff / 60000)}m ago`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
  return `${Math.floor(diff / 86400000)}d ago`
}

function haptic(pattern = 8) {
  if (navigator.vibrate) navigator.vibrate(pattern)
}

function NotificationsPanel({ notifications, unreadCount, onMarkRead, onClear, onClose }) {
  useEffect(() => {
    if (unreadCount > 0) {
      const t = setTimeout(onMarkRead, 600)
      return () => clearTimeout(t)
    }
  }, [])  // eslint-disable-line

  return (
    <>
      <motion.div
        className="modal-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', stiffness: 350, damping: 35 }}
        className="modal-sheet"
        style={{
          position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 110,
          borderRadius: '24px 24px 0 0',
          borderBottom: 'none',
          maxHeight: '72vh',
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
            <h3 className="text-lg font-bold page-title">Notifications</h3>
            {unreadCount > 0 && (
              <p className="text-xs text-muted mt-0.5">{unreadCount} unread</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            {notifications.length > 0 && (
              <button
                onClick={onClear}
                className="text-xs px-3 py-1.5 rounded-lg font-semibold"
                style={{ background: 'rgba(239,68,68,0.12)', color: '#ef4444' }}
              >
                Clear all
              </button>
            )}
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center modal-close-btn"
            >
              <X size={16} className="icon-adaptive" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 gap-3">
              <div className="text-4xl">🔕</div>
              <p className="page-title font-semibold text-sm">No notifications yet</p>
              <p className="text-muted text-xs text-center">
                Budget alerts and income updates will appear here
              </p>
            </div>
          ) : (
            <div className="space-y-2 pb-2">
              {notifications.map(n => {
                const meta = NOTIF_META[n.type] || NOTIF_META.general
                return (
                  <div
                    key={n.id}
                    className={`flex items-start gap-3 px-3 py-3 rounded-2xl notif-item ${n.read ? '' : 'notif-unread'}`}
                  >
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0 mt-0.5"
                      style={{ background: `${meta.color}22` }}
                    >
                      {meta.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold page-title leading-snug">{n.title}</p>
                        {!n.read && (
                          <div className="w-2 h-2 rounded-full flex-shrink-0 mt-1.5"
                            style={{ background: '#818cf8' }} />
                        )}
                      </div>
                      <p className="text-xs text-muted mt-0.5 leading-relaxed">{n.body}</p>
                      <p className="text-xs text-muted mt-1">{timeAgo(n.createdAt)}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </motion.div>
    </>
  )
}

function groupByDate(transactions) {
  const groups = {}
  transactions.forEach(t => {
    const key = t.date || 'Unknown'
    if (!groups[key]) groups[key] = []
    groups[key].push(t)
  })
  return Object.entries(groups).sort(([a], [b]) => b.localeCompare(a))
}

function SwipeableTransaction({ transaction, onDelete, onEdit, onPin, currency }) {
  const [swipeX, setSwipeX] = useState(0)
  const [isSwiping, setIsSwiping] = useState(false)
  const startX = useRef(0)
  const cat = getCategoryMeta(transaction.category)
  const isIncome  = transaction.type === 'income'
  const isSavings = transaction.category === 'Savings'
  const isPinned  = Boolean(transaction.pinned)

  const handleTouchStart = (e) => {
    startX.current = e.touches[0].clientX
    setIsSwiping(false)
  }

  const handleTouchMove = (e) => {
    const dx = e.touches[0].clientX - startX.current
    if (dx < 0) {
      setIsSwiping(true)
      setSwipeX(Math.max(dx, -150))
    }
  }

  const handleTouchEnd = () => {
    if (swipeX < -60) {
      setSwipeX(-150)
    } else {
      setSwipeX(0)
      setIsSwiping(false)
    }
  }

  const handleDelete = () => {
    haptic(20)
    onDelete(transaction.id)
  }

  const handleEdit = () => {
    haptic(8)
    setSwipeX(0)
    onEdit(transaction)
  }

  const handlePin = () => {
    haptic(8)
    setSwipeX(0)
    onPin(transaction.id)
  }

  return (
    <div className="relative overflow-hidden rounded-xl mb-1">
      {/* Action buttons revealed on swipe */}
      {swipeX < -20 && (
        <div
          className="absolute right-0 top-0 bottom-0 flex items-center"
          style={{ width: 150 }}
        >
          {/* Pin */}
          <button
            onClick={handlePin}
            className="flex-1 h-full flex items-center justify-center"
            style={{ background: isPinned ? 'rgba(99,102,241,0.15)' : 'rgba(99,102,241,0.1)' }}
          >
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: isPinned ? 'rgba(99,102,241,0.8)' : 'rgba(99,102,241,0.5)' }}>
              <Pin size={14} color="#fff" />
            </div>
          </button>
          {/* Edit */}
          <button
            onClick={handleEdit}
            className="flex-1 h-full flex items-center justify-center"
            style={{ background: 'rgba(59,130,246,0.1)' }}
          >
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(59,130,246,0.85)' }}>
              <Pencil size={14} color="#fff" />
            </div>
          </button>
          {/* Delete */}
          <button
            onClick={handleDelete}
            className="flex-1 h-full flex items-center justify-center"
            style={{ background: 'rgba(239,68,68,0.12)' }}
          >
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(239,68,68,0.85)' }}>
              <Trash2 size={14} color="#fff" />
            </div>
          </button>
        </div>
      )}

      <motion.div
        className="flex items-center gap-3 px-4 py-3 relative z-10"
        style={{
          x: swipeX,
          background: swipeX < -20 ? 'rgba(99,102,241,0.03)' : 'transparent',
          transition: isSwiping ? 'none' : 'transform 0.3s ease, background 0.2s',
        }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onClick={() => swipeX !== 0 && setSwipeX(0)}
      >
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center text-lg flex-shrink-0 relative"
          style={{ background: cat.color + '1a', border: `1px solid ${cat.color}33` }}
        >
          {cat.emoji}
          {isPinned && (
            <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', fontSize: 8 }}>
              📌
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold page-title truncate">{transaction.description}</p>
          <p className="text-xs text-muted">{cat.label} · {formatDate(transaction.date)}</p>
        </div>

        <span
          className="text-sm font-bold flex-shrink-0"
          style={{ color: isIncome ? '#4ade80' : isSavings ? '#818cf8' : '#f87171' }}
        >
          {isIncome ? '+' : '-'}{formatCurrency(transaction.amount, currency)}
        </span>
      </motion.div>
    </div>
  )
}

export default function Home() {
  const { transactions, totalIncome, totalExpenses, balance, addTransaction, editTransaction, deleteTransaction, togglePin, isLoading } = useTransactions()
  const { settings } = useSettings()
  const { notifications, unreadCount, notify, markAllRead, clearAll } = useNotifications()
  const [showModal, setShowModal]             = useState(false)
  const [editingTransaction, setEditingTransaction] = useState(null)
  const [showRain, setShowRain]               = useState(false)
  const [showNotifPanel, setShowNotifPanel]   = useState(false)
  const [isRefreshing, setIsRefreshing]       = useState(false)
  const [greetingText, setGreetingText]       = useState(getGreeting)
  const [sortBy, setSortBy]                   = useState('newest')
  const [thisMonthOnly, setThisMonthOnly]     = useState(false)
  const [searchQuery, setSearchQuery]         = useState('')
  const [showSearch, setShowSearch]           = useState(false)
  const pullStartY = useRef(0)
  const scrollRef  = useRef(null)

  const currency             = settings.currency || 'INR'
  const userName             = settings.userName || 'there'
  const firstName            = userName.split(' ')[0]
  const notificationsEnabled = settings.notifications !== false
  const dailyLimit           = settings.dailyLimit || 0

  // Update greeting every minute
  useEffect(() => {
    const interval = setInterval(() => setGreetingText(getGreeting()), 60000)
    return () => clearInterval(interval)
  }, [])

  const handleAddTransaction = useCallback(async (data) => {
    await addTransaction(data)

    if (notificationsEnabled) {
      if (data.type === 'income') {
        await notify(
          'Income logged 💰',
          `+${formatCurrency(parseFloat(data.amount), currency)} added to your balance`,
          { type: 'income', tag: 'income' }
        )
      } else {
        try {
          const monthKey = data.date.slice(0, 7)
          const [allTxns, budgets] = await Promise.all([
            db.transactions.where('date').startsWith(monthKey).toArray(),
            db.budgets.where('month').equals(monthKey).toArray(),
          ])
          const budget = budgets.find(b => b.category === data.category)
          if (budget) {
            const spent = allTxns
              .filter(t => t.type === 'expense' && t.category === data.category)
              .reduce((s, t) => s + t.amount, 0)
            const prevSpent = spent - parseFloat(data.amount)
            const pct     = (spent / budget.limit) * 100
            const prevPct = (prevSpent / budget.limit) * 100
            const cat = getCategoryMeta(data.category)

            if (pct >= 100 && prevPct < 100) {
              await notify(
                `${cat.emoji} ${data.category} budget exceeded!`,
                `You've spent ${formatCurrency(spent, currency)} — limit was ${formatCurrency(budget.limit, currency)}`,
                { type: 'budget_exceeded', tag: `budget-exceeded-${data.category}` }
              )
            } else if (pct >= 80 && prevPct < 80) {
              await notify(
                `${cat.emoji} ${data.category} at ${Math.floor(pct)}%`,
                `${formatCurrency(spent, currency)} of ${formatCurrency(budget.limit, currency)} budget used`,
                { type: 'budget_warning', tag: `budget-warning-${data.category}` }
              )
            }
          }
        } catch {
          // Budget check failed silently
        }
      }
    }

    if (data.type === 'income') {
      setShowRain(true)
      haptic([50, 30, 50])
    } else {
      haptic(30)
    }
  }, [addTransaction, notify, notificationsEnabled, currency])

  const handleEditTransaction = useCallback(async (data) => {
    if (!editingTransaction) return
    await editTransaction(editingTransaction.id, data)
    setEditingTransaction(null)
    haptic(10)
  }, [editTransaction, editingTransaction])

  const handleDelete = useCallback(async (id) => {
    await deleteTransaction(id)
  }, [deleteTransaction])

  const handleTouchStart = (e) => {
    if (scrollRef.current?.scrollTop === 0) {
      pullStartY.current = e.touches[0].clientY
    }
  }

  const handleTouchEnd = async (e) => {
    const dy = e.changedTouches[0].clientY - pullStartY.current
    if (dy > 70 && scrollRef.current?.scrollTop === 0) {
      setIsRefreshing(true)
      await new Promise(r => setTimeout(r, 800))
      setIsRefreshing(false)
    }
  }

  const cycleSort = () => {
    haptic(8)
    const idx = SORT_OPTIONS.indexOf(sortBy)
    setSortBy(SORT_OPTIONS[(idx + 1) % SORT_OPTIONS.length])
  }

  const toggleSearch = () => {
    haptic(8)
    if (showSearch) {
      setShowSearch(false)
      setSearchQuery('')
    } else {
      setShowSearch(true)
    }
  }

  // Build display list
  const thisMonthKey = getMonthKey(new Date())
  const baseList = thisMonthOnly
    ? transactions.filter(t => t.date?.startsWith(thisMonthKey))
    : transactions

  const searchedList = searchQuery.trim()
    ? baseList.filter(t =>
        t.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.category?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : baseList

  const sortedList = [...searchedList].sort((a, b) => {
    if (a.pinned && !b.pinned) return -1
    if (!a.pinned && b.pinned) return 1
    switch (sortBy) {
      case 'oldest':  return (a.date || '').localeCompare(b.date || '')
      case 'highest': return b.amount - a.amount
      case 'lowest':  return a.amount - b.amount
      default:        return (b.date || '').localeCompare(a.date || '')
    }
  }).slice(0, 50)

  const isAmountSort = sortBy === 'highest' || sortBy === 'lowest'
  const grouped = isAmountSort ? null : groupByDate(sortedList)

  // Daily limit data
  const todayStr   = format(new Date(), 'yyyy-MM-dd')
  const todaySpent = transactions
    .filter(t => t.type === 'expense' && t.date === todayStr)
    .reduce((sum, t) => sum + t.amount, 0)
  const dailyLimitPct = dailyLimit > 0 ? Math.min((todaySpent / dailyLimit) * 100, 100) : 0
  const isDailyOver   = dailyLimit > 0 && todaySpent > dailyLimit

  return (
    <>
      <motion.div
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        ref={scrollRef}
        className="page-scroll pb-safe"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Pull-to-refresh indicator */}
        <AnimatePresence>
          {isRefreshing && (
            <motion.div
              initial={{ y: -40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -40, opacity: 0 }}
              className="flex justify-center pt-4"
            >
              <RefreshCw size={20} className="text-indigo-400 animate-spin" />
            </motion.div>
          )}
        </AnimatePresence>

        <div className="px-5 pt-12">
          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <div>
              <p className="gradient-text text-xs font-bold tracking-widest uppercase mb-0.5">Spendr</p>
              <p className="text-sm font-medium text-muted">{greetingText},</p>
              <h1 className="text-2xl font-bold page-title">{firstName} 👋</h1>
            </div>

            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => { haptic(8); setShowNotifPanel(true) }}
              className="relative w-10 h-10 rounded-xl flex items-center justify-center glass-card bell-btn"
            >
              <Bell size={18} className={unreadCount > 0 ? 'bell-active' : 'bell-icon'} />
              <AnimatePresence>
                {unreadCount > 0 && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute -top-1 -right-1 min-w-[18px] h-[18px] rounded-full flex items-center justify-center px-1"
                    style={{ background: 'linear-gradient(135deg, #ef4444, #f97316)', fontSize: 10, fontWeight: 700, color: '#fff' }}
                  >
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          </div>

          {/* Balance Orb */}
          <div className="flex justify-center mb-6">
            {isLoading ? (
              <div className="skeleton rounded-full" style={{ width: 200, height: 200 }} />
            ) : (
              <BalanceOrb balance={balance} currency={currency} />
            )}
          </div>

          {/* Income / Expense cards */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <div className="glass-card p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                  style={{ background: 'rgba(34,197,94,0.15)' }}>
                  <TrendingUp size={15} style={{ color: '#4ade80' }} />
                </div>
                <span className="text-xs font-semibold text-muted uppercase tracking-wide">Income</span>
              </div>
              {isLoading ? (
                <div className="skeleton h-5 w-24 rounded" />
              ) : (
                <p className="text-lg font-bold" style={{ color: '#4ade80' }}>
                  {formatCurrency(totalIncome, currency)}
                </p>
              )}
            </div>

            <div className="glass-card p-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                  style={{ background: 'rgba(239,68,68,0.15)' }}>
                  <TrendingDown size={15} style={{ color: '#f87171' }} />
                </div>
                <span className="text-xs font-semibold text-muted uppercase tracking-wide">Expenses</span>
              </div>
              {isLoading ? (
                <div className="skeleton h-5 w-24 rounded" />
              ) : (
                <p className="text-lg font-bold" style={{ color: '#f87171' }}>
                  {formatCurrency(totalExpenses, currency)}
                </p>
              )}
            </div>
          </div>

          {/* Daily spending limit card */}
          {dailyLimit > 0 && !isLoading && (
            <div
              className="glass-card p-4 mb-6"
              style={isDailyOver ? { borderColor: 'rgba(239,68,68,0.35)', background: 'rgba(239,68,68,0.04)' } : {}}
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-xs font-semibold text-muted uppercase tracking-wider">Today's Spending</p>
                  <p className="text-xs text-muted mt-0.5">{format(new Date(), 'EEEE, d MMM')}</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold" style={{ color: isDailyOver ? '#ef4444' : '#818cf8' }}>
                    {formatCurrency(todaySpent, currency)}
                  </p>
                  <p className="text-xs text-muted">of {formatCurrency(dailyLimit, currency)}</p>
                </div>
              </div>
              <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(128,128,128,0.15)' }}>
                <motion.div
                  className="h-2 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${dailyLimitPct}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  style={{ background: isDailyOver ? '#ef4444' : 'linear-gradient(90deg, #6366f1, #8b5cf6)' }}
                />
              </div>
              {isDailyOver && (
                <p className="text-xs mt-2 font-semibold" style={{ color: '#ef4444' }}>
                  Over by {formatCurrency(todaySpent - dailyLimit, currency)}
                </p>
              )}
              {!isDailyOver && (
                <p className="text-xs mt-2 text-muted">
                  {formatCurrency(dailyLimit - todaySpent, currency)} remaining today
                </p>
              )}
            </div>
          )}

          {/* Transactions header */}
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-base font-bold page-title">Transactions</h2>
            <div className="flex items-center gap-2">
              <button
                onClick={toggleSearch}
                className="w-7 h-7 rounded-lg flex items-center justify-center transition-all"
                style={showSearch || searchQuery ? {
                  background: 'rgba(99,102,241,0.2)', color: '#818cf8',
                } : { color: 'var(--text-muted)' }}
              >
                <Search size={14} />
              </button>
              <span className="text-xs font-medium" style={{ color: '#818cf8' }}>
                {searchedList.length} {searchQuery ? 'found' : thisMonthOnly ? 'this month' : 'total'}
              </span>
            </div>
          </div>

          {/* Expandable search bar */}
          <AnimatePresence>
            {showSearch && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden mb-3"
              >
                <div className="flex items-center gap-2 glass-card px-3 py-2.5 rounded-xl">
                  <Search size={14} className="text-muted flex-shrink-0" />
                  <input
                    type="text"
                    className="flex-1 bg-transparent text-sm page-title outline-none"
                    placeholder="Search by name or category…"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    autoFocus
                  />
                  {searchQuery && (
                    <button onClick={() => setSearchQuery('')}>
                      <X size={14} className="text-muted" />
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Filter / Sort controls */}
          <div className="flex items-center gap-2 mb-3">
            <button
              onClick={() => { haptic(8); setThisMonthOnly(v => !v) }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all"
              style={thisMonthOnly ? {
                background: 'linear-gradient(135deg, rgba(99,102,241,0.25), rgba(139,92,246,0.25))',
                color: '#818cf8',
                border: '1px solid rgba(99,102,241,0.4)',
              } : {
                background: 'rgba(128,128,128,0.08)',
                color: 'var(--text-muted)',
                border: '1px solid rgba(128,128,128,0.12)',
              }}
            >
              📅 This month
            </button>

            <button
              onClick={cycleSort}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ml-auto"
              style={{
                background: sortBy !== 'newest' ? 'rgba(99,102,241,0.15)' : 'rgba(128,128,128,0.08)',
                color: sortBy !== 'newest' ? '#818cf8' : 'var(--text-muted)',
                border: `1px solid ${sortBy !== 'newest' ? 'rgba(99,102,241,0.3)' : 'rgba(128,128,128,0.12)'}`,
              }}
            >
              {SORT_LABELS[sortBy]}
            </button>
          </div>

          {isLoading ? (
            <div className="glass-card overflow-hidden">
              <TransactionSkeleton />
            </div>
          ) : sortedList.length === 0 ? (
            <div className="glass-card p-10 text-center">
              <div className="text-4xl mb-3">
                {searchQuery ? '🔍' : thisMonthOnly ? '📭' : '💸'}
              </div>
              <p className="page-title font-semibold mb-1">
                {searchQuery ? 'No results found' : thisMonthOnly ? 'No transactions this month' : 'No transactions yet'}
              </p>
              <p className="text-muted text-sm">
                {searchQuery
                  ? `Nothing matches "${searchQuery}"`
                  : thisMonthOnly
                  ? 'Try removing the month filter'
                  : 'Tap + to add your first transaction'}
              </p>
            </div>
          ) : isAmountSort ? (
            <div className="glass-card overflow-hidden">
              {sortedList.map(t => (
                <SwipeableTransaction
                  key={t.id}
                  transaction={t}
                  onDelete={handleDelete}
                  onEdit={setEditingTransaction}
                  onPin={togglePin}
                  currency={currency}
                />
              ))}
            </div>
          ) : (
            <div className="glass-card overflow-hidden">
              {grouped.map(([dateKey, txns]) => (
                <div key={dateKey}>
                  <div className="px-4 py-2 section-divider-border">
                    <span className="text-xs font-semibold text-muted uppercase tracking-wider">
                      {formatDate(dateKey)}
                    </span>
                  </div>
                  {txns.map(t => (
                    <SwipeableTransaction
                      key={t.id}
                      transaction={t}
                      onDelete={handleDelete}
                      onEdit={setEditingTransaction}
                      onPin={togglePin}
                      currency={currency}
                    />
                  ))}
                </div>
              ))}
            </div>
          )}

          {sortedList.length > 0 && (
            <p className="text-center text-muted mt-2" style={{ fontSize: 10 }}>
              ← swipe to pin · edit · delete
            </p>
          )}

          <div className="h-4" />
        </div>
      </motion.div>

      {/* FAB */}
      <motion.button
        className="fab"
        whileTap={{ scale: 0.9 }}
        onClick={() => { haptic(8); setShowModal(true) }}
      >
        <Plus size={24} strokeWidth={2.5} />
      </motion.button>

      <ParticleRain isActive={showRain} onComplete={() => setShowRain(false)} />

      <TransactionModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onSubmit={handleAddTransaction}
        currency={currency}
      />

      <TransactionModal
        isOpen={Boolean(editingTransaction)}
        onClose={() => setEditingTransaction(null)}
        onSubmit={handleEditTransaction}
        initialData={editingTransaction}
        currency={currency}
      />

      <AnimatePresence>
        {showNotifPanel && (
          <NotificationsPanel
            notifications={notifications}
            unreadCount={unreadCount}
            onMarkRead={markAllRead}
            onClear={clearAll}
            onClose={() => setShowNotifPanel(false)}
          />
        )}
      </AnimatePresence>
    </>
  )
}
