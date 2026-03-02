import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const EMOJIS = ['💰', '💵', '🪙', '✨', '💎', '🤑', '💸']

function generateParticles(count = 28) {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    emoji: EMOJIS[i % EMOJIS.length],
    left: Math.random() * 90 + 5,       // 5% to 95%
    delay: Math.random() * 0.9,
    duration: 1.1 + Math.random() * 1.0,
    size: 18 + Math.floor(Math.random() * 16),
    rotate: Math.random() * 360,
  }))
}

export function ParticleRain({ isActive, onComplete }) {
  const [particles, setParticles] = useState([])
  const timerRef = useRef(null)

  useEffect(() => {
    if (isActive) {
      setParticles(generateParticles(28))
      clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => {
        setParticles([])
        onComplete?.()
      }, 2600)
    } else {
      setParticles([])
    }
    return () => clearTimeout(timerRef.current)
  }, [isActive, onComplete])

  return (
    <AnimatePresence>
      {particles.length > 0 && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            pointerEvents: 'none',
            overflow: 'hidden',
          }}
        >
          {particles.map(p => (
            <motion.div
              key={p.id}
              initial={{ y: -60, opacity: 1, rotate: 0, x: `${p.left}vw` }}
              animate={{ y: '110vh', opacity: 0, rotate: p.rotate + 360 }}
              transition={{ duration: p.duration, delay: p.delay, ease: 'easeIn' }}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                fontSize: p.size,
                lineHeight: 1,
                userSelect: 'none',
              }}
            >
              {p.emoji}
            </motion.div>
          ))}
        </div>
      )}
    </AnimatePresence>
  )
}
