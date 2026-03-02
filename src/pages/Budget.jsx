import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, AlertTriangle, ChevronLeft, ChevronRight, X, Pencil } from 'lucide-react'
import { useBudget } from '../hooks/useBudget'
import { useGoals } from '../hooks/useGoals'
import { useSettings } from '../hooks/useSettings'
import { getCategoryMeta, EXPENSE_CATEGORIES } from '../utils/categories'
import { formatCurrency, formatMonth, getMonthKey } from '../utils/formatters'
import { addMonths, subMonths, format, parseISO } from 'date-fns'
import { BudgetCardSkeleton } from '../components/LoadingSkeleton'

const pageVariants = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] } },
  exit:    { opacity: 0, transition: { duration: 0.1 } },
}

const R = 42
const CIRC = 2 * Math.PI * R

function ProgressCircle({ percent, isOverspent, dimColor }) {
  const clampedPct = Math.min(percent, 100)
  const offset = CIRC - (clampedPct / 100) * CIRC
  const stroke = isOverspent ? '#ef4444' : (dimColor || 'url(#budgetGrad)')
  const textFill = isOverspent ? '#ef4444' : 'currentColor'

  return (
    <svg width={104} height={104} viewBox="0 0 104 104" className="budget-circle">
      <defs>
        <linearGradient id="budgetGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#8b5cf6" />
        </linearGradient>
      </defs>
      <circle cx={52} cy={52} r={R} fill="none" stroke="rgba(128,128,128,0.15)" strokeWidth={8} />
      <circle
        cx={52} cy={52} r={R}
        fill="none"
        stroke={stroke}
        strokeWidth={8}
        strokeLinecap="round"
        strokeDasharray={CIRC}
        strokeDashoffset={offset}
        transform="rotate(-90 52 52)"
        style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94)' }}
      />
      <text
        x={52} y={52}
        textAnchor="middle"
        dy="0.35em"
        fill={textFill}
        fontSize={percent >= 100 ? 11 : 14}
        fontWeight={700}
        fontFamily="Inter, sans-serif"
      >
        {Math.round(percent)}%
      </text>
    </svg>
  )
}

// ── Add Budget Modal ──────────────────────────────────────────────────────────
function AddBudgetModal({ isOpen, onClose, onSave, existingCategories }) {
  const [category, setCategory] = useState('')
  const [limit, setLimit] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const available = EXPENSE_CATEGORIES.filter(c => !existingCategories.includes(c.id))

  const handleSave = async () => {
    if (!category) { setError('Select a category'); return }
    const lmt = parseFloat(limit)
    if (!limit || isNaN(lmt) || lmt <= 0) { setError('Enter a valid limit'); return }
    setSaving(true)
    try {
      await onSave({ category, limit: lmt })
      onClose()
      setCategory('')
      setLimit('')
    } catch (e) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 350, damping: 35 }}
            className="modal-sheet"
            style={{
              position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 110,
              borderRadius: '24px 24px 0 0', borderBottom: 'none',
              paddingBottom: 'calc(env(safe-area-inset-bottom,0px) + 16px)',
            }}
          >
            <div className="flex justify-center pt-3"><div className="w-10 h-1 rounded-full modal-handle" /></div>
            <div className="px-5 py-4 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold page-title">Set Budget</h2>
                <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center modal-close-btn">
                  <X size={16} className="icon-adaptive" />
                </button>
              </div>

              <div>
                <label className="text-xs font-semibold text-muted uppercase tracking-wider mb-2 block">Category</label>
                <div className="flex flex-wrap gap-2">
                  {available.map(cat => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(category === cat.id ? '' : cat.id)}
                      className={`category-pill ${category === cat.id ? 'active' : ''}`}
                    >
                      {cat.emoji} {cat.label}
                    </button>
                  ))}
                  {available.length === 0 && <p className="text-sm text-muted">All categories have budgets set.</p>}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-muted uppercase tracking-wider mb-2 block">Monthly Limit</label>
                <input
                  type="number" inputMode="numeric" className="input-field"
                  placeholder="e.g. 5000" value={limit} onChange={e => setLimit(e.target.value)}
                />
              </div>

              {error && <p className="text-sm" style={{ color: '#f87171' }}>{error}</p>}

              <button
                onClick={handleSave} disabled={saving}
                className="btn-primary w-full" style={{ borderRadius: 14, padding: '14px 24px' }}
              >
                {saving ? 'Saving…' : 'Set Budget'}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

