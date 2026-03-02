import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { useSettings } from './hooks/useSettings'
import { ErrorBoundary } from './components/ErrorBoundary'
import { OfflineBadge } from './components/OfflineBadge'
import { BottomNav } from './components/BottomNav'
import { Onboarding } from './components/Onboarding'
import Home from './pages/Home'
import Charts from './pages/Charts'
import Budget from './pages/Budget'
import Calendar from './pages/Calendar'
import Profile from './pages/Profile'
import Settings from './pages/Settings'

// Only show splash once per session (not on every route change)
let splashShown = false

function SplashScreen({ onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 1800)
    return () => clearTimeout(t)
  }, [onDone])

  return (
    <motion.div
      key="splash"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.45 } }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 300,
        background: 'linear-gradient(180deg, #0f0f1a 0%, #0a0a0f 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 16,
      }}
    >
      {/* Orb */}
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
        style={{
          width: 88,
          height: 88,
          borderRadius: '50%',
          background: 'radial-gradient(circle at 35% 30%, #818cf8, #6366f1 45%, #4338ca)',
          boxShadow: '0 0 50px rgba(99,102,241,0.55)',
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Specular highlight */}
        <div style={{
          position: 'absolute', top: '12%', left: '18%',
          width: '40%', height: '30%', borderRadius: '50%',
          background: 'radial-gradient(ellipse, rgba(255,255,255,0.4) 0%, transparent 75%)',
          filter: 'blur(2px)',
          pointerEvents: 'none',
        }} />
        {/* Money emoji */}
        <span style={{ fontSize: 36, lineHeight: 1, position: 'relative', zIndex: 1 }}>💰</span>
      </motion.div>

      {/* App name */}
      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.25 }}
        className="gradient-text"
        style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.02em' }}
      >
        Spendr
      </motion.p>

      {/* Tagline */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.5 }}
        style={{ color: 'rgba(255,255,255,0.3)', fontSize: 13 }}
      >
        Your personal finance tracker
      </motion.p>
    </motion.div>
  )
}

function AnimatedRoutes() {
  const location = useLocation()
  return (
    <AnimatePresence mode="sync">
      <Routes location={location} key={location.pathname}>
        <Route path="/"         element={<Home />}     />
        <Route path="/charts"   element={<Charts />}   />
        <Route path="/budget"   element={<Budget />}   />
        <Route path="/calendar" element={<Calendar />} />
        <Route path="/profile"  element={<Profile />}  />
        <Route path="/settings" element={<Settings />} />
        <Route path="*"         element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  )
}

function ThemedApp() {
  const { settings, isLoading } = useSettings()
  const [showSplash, setShowSplash] = useState(!splashShown)

  const handleSplashDone = () => {
    splashShown = true
    setShowSplash(false)
  }

  useEffect(() => {
    const theme = settings.theme || 'dark'
    document.documentElement.className = theme
  }, [settings.theme])

  // Loading splash
  if (isLoading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: '#0a0a0f' }}
      >
        <div className="flex flex-col items-center gap-4">
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              background: 'radial-gradient(circle at 35% 30%, #818cf8, #6366f1 45%, #4338ca)',
              boxShadow: '0 0 30px rgba(99,102,241,0.5)',
              animation: 'orbPulse 2s ease-in-out infinite',
            }}
          />
          <p className="gradient-text text-lg font-bold">Spendr</p>
        </div>
      </div>
    )
  }

  const isDark = (settings.theme || 'dark') === 'dark'
  const appBg = isDark ? '#0a0a0f' : '#f0f0fa'

  // Always show splash first (once per session), then onboarding or main app
  return (
    <>
      <AnimatePresence>
        {showSplash && (
          <SplashScreen key="splash" onDone={handleSplashDone} />
        )}
      </AnimatePresence>

      {!showSplash && !settings.userName && (
        <AnimatePresence>
          <Onboarding key="onboarding" />
        </AnimatePresence>
      )}

      {!showSplash && settings.userName && (
        <AnimatePresence mode="wait">
          <motion.div
            key="main-app"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35 }}
            style={{ minHeight: '100vh', background: appBg }}
          >
            <OfflineBadge />
            <AnimatedRoutes />
            <BottomNav />
          </motion.div>
        </AnimatePresence>
      )}
    </>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <ThemedApp />
      </BrowserRouter>
    </ErrorBoundary>
  )
}
