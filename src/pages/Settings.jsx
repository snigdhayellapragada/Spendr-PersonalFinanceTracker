import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Moon, Sun, Globe, Download, Trash2, Bell, Info, ChevronRight, AlertCircle, Target,
} from 'lucide-react'
import { useSettings } from '../hooks/useSettings'
import { useNotifications } from '../hooks/useNotifications'
import { formatCurrency } from '../utils/formatters'

const pageVariants = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] } },
  exit:    { opacity: 0, transition: { duration: 0.1 } },
}

const CURRENCIES = [
  { code: 'INR', label: 'Indian Rupee',        symbol: '₹',   flag: '🇮🇳' },
  { code: 'USD', label: 'US Dollar',           symbol: '$',   flag: '🇺🇸' },
  { code: 'EUR', label: 'Euro',                symbol: '€',   flag: '🇪🇺' },
  { code: 'GBP', label: 'British Pound',       symbol: '£',   flag: '🇬🇧' },
  { code: 'JPY', label: 'Japanese Yen',        symbol: '¥',   flag: '🇯🇵' },
  { code: 'AED', label: 'UAE Dirham',          symbol: 'د.إ', flag: '🇦🇪' },
  { code: 'SGD', label: 'Singapore Dollar',    symbol: 'S$',  flag: '🇸🇬' },
  { code: 'CAD', label: 'Canadian Dollar',     symbol: 'C$',  flag: '🇨🇦' },
  { code: 'AUD', label: 'Australian Dollar',   symbol: 'A$',  flag: '🇦🇺' },
  { code: 'CHF', label: 'Swiss Franc',         symbol: 'Fr',  flag: '🇨🇭' },
  { code: 'KRW', label: 'South Korean Won',    symbol: '₩',   flag: '🇰🇷' },
  { code: 'MYR', label: 'Malaysian Ringgit',   symbol: 'RM',  flag: '🇲🇾' },
]

function Toggle({ active, onChange }) {
  return (
    <button
      type="button"
      onClick={onChange}
      className="flex-shrink-0 relative w-12 h-6 rounded-full transition-colors duration-200 settings-toggle"
      style={{ background: active ? 'linear-gradient(135deg, #6366f1, #8b5cf6)' : undefined }}
    >
      <motion.div
        className="absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-md"
        animate={{ x: active ? 24 : 0 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      />
    </button>
  )
}

function SettingRow({ icon: Icon, iconColor = '#818cf8', label, subtitle, action, rightEl }) {
  return (
    <div
      className="flex items-center gap-3 px-4 py-3.5"
      onClick={action}
      style={{ cursor: action ? 'pointer' : 'default' }}
    >
      <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: `${iconColor}22` }}>
        <Icon size={17} style={{ color: iconColor }} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold page-title">{label}</p>
        {subtitle && <p className="text-xs text-muted mt-0.5">{subtitle}</p>}
      </div>
      {rightEl || (action && <ChevronRight size={16} className="text-muted" />)}
    </div>
  )
}

function SectionHeader({ label }) {
  return (
    <div className="px-5 pt-5 pb-2">
      <span className="text-xs font-semibold text-muted uppercase tracking-wider">{label}</span>
    </div>
  )
}