// ── Add Goal Modal ────────────────────────────────────────────────────────────
const GOAL_COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#ef4444', '#3b82f6', '#f97316']
const GOAL_EMOJIS = ['🎯','✈️','🏠','🚗','📱','💻','🎓','💍','🏖️','💰','🛒','📚','🎮','🏋️','🎵','🐶','🏥','🎁','⚽','🚀']

function AddGoalModal({ isOpen, onClose, onSave }) {
  const [name, setName] = useState('')
  const [emoji, setEmoji] = useState('🎯')
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const [targetAmount, setTargetAmount] = useState('')
  const [deadline, setDeadline] = useState('')
  const [color, setColor] = useState('#6366f1')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    if (!name.trim()) { setError('Enter a goal name'); return }
    const amt = parseFloat(targetAmount)
    if (!targetAmount || isNaN(amt) || amt <= 0) { setError('Enter a valid target amount'); return }
    setSaving(true)
    try {
      await onSave({ name: name.trim(), emoji: emoji || '🎯', targetAmount: amt, deadline: deadline || null, color })
      onClose()
      setName(''); setEmoji('🎯'); setShowEmojiPicker(false); setTargetAmount(''); setDeadline(''); setColor('#6366f1'); setError('')
    } catch (e) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 350, damping: 35 }}
            className="modal-sheet"
            style={{
              position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 110,
              borderRadius: '24px 24px 0 0', borderBottom: 'none',
              paddingBottom: 'calc(env(safe-area-inset-bottom,0px) + 16px)',
              maxHeight: '90vh', overflowY: 'auto',
            }}
          >
            <div className="flex justify-center pt-3 sticky top-0">
              <div className="w-10 h-1 rounded-full modal-handle" />
            </div>
            <div className="px-5 py-4 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold page-title">New Goal</h2>
                <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center modal-close-btn">
                  <X size={16} className="icon-adaptive" />
                </button>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0">
                  <label className="text-xs font-semibold text-muted uppercase tracking-wider mb-2 block">Emoji</label>
                  <button
                    type="button"
                    onClick={() => setShowEmojiPicker(p => !p)}
                    className="input-field text-center text-2xl flex items-center justify-center"
                    style={{ width: 60, height: 48, cursor: 'pointer' }}
                  >
                    {emoji}
                  </button>
                </div>
                <div className="flex-1">
                  <label className="text-xs font-semibold text-muted uppercase tracking-wider mb-2 block">Goal Name</label>
                  <input
                    type="text" className="input-field"
                    placeholder="e.g. Goa Trip" value={name}
                    onChange={e => setName(e.target.value)}
                  />
                </div>
              </div>

              {showEmojiPicker && (
                <div className="flex flex-wrap gap-2 p-3 rounded-2xl" style={{ background: 'rgba(128,128,128,0.08)', border: '1px solid rgba(128,128,128,0.12)' }}>
                  {GOAL_EMOJIS.map(e => (
                    <button
                      key={e}
                      type="button"
                      onClick={() => { setEmoji(e); setShowEmojiPicker(false) }}
                      className="w-10 h-10 rounded-xl text-xl flex items-center justify-center transition-all"
                      style={emoji === e ? {
                        background: 'rgba(99,102,241,0.2)',
                        boxShadow: '0 0 0 2px #6366f1',
                      } : { background: 'rgba(128,128,128,0.08)' }}
                    >
                      {e}
                    </button>
                  ))}
                </div>
              )}

              <div>
                <label className="text-xs font-semibold text-muted uppercase tracking-wider mb-2 block">Target Amount</label>
                <input
                  type="number" inputMode="numeric" className="input-field"
                  placeholder="e.g. 15000" value={targetAmount}
                  onChange={e => setTargetAmount(e.target.value)}
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-muted uppercase tracking-wider mb-2 block">Deadline (optional)</label>
                <input
                  type="date" className="input-field" value={deadline}
                  onChange={e => setDeadline(e.target.value)}
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-muted uppercase tracking-wider mb-2 block">Color</label>
                <div className="flex gap-2 flex-wrap">
                  {GOAL_COLORS.map(c => (
                    <button
                      key={c}
                      onClick={() => setColor(c)}
                      className="w-8 h-8 rounded-full flex-shrink-0 transition-transform"
                      style={{
                        background: c,
                        transform: color === c ? 'scale(1.25)' : 'scale(1)',
                        boxShadow: color === c ? `0 0 0 3px ${c}55` : 'none',
                      }}
                    />
                  ))}
                </div>
              </div>

              {error && <p className="text-sm" style={{ color: '#f87171' }}>{error}</p>}

              <button
                onClick={handleSave} disabled={saving}
                className="btn-primary w-full" style={{ borderRadius: 14, padding: '14px 24px' }}
              >
                {saving ? 'Saving…' : 'Create Goal'}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function Budget() {
  const [currentDate, setCurrentDate]   = useState(new Date())
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingBudget, setEditingBudget] = useState(null)
  const [activeTab, setActiveTab]       = useState('budgets')

  // Goal states
  const [showAddGoal, setShowAddGoal]           = useState(false)
  const [contributingGoal, setContributingGoal] = useState(null)
  const [contributeAmt, setContributeAmt]       = useState('')
  const [contributeError, setContributeError]   = useState('')
  const [editingGoal, setEditingGoal]           = useState(null)
  const [celebratingGoal, setCelebratingGoal]   = useState(null)

  const monthKey = format(currentDate, 'yyyy-MM')
  const { budgets, getBudgetStatus, addBudget, editBudget, deleteBudget, overspentCategories, isLoading } = useBudget(monthKey)
  const { goals, addGoal, editGoal, deleteGoal, contribute } = useGoals()
  const { settings } = useSettings()
  const currency = settings.currency || 'INR'

  const goBack = () => setCurrentDate(d => subMonths(d, 1))
  const goFwd  = () => setCurrentDate(d => addMonths(d, 1))

  const existingCategories = budgets.map(b => b.category)

  const handleEditSave = async () => {
    if (!editingBudget) return
    const val = parseFloat(editingBudget.value)
    if (!isNaN(val) && val > 0) {
      await editBudget(editingBudget.id, { limit: val })
    }
    setEditingBudget(null)
  }

  const handleContribute = async () => {
    if (!contributingGoal) return
    const amt = parseFloat(contributeAmt)
    if (isNaN(amt) || amt <= 0) { setContributeError('Enter a valid amount'); return }
    const isComplete = await contribute(contributingGoal.id, amt)
    setContributingGoal(null)
    setContributeAmt('')
    setContributeError('')
    if (isComplete) {
      setCelebratingGoal(contributingGoal.name)
      setTimeout(() => setCelebratingGoal(null), 3500)
    }
  }

  const handleGoalEditSave = async () => {
    if (!editingGoal) return
    const newTarget = parseFloat(editingGoal.newTarget)
    const updates = {}
    if (editingGoal.newName?.trim()) updates.name = editingGoal.newName.trim()
    if (!isNaN(newTarget) && newTarget > 0) updates.targetAmount = newTarget
    if (Object.keys(updates).length) await editGoal(editingGoal.id, updates)
    setEditingGoal(null)
  }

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
            <h1 className="text-2xl font-bold page-title mb-3">Budget</h1>

            {/* Tab switcher */}
            <div className="flex gap-1 p-1 rounded-2xl" style={{ background: 'rgba(128,128,128,0.08)', border: '1px solid rgba(128,128,128,0.1)' }}>
              {[
                { id: 'budgets', label: '📊 Budgets' },
                { id: 'goals',   label: '🎯 Goals' },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className="flex-1 py-2 rounded-xl text-sm font-semibold transition-all"
                  style={activeTab === tab.id ? {
                    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                    color: '#fff',
                    boxShadow: '0 4px 16px rgba(99,102,241,0.3)',
                  } : { color: 'var(--text-muted)' }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Month navigator — budgets tab only */}
            {activeTab === 'budgets' && (
              <div className="flex items-center gap-3 mt-3">
                <button onClick={goBack} className="w-8 h-8 rounded-xl flex items-center justify-center glass-card">
                  <ChevronLeft size={16} className="icon-adaptive" />
                </button>
                <span className="text-sm font-semibold page-title flex-1 text-center">
                  {formatMonth(currentDate)}
                </span>
                <button onClick={goFwd} className="w-8 h-8 rounded-xl flex items-center justify-center glass-card">
                  <ChevronRight size={16} className="icon-adaptive" />
                </button>
              </div>
            )}
          </div>

          {/* ── BUDGETS TAB ── */}
          {activeTab === 'budgets' && (
            <>
              <AnimatePresence>
                {overspentCategories.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                    className="glass-card p-4 mb-4 flex items-start gap-3"
                    style={{ borderColor: 'rgba(239,68,68,0.3)', background: 'rgba(239,68,68,0.06)' }}
                  >
                    <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: 'rgba(239,68,68,0.15)' }}>
                      <AlertTriangle size={16} style={{ color: '#f87171' }} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold" style={{ color: '#f87171' }}>Budget Exceeded!</p>
                      <p className="text-xs text-muted mt-0.5">
                        {overspentCategories.map(b => {
                          const meta = getCategoryMeta(b.category)
                          return `${meta.emoji} ${b.category}`
                        }).join(', ')}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {isLoading ? (
                <BudgetCardSkeleton />
              ) : budgets.length === 0 ? (
                <div className="glass-card p-10 text-center">
                  <div className="text-4xl mb-3">🎯</div>
                  <p className="page-title font-semibold mb-1">No budgets set</p>
                  <p className="text-muted text-sm">Tap + to set a category budget</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {budgets.map(budget => {
                    const meta = getCategoryMeta(budget.category)
                    const status = getBudgetStatus(budget.category)
                    return (
                      <motion.div
                        key={budget.id}
                        layout
                        className="glass-card p-4 flex flex-col items-center gap-1"
                        style={status.isOverspent ? {
                          borderColor: 'rgba(239,68,68,0.35)',
                          animation: 'pulse 2s cubic-bezier(0.4,0,0.6,1) infinite',
                        } : {}}
                      >
                        <div className="text-xl mb-1">{meta.emoji}</div>
                        <ProgressCircle
                          percent={status.rawPercent || status.percent}
                          isOverspent={status.isOverspent}
                        />
                        <p className="text-sm font-semibold page-title mt-1">{budget.category}</p>
                        <p className="text-xs text-center text-muted">
                          {formatCurrency(status.spent, currency)} / {formatCurrency(status.limit, currency)}
                        </p>
                        {status.isOverspent && (
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                            style={{ background: 'rgba(239,68,68,0.2)', color: '#ef4444' }}>
                            Over by {formatCurrency(status.spent - status.limit, currency)}
                          </span>
                        )}
                        <div className="flex items-center gap-3 mt-1">
                          <button
                            onClick={() => setEditingBudget({ id: budget.id, category: budget.category, value: String(status.limit) })}
                            className="text-[10px] text-muted hover:text-indigo-400 transition-colors flex items-center gap-0.5"
                          >
                            <Pencil size={9} /> Edit
                          </button>
                          <button
                            onClick={() => deleteBudget(budget.id)}
                            className="text-[10px] text-muted hover:text-red-400 transition-colors"
                          >
                            Remove
                          </button>
                        </div>
                      </motion.div>
                    )
                  })}
                </div>
              )}
            </>
          )}

          {/* ── GOALS TAB ── */}
          {activeTab === 'goals' && (
            <>
              {goals.length === 0 ? (
                <div className="glass-card p-10 text-center">
                  <div className="text-4xl mb-3">🌱</div>
                  <p className="page-title font-semibold mb-1">No goals yet</p>
                  <p className="text-muted text-sm">Tap + to create a savings goal</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {goals.map(goal => {
                    const percent = goal.targetAmount > 0
                      ? (goal.savedAmount / goal.targetAmount) * 100
                      : 0
                    const isComplete = percent >= 100
                    return (
                      <motion.div
                        key={goal.id}
                        layout
                        className="glass-card p-4 flex flex-col items-center gap-1"
                        style={isComplete ? {
                          borderColor: 'rgba(251,191,36,0.5)',
                          background: 'rgba(251,191,36,0.04)',
                        } : {}}
                      >
                        <div className="text-xl mb-1">{goal.emoji || '🎯'}</div>
                        <ProgressCircle
                          percent={percent}
                          isOverspent={false}
                          dimColor={goal.color}
                        />
                        {isComplete && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                            style={{ background: 'rgba(251,191,36,0.2)', color: '#fbbf24' }}>
                            ✓ Complete!
                          </span>
                        )}
                        <p className="text-sm font-semibold page-title mt-1 text-center leading-tight">{goal.name}</p>
                        <p className="text-xs text-center text-muted">
                          {formatCurrency(goal.savedAmount, currency)} / {formatCurrency(goal.targetAmount, currency)}
                        </p>
                        {goal.deadline && (
                          <p className="text-[10px] text-muted">
                            by {format(parseISO(goal.deadline), 'd MMM yyyy')}
                          </p>
                        )}
                        {!isComplete && (
                          <button
                            onClick={() => { setContributingGoal(goal); setContributeAmt(''); setContributeError('') }}
                            className="text-[10px] font-semibold px-3 py-1 rounded-lg mt-1"
                            style={{ background: 'rgba(99,102,241,0.15)', color: '#818cf8' }}
                          >
                            + Add Funds
                          </button>
                        )}
                        <div className="flex items-center gap-3 mt-1">
                          <button
                            onClick={() => setEditingGoal({ ...goal, newName: goal.name, newTarget: String(goal.targetAmount) })}
                            className="text-[10px] text-muted hover:text-indigo-400 transition-colors flex items-center gap-0.5"
                          >
                            <Pencil size={9} /> Edit
                          </button>
                          <button
                            onClick={() => deleteGoal(goal.id)}
                            className="text-[10px] text-muted hover:text-red-400 transition-colors"
                          >
                            Remove
                          </button>
                        </div>
                      </motion.div>
                    )
                  })}
                </div>
              )}
            </>
          )}

          <div className="h-4" />
        </div>
      </motion.div>

      {/* FAB */}
      <motion.button
        className="fab"
        whileTap={{ scale: 0.9 }}
        onClick={() => {
          if (navigator.vibrate) navigator.vibrate(8)
          if (activeTab === 'budgets') setShowAddModal(true)
          else setShowAddGoal(true)
        }}
      >
        <Plus size={24} strokeWidth={2.5} />
      </motion.button>

      {/* Add Budget Modal */}
      <AddBudgetModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSave={addBudget}
        existingCategories={existingCategories}
      />

      {/* Edit Budget Popup */}
      <AnimatePresence>
        {editingBudget && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setEditingBudget(null)}
            style={{
              position: 'fixed', inset: 0, zIndex: 120,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              padding: '0 24px',
              background: 'rgba(0,0,0,0.6)',
              backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)',
            }}
          >
            <motion.div
              initial={{ scale: 0.88, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.88, opacity: 0, y: 16 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              onClick={e => e.stopPropagation()}
              style={{ width: '100%', maxWidth: 320 }}
            >
              <div className="glass-card-strong p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="text-2xl">{getCategoryMeta(editingBudget.category).emoji}</div>
                  <div>
                    <h3 className="text-base font-bold page-title">Edit Budget</h3>
                    <p className="text-xs text-muted">{editingBudget.category}</p>
                  </div>
                </div>
                <label className="text-xs font-semibold text-muted uppercase tracking-wider mb-2 block">
                  New Monthly Limit
                </label>
                <input
                  type="number" inputMode="numeric" autoFocus
                  className="input-field mb-4"
                  placeholder="e.g. 5000"
                  value={editingBudget.value}
                  onChange={e => setEditingBudget(eb => ({ ...eb, value: e.target.value }))}
                  onKeyDown={e => { if (e.key === 'Enter') handleEditSave() }}
                />
                <div className="flex gap-3">
                  <button onClick={() => setEditingBudget(null)} className="flex-1 py-3 rounded-xl font-semibold text-sm cancel-btn">
                    Cancel
                  </button>
                  <button
                    onClick={handleEditSave}
                    className="flex-1 py-3 rounded-xl font-semibold text-sm text-white"
                    style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', boxShadow: '0 4px 16px rgba(99,102,241,0.35)' }}
                  >
                    Save
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Goal Modal */}
      <AddGoalModal
        isOpen={showAddGoal}
        onClose={() => setShowAddGoal(false)}
        onSave={addGoal}
      />

      {/* Contribute Popup */}
      <AnimatePresence>
        {contributingGoal && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setContributingGoal(null)}
            style={{
              position: 'fixed', inset: 0, zIndex: 120,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              padding: '0 24px',
              background: 'rgba(0,0,0,0.6)',
              backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)',
            }}
          >
            <motion.div
              initial={{ scale: 0.88, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.88, opacity: 0, y: 16 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              onClick={e => e.stopPropagation()}
              style={{ width: '100%', maxWidth: 320 }}
            >
              <div className="glass-card-strong p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="text-2xl">{contributingGoal.emoji}</div>
                  <div>
                    <h3 className="text-base font-bold page-title">Add Funds</h3>
                    <p className="text-xs text-muted">{contributingGoal.name}</p>
                  </div>
                </div>
                <label className="text-xs font-semibold text-muted uppercase tracking-wider mb-2 block">
                  Amount to Add
                </label>
                <input
                  type="number" inputMode="numeric" autoFocus
                  className="input-field mb-1"
                  placeholder="e.g. 1000"
                  value={contributeAmt}
                  onChange={e => { setContributeAmt(e.target.value); setContributeError('') }}
                  onKeyDown={e => { if (e.key === 'Enter') handleContribute() }}
                />
                {contributeError && <p className="text-xs mb-2" style={{ color: '#f87171' }}>{contributeError}</p>}
                <div className="flex gap-3 mt-4">
                  <button onClick={() => setContributingGoal(null)} className="flex-1 py-3 rounded-xl font-semibold text-sm cancel-btn">
                    Cancel
                  </button>
                  <button
                    onClick={handleContribute}
                    className="flex-1 py-3 rounded-xl font-semibold text-sm text-white"
                    style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', boxShadow: '0 4px 16px rgba(99,102,241,0.35)' }}
                  >
                    Add
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Goal Popup */}
      <AnimatePresence>
        {editingGoal && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setEditingGoal(null)}
            style={{
              position: 'fixed', inset: 0, zIndex: 120,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              padding: '0 24px',
              background: 'rgba(0,0,0,0.6)',
              backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)',
            }}
          >
            <motion.div
              initial={{ scale: 0.88, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.88, opacity: 0, y: 16 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              onClick={e => e.stopPropagation()}
              style={{ width: '100%', maxWidth: 320 }}
            >
              <div className="glass-card-strong p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="text-2xl">{editingGoal.emoji}</div>
                  <h3 className="text-base font-bold page-title">Edit Goal</h3>
                </div>
                <label className="text-xs font-semibold text-muted uppercase tracking-wider mb-2 block">Name</label>
                <input
                  type="text" autoFocus className="input-field mb-3"
                  value={editingGoal.newName}
                  onChange={e => setEditingGoal(g => ({ ...g, newName: e.target.value }))}
                />
                <label className="text-xs font-semibold text-muted uppercase tracking-wider mb-2 block">Target Amount</label>
                <input
                  type="number" inputMode="numeric" className="input-field mb-4"
                  value={editingGoal.newTarget}
                  onChange={e => setEditingGoal(g => ({ ...g, newTarget: e.target.value }))}
                  onKeyDown={e => { if (e.key === 'Enter') handleGoalEditSave() }}
                />
                <div className="flex gap-3">
                  <button onClick={() => setEditingGoal(null)} className="flex-1 py-3 rounded-xl font-semibold text-sm cancel-btn">
                    Cancel
                  </button>
                  <button
                    onClick={handleGoalEditSave}
                    className="flex-1 py-3 rounded-xl font-semibold text-sm text-white"
                    style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', boxShadow: '0 4px 16px rgba(99,102,241,0.35)' }}
                  >
                    Save
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Goal Completion Celebration */}
      <AnimatePresence>
        {celebratingGoal && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setCelebratingGoal(null)}
            style={{
              position: 'fixed', inset: 0, zIndex: 130,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              padding: '0 24px',
              background: 'rgba(0,0,0,0.75)',
              backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)',
            }}
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              onClick={e => e.stopPropagation()}
              style={{ width: '100%', maxWidth: 320 }}
            >
              <div className="glass-card-strong p-8 text-center">
                <div className="text-6xl mb-4">🏆</div>
                <h3 className="text-xl font-bold page-title mb-2">Goal Complete!</h3>
                <p className="text-sm text-muted mb-1">You've reached your goal</p>
                <p className="text-base font-bold" style={{ color: '#fbbf24' }}>{celebratingGoal}</p>
                <div className="mt-4 text-2xl">🎉 ✨ 🎊</div>
                <button
                  onClick={() => setCelebratingGoal(null)}
                  className="mt-5 btn-primary w-full"
                  style={{ borderRadius: 14, padding: '12px 24px' }}
                >
                  Awesome!
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
