import { useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

export function OfflineBadge() {
  const [isOnline, setIsOnline] = useState(navigator.onLine)

  useEffect(() => {
    const onOnline = () => setIsOnline(true)
    const onOffline = () => setIsOnline(false)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [])

  return (
    <AnimatePresence>
      {!isOnline && (
        <motion.div
          initial={{ y: -60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -60, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="fixed top-4 left-1/2 z-[200]"
          style={{ transform: 'translateX(-50%)' }}
        >
          <div
            className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium text-white"
            style={{
              background: 'rgba(239,68,68,0.9)',
              backdropFilter: 'blur(12px)',
              boxShadow: '0 4px 20px rgba(239,68,68,0.4)',
            }}
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
            </span>
            No Internet Connection
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
