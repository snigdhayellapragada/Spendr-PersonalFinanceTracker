import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { db } from '../lib/db'

const MONEY_EMOJIS = ['💰', '💵', '🪙', '✨', '💎', '💸', '🤑', '💳']

const CURRENCIES = [
  { code: 'INR', symbol: '₹',   flag: '🇮🇳' },
  { code: 'USD', symbol: '$',   flag: '🇺🇸' },
  { code: 'EUR', symbol: '€',   flag: '🇪🇺' },
  { code: 'GBP', symbol: '£',   flag: '🇬🇧' },
  { code: 'AED', symbol: 'د.إ', flag: '🇦🇪' },
  { code: 'SGD', symbol: 'S$',  flag: '🇸🇬' },
  { code: 'JPY', symbol: '¥',   flag: '🇯🇵' },
  { code: 'CAD', symbol: 'C$',  flag: '🇨🇦' },
  { code: 'AUD', symbol: 'A$',  flag: '🇦🇺' },
  { code: 'MYR', symbol: 'RM',  flag: '🇲🇾' },
  { code: 'KRW', symbol: '₩',   flag: '🇰🇷' },
  { code: 'CHF', symbol: 'Fr',  flag: '🇨🇭' },
]

function FloatingEmoji({ emoji, delay, left, size }) {
  return (
    <motion.span
      style={{
        position: 'absolute',
        left: `${left}%`,
        top: '50%',
        fontSize: size,
        pointerEvents: 'none',
        userSelect: 'none',
        zIndex: 1,
      }}
      animate={{
        y: [0, -40, 0, -20, 0],
        x: [0, 8, -8, 4, 0],
        opacity: [0.7, 1, 0.7, 1, 0.7],
        scale: [1, 1.15, 1, 1.1, 1],
      }}
      transition={{
        duration: 4 + delay,
        repeat: Infinity,
        ease: 'easeInOut',
        delay,
      }}
    >
      {emoji}
    </motion.span>
  )
}

export function Onboarding() {
  const [name, setName] = useState('')
  const [city, setCity] = useState('')
  const [currency, setCurrency] = useState('INR')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!name.trim() || submitting) return
    setSubmitting(true)
    // Saving triggers useLiveQuery in useSettings → ThemedApp re-renders → onboarding disappears
    await Promise.all([
      db.settings.put({ key: 'userName', value: name.trim() }),
      db.settings.put({ key: 'userCity', value: city.trim() || 'Your City' }),
      db.settings.put({ key: 'currency', value: currency }),
      db.settings.put({ key: 'hasOnboarded', value: true }),
      db.settings.put({ key: 'joinedAt', value: Date.now() }),
    ])
  }

  const floatingItems = [
    { emoji: '💰', delay: 0,   left: 10, size: '1.4rem' },
    { emoji: '✨', delay: 0.6, left: 78, size: '1.1rem' },
    { emoji: '💵', delay: 1.2, left: 55, size: '1.2rem' },
    { emoji: '🪙', delay: 0.3, left: 28, size: '1rem'   },
    { emoji: '💎', delay: 1.8, left: 68, size: '1.1rem' },
    { emoji: '💸', delay: 0.9, left: 20, size: '1.2rem' },
  ]

  return (
    <motion.div
      key="onboarding"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -24, transition: { duration: 0.3 } }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 200,
        background: 'linear-gradient(180deg, #0f0f1a 0%, #0a0a0f 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 24px)',
        overflowY: 'auto',
      }}
    >
      {/* Orb with floating emojis */}
      <div className="relative flex items-center justify-center mb-5" style={{ width: 120, height: 120, flexShrink: 0 }}>
        {floatingItems.map((item, i) => (
          <FloatingEmoji key={i} {...item} />
        ))}
        <motion.div
          animate={{
            y: [0, -14, 0],
            boxShadow: [
              '0 0 30px rgba(99,102,241,0.45)',
              '0 0 60px rgba(99,102,241,0.7)',
              '0 0 30px rgba(99,102,241,0.45)',
            ],
          }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            width: 80,
            height: 80,
            borderRadius: '50%',
            background: 'radial-gradient(circle at 35% 30%, #a5b4fc, #6366f1 45%, #4338ca)',
            position: 'relative',
            zIndex: 2,
            flexShrink: 0,
          }}
        >
          {/* Specular highlight */}
          <div style={{
            position: 'absolute', top: '15%', left: '20%',
            width: '40%', height: '30%', borderRadius: '50%',
            background: 'radial-gradient(ellipse, rgba(255,255,255,0.4) 0%, transparent 75%)',
            filter: 'blur(2px)',
          }} />
        </motion.div>
      </div>

      <p className="gradient-text text-2xl font-bold mb-1 select-none">Spendr</p>
      <p className="text-sm mb-10 text-center select-none" style={{ color: 'rgba(255,255,255,0.35)' }}>
        Your personal finance tracker
      </p>

      {/* Form card */}
      <div className="w-full max-w-sm glass-card p-6">
        <h2 className="text-xl font-bold text-white mb-1">Welcome! 👋</h2>
        <p className="text-sm text-muted mb-6">Let's set up your profile real quick</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              className="text-xs font-semibold uppercase tracking-wider mb-1.5 block"
              style={{ color: 'rgba(255,255,255,0.4)' }}
            >
              Your Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Priya Sharma"
              className="input-field w-full"
              autoFocus
              autoComplete="name"
            />
          </div>

          <div>
            <label
              className="text-xs font-semibold uppercase tracking-wider mb-1.5 block"
              style={{ color: 'rgba(255,255,255,0.4)' }}
            >
              City
            </label>
            <input
              type="text"
              value={city}
              onChange={e => setCity(e.target.value)}
              placeholder="e.g. Mumbai"
              className="input-field w-full"
              autoComplete="address-level2"
            />
          </div>

          <div>
            <label
              className="text-xs font-semibold uppercase tracking-wider mb-2 block"
              style={{ color: 'rgba(255,255,255,0.4)' }}
            >
              Currency
            </label>
            <div
              className="flex gap-2 overflow-x-auto pb-1"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {CURRENCIES.map(c => (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => setCurrency(c.code)}
                  className="flex-shrink-0 flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all"
                  style={currency === c.code ? {
                    background: 'rgba(99,102,241,0.25)',
                    border: '1px solid rgba(99,102,241,0.5)',
                  } : {
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.08)',
                  }}
                >
                  <span style={{ fontSize: '1.25rem', lineHeight: 1 }}>{c.flag}</span>
                  <span className="text-[11px] font-semibold" style={{ color: currency === c.code ? '#a5b4fc' : 'rgba(255,255,255,0.5)' }}>
                    {c.code}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <motion.button
            type="submit"
            disabled={!name.trim() || submitting}
            whileTap={{ scale: 0.97 }}
            className="btn-primary w-full py-3.5 rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 mt-2"
            style={{ opacity: !name.trim() ? 0.45 : 1, transition: 'opacity 0.2s' }}
          >
            {submitting ? 'Setting up…' : 'Start Tracking'}
            {!submitting && <ArrowRight size={16} />}
          </motion.button>
        </form>
      </div>

      {/* Privacy note */}
      <p
        className="text-xs text-center mt-6 select-none"
        style={{ color: 'rgba(255,255,255,0.22)' }}
      >
        🔒 All your data stays on your device only
      </p>
    </motion.div>
  )
}
