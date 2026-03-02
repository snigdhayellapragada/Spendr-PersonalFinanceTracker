import { useState, useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X, TrendingUp, TrendingDown } from 'lucide-react'
import { CATEGORIES, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../utils/categories'
import { getTodayKey } from '../utils/formatters'

const CURRENCY_SYMBOLS = { INR: '₹', USD: '$', EUR: '€', GBP: '£', JPY: '¥', AED: 'د.إ', SGD: 'S$', CAD: 'C$', AUD: 'A$', CHF: 'Fr', KRW: '₩', MYR: 'RM' }

const CUSTOM_ID = '__custom__'

export function TransactionModal({ isOpen, onClose, onSubmit, initialData = null, currency = 'INR' }) {
  const isEdit = Boolean(initialData)

  const [type, setType] = useState('expense')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('')
  const [customCategory, setCustomCategory] = useState('')
  const [description, setDescription] = useState('')
  const [date, setDate] = useState(getTodayKey())
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const customInputRef = useRef(null)

  // Determine if the current category is a known one or custom
  const isKnownCategory = (id) => CATEGORIES.some(c => c.id === id)

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        const t = initialData.type || 'expense'
        setType(t)
        setAmount(String(initialData.amount || ''))
        const cats = t === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES
        const known = cats.find(c => c.id === initialData.category)
        if (known) {
          setCategory(initialData.category || '')
          setCustomCategory('')
        } else if (initialData.category) {
          setCategory(CUSTOM_ID)
          setCustomCategory(initialData.category)
        } else {
          setCategory('')
          setCustomCategory('')
        }
        setDescription(initialData.description || '')
        setDate(initialData.date || getTodayKey())
      } else {
        setType('expense')
        setAmount('')
        setCategory('')
        setCustomCategory('')
        setDescription('')
        setDate(getTodayKey())
      }
      setError('')
    }
  }, [isOpen, initialData])

  // Focus custom input when custom selected
  useEffect(() => {
    if (category === CUSTOM_ID && customInputRef.current) {
      setTimeout(() => customInputRef.current?.focus(), 100)
    }
  }, [category])

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES
  const symbol = CURRENCY_SYMBOLS[currency] || currency

  const handleSubmit = async (e) => {
    e.preventDefault()
    const amt = parseFloat(amount)
    if (!amount || isNaN(amt) || amt <= 0) {
      setError('Enter a valid amount')
      return
    }
    const finalCategory = category === CUSTOM_ID ? customCategory.trim() : category
    if (!finalCategory) {
      setError(category === CUSTOM_ID ? 'Enter a custom category name' : 'Select a category')
      return
    }
    if (!date) {
      setError('Select a date')
      return
    }
    setError('')
    setSubmitting(true)
    try {
      await onSubmit({ type, amount: amt, category: finalCategory, description: description.trim() || finalCategory, date })
      onClose()
    } catch (err) {
      setError(err.message || 'Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          {/* Modal panel */}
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
              paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 16px)',
            }}
          >
            {/* Handle bar */}
            <div className="flex justify-center pt-3 pb-1">
              <div className="w-10 h-1 rounded-full modal-handle" />
            </div>

            <div className="px-5 pb-4">
              {/* Header */}
              <div className="flex items-center justify-between mb-5 mt-2">
                <h2 className="text-lg font-bold page-title">
                  {isEdit ? 'Edit Transaction' : 'Add Transaction'}
                </h2>
                <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center modal-close-btn">
                  <X size={16} className="icon-adaptive" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Type toggle */}
                <div className="flex gap-2 p-1 rounded-xl type-toggle-bg">
                  {[
                    { val: 'expense', icon: TrendingDown, label: 'Expense', color: '#ef4444' },
                    { val: 'income',  icon: TrendingUp,   label: 'Income',  color: '#22c55e' },
                  ].map(({ val, icon: Icon, label, color }) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => { setType(val); setCategory(''); setCustomCategory('') }}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg font-semibold text-sm transition-all"
                      style={type === val ? {
                        background: val === 'income' ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)',
                        color: color,
                        border: `1px solid ${color}40`,
                      } : {
                        color: 'var(--text-muted)',
                      }}
                    >
                      <Icon size={15} />
                      {label}
                    </button>
                  ))}
                </div>

                {/* Amount */}
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold"
                    style={{ color: type === 'income' ? '#22c55e' : '#ef4444' }}>
                    {symbol}
                  </div>
                  <input
                    type="number"
                    inputMode="decimal"
                    placeholder="0"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    className="w-full text-center text-3xl font-bold bg-transparent border-b-2 amount-input outline-none pb-2"
                    style={{
                      borderColor: type === 'income' ? 'rgba(34,197,94,0.4)' : 'rgba(239,68,68,0.4)',
                      paddingTop: 8,
                    }}
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="text-xs font-semibold text-muted uppercase tracking-wider mb-2 block">
                    Category
                  </label>
                  <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
                    {categories.map(cat => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setCategory(cat.id)}
                        className={`category-pill flex-shrink-0 ${category === cat.id ? 'active' : ''}`}
                        style={category === cat.id ? { borderColor: cat.color + '66', color: cat.color } : {}}
                      >
                        <span>{cat.emoji}</span>
                        <span>{cat.label}</span>
                      </button>
                    ))}
                    {/* Custom pill */}
                    <button
                      type="button"
                      onClick={() => setCategory(CUSTOM_ID)}
                      className={`category-pill flex-shrink-0 ${category === CUSTOM_ID ? 'active' : ''}`}
                      style={category === CUSTOM_ID ? { borderColor: '#a78bfa66', color: '#a78bfa' } : {}}
                    >
                      <span>✏️</span>
                      <span>Custom</span>
                    </button>
                  </div>
                  {/* Custom category text input */}
                  <AnimatePresence>
                    {category === CUSTOM_ID && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-2 overflow-hidden"
                      >
                        <input
                          ref={customInputRef}
                          type="text"
                          className="input-field"
                          placeholder="e.g. Gym, Subscription, Pet care…"
                          value={customCategory}
                          onChange={e => setCustomCategory(e.target.value)}
                          maxLength={40}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Description */}
                <div>
                  <label className="text-xs font-semibold text-muted uppercase tracking-wider mb-2 block">
                    Description (optional)
                  </label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="What was this for?"
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    maxLength={80}
                  />
                </div>

                {/* Date */}
                <div>
                  <label className="text-xs font-semibold text-muted uppercase tracking-wider mb-2 block">
                    Date
                  </label>
                  <input
                    type="date"
                    className="input-field"
                    value={date}
                    max={getTodayKey()}
                    onChange={e => setDate(e.target.value)}
                  />
                </div>

                {error && (
                  <p className="text-sm font-medium" style={{ color: '#f87171' }}>{error}</p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary w-full mt-2"
                  style={{ borderRadius: 14, padding: '14px 24px', fontSize: '1rem' }}
                >
                  {submitting ? 'Saving…' : isEdit ? 'Update Transaction' : 'Add Transaction'}
                </button>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
