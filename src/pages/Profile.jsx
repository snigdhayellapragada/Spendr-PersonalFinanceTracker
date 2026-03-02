import { useMemo, useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MapPin, TrendingUp, TrendingDown, Star, Lock, Pencil, X, Phone, Mail, Camera } from 'lucide-react'
import { useTransactions } from '../hooks/useTransactions'
import { useSettings } from '../hooks/useSettings'
import { useBudget } from '../hooks/useBudget'
import { getCategoryMeta } from '../utils/categories'
import { formatCurrency } from '../utils/formatters'
import { useGoals } from '../hooks/useGoals'
import { useNotifications } from '../hooks/useNotifications'
import { differenceInDays, parseISO, format, subMonths } from 'date-fns'

const pageVariants = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] } },
  exit:    { opacity: 0, transition: { duration: 0.1 } },
}

function EditProfileModal({ settings, updateSetting, onClose }) {
  const [name, setName] = useState(settings.userName || '')
  const [city, setCity] = useState(settings.userCity || '')
  const [phone, setPhone] = useState(settings.phone || '')
  const [email, setEmail] = useState(settings.email || '')
  const [picture, setPicture] = useState(settings.profilePicture || null)
  const fileInputRef = useRef(null)

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => setPicture(ev.target.result)
    reader.readAsDataURL(file)
  }

  const handleSave = async () => {
    const saves = [
      updateSetting('userName', name.trim() || 'Sri Snigdha Yellapragada'),
      updateSetting('userCity', city.trim() || 'Visakhapatnam'),
      updateSetting('phone', phone.trim()),
      updateSetting('email', email.trim()),
    ]
    if (picture !== settings.profilePicture) {
      saves.push(updateSetting('profilePicture', picture))
    }
    await Promise.all(saves)
    onClose()
  }

  const initials = (name.trim() || 'SS')
    .split(' ').filter(Boolean).slice(0, 2)
    .map(w => w[0]).join('').toUpperCase()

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
          maxHeight: '92vh',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          paddingBottom: 'calc(env(safe-area-inset-bottom,0px) + 24px)',
        }}
      >
        <div className="flex justify-center pt-3 flex-shrink-0">
          <div className="w-10 h-1 rounded-full modal-handle" />
        </div>

        <div className="flex items-center justify-between px-5 py-4 flex-shrink-0">
          <h3 className="text-lg font-bold page-title">Edit Profile</h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center modal-close-btn"
          >
            <X size={16} className="icon-adaptive" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 pb-4">
          {/* Avatar picker */}
          <div className="flex flex-col items-center gap-2 mb-6">
            <div className="relative">
              {picture ? (
                <img
                  src={picture}
                  alt="Profile"
                  className="w-20 h-20 rounded-full object-cover"
                  style={{ boxShadow: '0 4px 24px rgba(99,102,241,0.4)' }}
                />
              ) : (
                <div
                  className="w-20 h-20 rounded-full flex items-center justify-center select-none"
                  style={{
                    background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #a78bfa 100%)',
                    boxShadow: '0 4px 24px rgba(99,102,241,0.35)',
                    fontSize: 26, fontWeight: 800, color: '#fff', letterSpacing: '-0.02em',
                  }}
                >
                  {initials}
                </div>
              )}
              <button
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-0 right-0 w-7 h-7 rounded-full flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', boxShadow: '0 2px 8px rgba(99,102,241,0.5)' }}
              >
                <Camera size={13} color="#fff" />
              </button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageChange}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="text-xs font-semibold"
              style={{ color: '#818cf8' }}
            >
              {picture ? 'Change Photo' : 'Upload Photo'}
            </button>
            {picture && (
              <button
                onClick={() => setPicture(null)}
                className="text-xs"
                style={{ color: 'rgba(239,68,68,0.8)' }}
              >
                Remove photo
              </button>
            )}
          </div>

          {/* Input fields */}
          <div className="space-y-4">
            {[
              { label: 'Full Name', value: name, onChange: setName, placeholder: 'Your Name', type: 'text' },
              { label: 'City / Address', value: city, onChange: setCity, placeholder: 'Your City', type: 'text' },
              { label: 'Phone Number', value: phone, onChange: setPhone, placeholder: '+91 98765 43210', type: 'tel' },
              { label: 'Email Address', value: email, onChange: setEmail, placeholder: 'you@example.com', type: 'email' },
            ].map(({ label, value, onChange, placeholder, type }) => (
              <div key={label}>
                <label className="text-xs font-semibold text-muted uppercase tracking-wider mb-1.5 block">
                  {label}
                </label>
                <input
                  type={type}
                  value={value}
                  onChange={e => onChange(e.target.value)}
                  placeholder={placeholder}
                  className="input-field w-full"
                />
              </div>
            ))}

            <button
              onClick={handleSave}
              className="btn-primary w-full py-3.5 rounded-2xl font-semibold text-sm mt-2"
            >
              Save Changes
            </button>
          </div>
        </div>
      </motion.div>
    </>
  )
}