export default function Settings() {
  const { settings, updateSetting, toggleTheme, exportCSV, clearAllData } = useSettings()
  const { requestPermission, isGranted, isSupported } = useNotifications()
  const [showCurrencyPicker, setShowCurrencyPicker] = useState(false)
  const [showClearConfirm, setShowClearConfirm] = useState(false)
  const [showDailyLimit, setShowDailyLimit]     = useState(false)
  const [dailyLimitInput, setDailyLimitInput]   = useState('')

  const isDark = (settings.theme || 'dark') === 'dark'
  const currency = settings.currency || 'INR'
  const notifications = settings.notifications !== false
  const currencyMeta = CURRENCIES.find(c => c.code === currency) || CURRENCIES[0]
  const dailyLimit   = settings.dailyLimit || 0

  const handleSaveDailyLimit = async () => {
    const val = parseFloat(dailyLimitInput)
    if (!isNaN(val) && val > 0) {
      await updateSetting('dailyLimit', val)
    } else {
      await updateSetting('dailyLimit', 0)
    }
    setShowDailyLimit(false)
  }

  const handleClearData = async () => {
    await clearAllData()
    setShowClearConfirm(false)
  }

  const handleNotificationsToggle = async () => {
    const turningOn = !notifications
    if (turningOn && isSupported && !isGranted) {
      await requestPermission()
    }
    await updateSetting('notifications', turningOn)
  }

  const notifSubtitle = () => {
    if (!notifications) return 'Disabled'
    if (!isSupported) return 'Not supported on this browser'
    if (!isGranted) return 'Enabled — tap to allow OS alerts'
    return 'Enabled'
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
        <div className="pt-12">
          {/* Header */}
          <div className="px-5 mb-4">
            <h1 className="text-2xl font-bold page-title">Settings</h1>
          </div>

          {/* Appearance */}
          <SectionHeader label="Appearance" />
          <div className="mx-5 glass-card overflow-hidden">
            <SettingRow
              icon={isDark ? Moon : Sun}
              iconColor={isDark ? '#818cf8' : '#f59e0b'}
              label="Theme"
              subtitle={isDark ? 'Dark mode' : 'Light mode'}
              rightEl={<Toggle active={isDark} onChange={toggleTheme} />}
            />
          </div>

          {/* Preferences */}
          <SectionHeader label="Preferences" />
          <div className="mx-5 glass-card overflow-hidden">
            <SettingRow
              icon={Globe}
              iconColor="#06b6d4"
              label="Currency"
              subtitle={`${currencyMeta.flag} ${currencyMeta.label} (${currencyMeta.symbol})`}
              action={() => setShowCurrencyPicker(true)}
            />
            <hr className="divider mx-4" />
            <SettingRow
              icon={Bell}
              iconColor="#f59e0b"
              label="Notifications"
              subtitle={notifSubtitle()}
              rightEl={
                <div className="flex items-center gap-2">
                  {notifications && isSupported && !isGranted && (
                    <AlertCircle size={14} style={{ color: '#f59e0b' }} />
                  )}
                  <Toggle
                    active={notifications}
                    onChange={handleNotificationsToggle}
                  />
                </div>
              }
            />
            <hr className="divider mx-4" />
            <SettingRow
              icon={Target}
              iconColor="#818cf8"
              label="Daily Spending Limit"
              subtitle={dailyLimit > 0 ? `${formatCurrency(dailyLimit, currency)} / day` : 'Not set'}
              action={() => { setDailyLimitInput(dailyLimit > 0 ? String(dailyLimit) : ''); setShowDailyLimit(true) }}
            />
          </div>

          {/* Data */}
          <SectionHeader label="Data" />
          <div className="mx-5 glass-card overflow-hidden">
            <SettingRow
              icon={Download}
              iconColor="#10b981"
              label="Export CSV"
              subtitle="Download all your transactions"
              action={exportCSV}
            />
            <hr className="divider mx-4" />
            <SettingRow
              icon={Trash2}
              iconColor="#ef4444"
              label="Clear All Data"
              subtitle="Permanently delete all transactions"
              action={() => setShowClearConfirm(true)}
            />
          </div>

          {/* About */}
          <SectionHeader label="About" />
          <div className="mx-5 glass-card overflow-hidden">
            <SettingRow
              icon={Info}
              iconColor="#8b5cf6"
              label="Spendr"
              subtitle="Version 1.0.0 • Made with ♥ by Snigdha"
            />
          </div>

          {/* Footer */}
          <div className="flex flex-col items-center py-10 gap-1">
            <div className="text-3xl mb-2">💜</div>
            <p className="gradient-text text-xs font-semibold">Spendr v1.0</p>
          </div>
        </div>
      </motion.div>

      {/* Currency Picker Modal */}
      <AnimatePresence>
        {showCurrencyPicker && (
          <>
            <motion.div
              className="modal-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCurrencyPicker(false)}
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
                paddingBottom: 'calc(env(safe-area-inset-bottom,0px) + 24px)',
                maxHeight: '75vh',
                overflowY: 'auto',
              }}
            >
              <div className="flex justify-center pt-3 sticky top-0">
                <div className="w-10 h-1 rounded-full modal-handle" />
              </div>
              <div className="px-5 py-4">
                <h3 className="text-lg font-bold page-title mb-4">Select Currency</h3>
                <div className="space-y-2">
                  {CURRENCIES.map(c => (
                    <button
                      key={c.code}
                      onClick={() => { updateSetting('currency', c.code); setShowCurrencyPicker(false) }}
                      className="w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all currency-option"
                      style={currency === c.code ? {
                        background: 'rgba(99,102,241,0.15)',
                        border: '1px solid rgba(99,102,241,0.35)',
                      } : {}}
                    >
                      <span className="text-2xl">{c.flag}</span>
                      <div className="flex-1 text-left">
                        <p className="text-sm font-semibold page-title">{c.label}</p>
                        <p className="text-xs text-muted">{c.symbol} · {c.code}</p>
                      </div>
                      {currency === c.code && (
                        <div className="w-5 h-5 rounded-full flex items-center justify-center"
                          style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
                          <span style={{ fontSize: 10, color: '#fff' }}>✓</span>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Daily Limit Modal */}
      <AnimatePresence>
        {showDailyLimit && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowDailyLimit(false)}
            style={{
              position: 'fixed', inset: 0, zIndex: 110,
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
              style={{ width: '100%', maxWidth: 340 }}
            >
              <div className="glass-card-strong p-6">
                <h3 className="text-base font-bold page-title mb-1">Daily Spending Limit</h3>
                <p className="text-xs text-muted mb-4">Set a daily cap on expenses. A progress bar will appear on your Home screen.</p>
                <label className="text-xs font-semibold text-muted uppercase tracking-wider mb-2 block">
                  Limit Amount
                </label>
                <input
                  type="number"
                  inputMode="numeric"
                  autoFocus
                  className="input-field mb-4"
                  placeholder="e.g. 500"
                  value={dailyLimitInput}
                  onChange={e => setDailyLimitInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') handleSaveDailyLimit() }}
                />
                <div className="flex gap-3">
                  <button
                    onClick={() => { updateSetting('dailyLimit', 0); setShowDailyLimit(false) }}
                    className="flex-1 py-3 rounded-xl font-semibold text-sm cancel-btn"
                  >
                    Remove
                  </button>
                  <button
                    onClick={handleSaveDailyLimit}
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

      {/* Clear Data Confirm Modal */}
      <AnimatePresence>
        {showClearConfirm && (
          /* Full-screen centring wrapper — avoids Framer transform conflicts */
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowClearConfirm(false)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 110,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0 24px',
              background: 'rgba(0,0,0,0.6)',
              backdropFilter: 'blur(4px)',
              WebkitBackdropFilter: 'blur(4px)',
            }}
          >
            <motion.div
              initial={{ scale: 0.88, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.88, opacity: 0, y: 16 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              onClick={e => e.stopPropagation()}
              style={{ width: '100%', maxWidth: 340 }}
            >
              <div className="glass-card-strong p-6 text-center">
                <div className="text-4xl mb-3">🗑️</div>
                <h3 className="text-lg font-bold page-title mb-2">Clear All Data?</h3>
                <p className="text-sm text-muted mb-5">
                  This will permanently delete all your transactions and budgets. This action cannot be undone.
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowClearConfirm(false)}
                    className="flex-1 py-3 rounded-xl font-semibold text-sm cancel-btn"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleClearData}
                    className="flex-1 py-3 rounded-xl font-semibold text-sm text-white"
                    style={{ background: 'rgba(239,68,68,0.8)', boxShadow: '0 4px 16px rgba(239,68,68,0.3)' }}
                  >
                    Clear Data
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