export default function Profile() {
  const { transactions, totalIncome, totalExpenses, isLoading, getByMonth } = useTransactions()
  const { settings, updateSetting } = useSettings()
  const { overspentCategories, budgets: allBudgets } = useBudget()
  const [showEdit, setShowEdit] = useState(false)
  const { goals } = useGoals()
  const { notify } = useNotifications()
  const prevUnlockedRef = useRef(null)

  const currency = settings.currency || 'INR'
  const userName = settings.userName || 'Sri Snigdha Yellapragada'
  const userCity = settings.userCity || 'Visakhapatnam'
  const phone = settings.phone || ''
  const email = settings.email || ''
  const profilePicture = settings.profilePicture || null

  const initials = userName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0])
    .join('')
    .toUpperCase()

  const balance = totalIncome - totalExpenses
  const savingsRate = totalIncome > 0 ? (balance / totalIncome) * 100 : 0

  const stats = useMemo(() => {
    const days = new Set(transactions.map(t => t.date)).size
    const biggestTx = transactions.reduce((max, t) => t.amount > (max?.amount || 0) ? t : max, null)
    const catTotals = {}
    transactions.filter(t => t.type === 'expense').forEach(t => {
      catTotals[t.category] = (catTotals[t.category] || 0) + t.amount
    })
    const topCat = Object.entries(catTotals).sort(([, a], [, b]) => b - a)[0]
    const firstDate = transactions.length > 0
      ? transactions.reduce((min, t) => t.date < min ? t.date : min, transactions[0].date)
      : null
    const daysSince = firstDate ? differenceInDays(new Date(), parseISO(firstDate)) : 0

    return { days, biggestTx, topCat, daysSince }
  }, [transactions])

  const achievements = useMemo(() => {
    const expenseDates = new Set(transactions.filter(t => t.type === 'expense').map(t => t.date))
    return [
      {
        id: 'first',
        icon: '🎉',
        label: 'First Transaction',
        desc: 'Logged your first transaction',
        unlocked: transactions.length > 0,
      },
      {
        id: 'saver',
        icon: '💎',
        label: 'Super Saver',
        desc: 'Savings rate above 20%',
        unlocked: savingsRate >= 20,
      },
      {
        id: 'bigspender',
        icon: '🛍️',
        label: 'Big Spender',
        desc: 'Single transaction over ₹5,000',
        unlocked: transactions.some(t => t.amount >= 5000 && t.type === 'expense'),
      },
      {
        id: 'consistent',
        icon: '🔥',
        label: 'Consistent',
        desc: 'Transactions on 7+ different days',
        unlocked: stats.days >= 7,
      },
      {
        id: 'budget',
        icon: '🎯',
        label: 'Budget Master',
        desc: 'No overspent budgets this month',
        unlocked: overspentCategories.length === 0 && transactions.length > 0,
      },
      {
        id: 'savings_starter',
        icon: '🌱',
        label: 'Savings Starter',
        desc: 'Created your first savings goal',
        unlocked: goals.length > 0,
      },
      {
        id: 'goal_crusher',
        icon: '🏆',
        label: 'Goal Crusher',
        desc: 'Completed a savings goal',
        unlocked: goals.some(g => g.savedAmount >= g.targetAmount && g.targetAmount > 0),
      },
      {
        id: 'no_spend',
        icon: '🧘',
        label: 'No Spend Day',
        desc: 'A day with income but no expenses',
        unlocked: transactions.some(t => t.type === 'income' && !expenseDates.has(t.date)),
      },
      {
        id: 'budget_keeper',
        icon: '🏅',
        label: 'Budget Keeper',
        desc: '3+ budgets set with no overspending',
        unlocked: allBudgets.length >= 3 && overspentCategories.length === 0 && transactions.length > 0,
      },
    ]
  }, [transactions, savingsRate, stats.days, overspentCategories, goals, allBudgets])

  useEffect(() => {
    const currentUnlocked = achievements.filter(a => a.unlocked)
    const currentIds = new Set(currentUnlocked.map(a => a.id))

    if (prevUnlockedRef.current === null) {
      // First render: snapshot existing unlocked state without notifying
      prevUnlockedRef.current = currentIds
      return
    }

    const newlyUnlocked = currentUnlocked.filter(a => !prevUnlockedRef.current.has(a.id))
    prevUnlockedRef.current = currentIds

    newlyUnlocked.forEach(a => {
      notify(`${a.icon} Achievement Unlocked!`, a.label, { type: 'achievement', tag: `achievement-${a.id}` })
    })
  }, [achievements, notify])

  const savingsDashboard = useMemo(() => {
    const thisMonthKey = format(new Date(), 'yyyy-MM')
    const lastMonthKey = format(subMonths(new Date(), 1), 'yyyy-MM')
    const thisTxns = getByMonth(thisMonthKey)
    const lastTxns = getByMonth(lastMonthKey)
    const thisIncome   = thisTxns.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
    const thisExpenses = thisTxns.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
    const lastIncome   = lastTxns.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
    const lastExpenses = lastTxns.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
    const thisSavings = thisIncome - thisExpenses
    const lastSavings = lastIncome - lastExpenses
    const delta = thisSavings - lastSavings
    const hasLastMonth = lastTxns.length > 0
    const avgMonthly = hasLastMonth ? (thisSavings + lastSavings) / 2 : thisSavings
    const projectedYearly = avgMonthly * 12
    return { thisSavings, lastSavings, delta, projectedYearly, hasLastMonth }
  }, [transactions, getByMonth])

  const catTotals = useMemo(() => {
    const totals = {}
    transactions.filter(t => t.type === 'expense').forEach(t => {
      totals[t.category] = (totals[t.category] || 0) + t.amount
    })
    return Object.entries(totals)
      .map(([cat, amt]) => ({ cat, amt, meta: getCategoryMeta(cat) }))
      .sort((a, b) => b.amt - a.amt)
  }, [transactions])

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
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold page-title">Profile</h1>
            <button
              onClick={() => setShowEdit(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold"
              style={{ background: 'rgba(99,102,241,0.15)', color: '#818cf8', border: '1px solid rgba(99,102,241,0.25)' }}
            >
              <Pencil size={12} />
              Edit
            </button>
          </div>

          {/* Avatar + Info */}
          <div className="flex flex-col items-center mb-6">
            {profilePicture ? (
              <motion.img
                whileTap={{ scale: 0.95 }}
                src={profilePicture}
                alt="Profile"
                className="w-24 h-24 rounded-full object-cover mb-4 select-none"
                style={{ boxShadow: '0 8px 32px rgba(99,102,241,0.4)' }}
              />
            ) : (
              <motion.div
                whileTap={{ scale: 0.95 }}
                className="w-24 h-24 rounded-full flex items-center justify-center mb-4 select-none"
                style={{
                  background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #a78bfa 100%)',
                  boxShadow: '0 8px 32px rgba(99,102,241,0.4)',
                  fontSize: 32,
                  fontWeight: 800,
                  color: '#fff',
                  letterSpacing: '-0.02em',
                }}
              >
                {initials}
              </motion.div>
            )}

            <h2 className="text-xl font-bold page-title">{userName}</h2>

            <div className="flex items-center gap-1.5 mt-1">
              <MapPin size={13} style={{ color: '#818cf8' }} />
              <span className="text-sm text-muted">{userCity}</span>
            </div>

            {phone && (
              <div className="flex items-center gap-1.5 mt-1">
                <Phone size={13} style={{ color: '#818cf8' }} />
                <span className="text-sm text-muted">{phone}</span>
              </div>
            )}

            {email && (
              <div className="flex items-center gap-1.5 mt-1">
                <Mail size={13} style={{ color: '#818cf8' }} />
                <span className="text-sm text-muted">{email}</span>
              </div>
            )}

            {stats.daysSince > 0 && (
              <span className="text-xs text-muted mt-1.5">
                Tracking for {stats.daysSince} day{stats.daysSince !== 1 ? 's' : ''}
              </span>
            )}
          </div>

          {/* Stats cards */}
          <div className="grid grid-cols-3 gap-2 mb-6">
            {[
              { label: 'Income',   value: formatCurrency(totalIncome, currency),   color: '#4ade80', icon: TrendingUp },
              { label: 'Expenses', value: formatCurrency(totalExpenses, currency), color: '#f87171', icon: TrendingDown },
              { label: 'Savings',  value: `${savingsRate.toFixed(0)}%`,             color: '#818cf8', icon: Star },
            ].map(({ label, value, color, icon: Icon }) => (
              <div key={label} className="glass-card p-3 flex flex-col items-center gap-1.5 text-center">
                <Icon size={14} style={{ color }} />
                <p className="text-xs text-muted font-medium">{label}</p>
                <p className="text-sm font-bold" style={{ color }}>{isLoading ? '—' : value}</p>
              </div>
            ))}
          </div>

          {/* Savings Dashboard */}
          {!isLoading && totalIncome > 0 && (
            <div className="glass-card p-4 mb-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                  style={{ background: 'rgba(99,102,241,0.15)' }}>
                  <TrendingUp size={16} style={{ color: '#818cf8' }} />
                </div>
                <h3 className="text-sm font-bold page-title">Savings Overview</h3>
              </div>
              <div className="grid grid-cols-2 gap-3 mb-0">
                <div>
                  <p className="text-xs text-muted mb-0.5">Total Saved</p>
                  <p className="text-lg font-bold" style={{ color: balance >= 0 ? '#4ade80' : '#f87171' }}>
                    {formatCurrency(Math.abs(balance), currency)}
                  </p>
                  <p className="text-[10px] text-muted">{balance >= 0 ? 'net savings' : 'overspent'}</p>
                </div>
                <div>
                  <p className="text-xs text-muted mb-0.5">This Month</p>
                  <p className="text-lg font-bold" style={{ color: savingsDashboard.thisSavings >= 0 ? '#4ade80' : '#f87171' }}>
                    {formatCurrency(Math.abs(savingsDashboard.thisSavings), currency)}
                  </p>
                  {savingsDashboard.hasLastMonth && (
                    <p className="text-[10px] font-semibold" style={{ color: savingsDashboard.delta >= 0 ? '#4ade80' : '#f87171' }}>
                      {savingsDashboard.delta >= 0 ? '↑ +' : '↓ -'}{formatCurrency(Math.abs(savingsDashboard.delta), currency)} vs last month
                    </p>
                  )}
                </div>
              </div>
              {savingsDashboard.projectedYearly !== 0 && (
                <div className="mt-3 pt-3" style={{ borderTop: '1px solid rgba(128,128,128,0.1)' }}>
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-muted">Projected Yearly Savings</p>
                    <p className="text-sm font-bold" style={{ color: savingsDashboard.projectedYearly >= 0 ? '#818cf8' : '#f87171' }}>
                      {savingsDashboard.projectedYearly >= 0 ? '' : '-'}{formatCurrency(Math.abs(savingsDashboard.projectedYearly), currency)}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Top spending category */}
          {stats.topCat && (
            <div className="glass-card p-4 mb-4 flex items-center gap-3">
              <div className="text-2xl">{getCategoryMeta(stats.topCat[0]).emoji}</div>
              <div>
                <p className="text-xs text-muted">Top Spending Category</p>
                <p className="text-sm font-bold page-title">{stats.topCat[0]}</p>
                <p className="text-xs" style={{ color: '#ef4444' }}>{formatCurrency(stats.topCat[1], currency)} total</p>
              </div>
            </div>
          )}

          {/* Category breakdown */}
          {catTotals.length > 0 && (
            <div className="glass-card overflow-hidden mb-4">
              <div className="px-4 py-3 section-divider-border">
                <h3 className="text-sm font-bold page-title">Spending Breakdown</h3>
              </div>
              <div className="p-4 space-y-3">
                {catTotals.map(({ cat, amt, meta }) => {
                  const pct = totalExpenses > 0 ? (amt / totalExpenses * 100) : 0
                  return (
                    <div key={cat}>
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="text-base">{meta.emoji}</span>
                          <span className="text-sm font-medium page-title">{cat}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-sm font-semibold page-title">{formatCurrency(amt, currency)}</span>
                          <span className="text-xs text-muted ml-2">{pct.toFixed(0)}%</span>
                        </div>
                      </div>
                      <div className="h-1.5 rounded-full progress-track">
                        <motion.div
                          className="h-1.5 rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.8, ease: 'easeOut' }}
                          style={{ background: meta.color }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Achievements */}
          <div className="mb-4">
            <h3 className="text-base font-bold page-title mb-3">Achievements</h3>
            <div className="grid grid-cols-1 gap-2">
              {achievements.map(a => (
                <div
                  key={a.id}
                  className={`glass-card px-4 py-3 flex items-center gap-3 ${a.unlocked ? 'achievement-unlocked' : ''}`}
                >
                  <div className="text-2xl" style={{ filter: a.unlocked ? 'none' : 'grayscale(1) opacity(0.4)' }}>
                    {a.icon}
                  </div>
                  <div className="flex-1">
                    <p className={`text-sm font-semibold ${a.unlocked ? 'page-title' : 'text-muted'}`}>
                      {a.label}
                    </p>
                    <p className="text-xs text-muted">
                      {a.desc}
                    </p>
                  </div>
                  {a.unlocked ? (
                    <div className="w-6 h-6 rounded-full flex items-center justify-center"
                      style={{ background: 'rgba(99,102,241,0.2)' }}>
                      <span style={{ fontSize: 12, color: '#818cf8' }}>✓</span>
                    </div>
                  ) : (
                    <Lock size={14} className="text-muted" />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Joined date */}
          {settings.joinedAt && (
            <div className="flex items-center justify-center gap-2 py-4 mb-2">
              <span className="text-lg">🗓️</span>
              <p className="text-xs text-muted text-center">
                Been a Spendr user since{' '}
                <span className="font-semibold" style={{ color: '#818cf8' }}>
                  {format(new Date(settings.joinedAt), 'MMMM d, yyyy')}
                </span>
              </p>
            </div>
          )}

          <div className="h-4" />
        </div>
      </motion.div>

      {/* Edit Profile Modal */}
      <AnimatePresence>
        {showEdit && (
          <EditProfileModal
            settings={settings}
            updateSetting={updateSetting}
            onClose={() => setShowEdit(false)}
          />
        )}
      </AnimatePresence>
    </>
  )
}
