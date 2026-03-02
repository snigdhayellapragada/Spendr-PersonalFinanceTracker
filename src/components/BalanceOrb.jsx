import { motion } from 'framer-motion'
import { formatCurrency } from '../utils/formatters'

export function BalanceOrb({ balance = 0, currency = 'INR' }) {
  const isDeficit = balance < 0

  const orbGradient = isDeficit
    ? 'radial-gradient(circle at 32% 30%, #fca5a5 0%, #ef4444 35%, #b91c1c 65%, #450a0a 100%)'
    : 'radial-gradient(circle at 32% 30%, #818cf8 0%, #6366f1 35%, #4338ca 65%, #1e1b4b 100%)'

  const rimColor = isDeficit
    ? 'radial-gradient(ellipse, rgba(252,165,165,0.55) 0%, transparent 75%)'
    : 'radial-gradient(ellipse, rgba(167,139,250,0.55) 0%, transparent 75%)'

  const glowColor = isDeficit
    ? 'rgba(239, 68, 68, 0.3)'
    : 'rgba(99, 102, 241, 0.25)'

  return (
    <div className="flex flex-col items-center select-none">
      <motion.div
        animate={{ y: [0, -14, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="relative"
      >
        {/* Main orb */}
        <motion.div
          animate={{ background: orbGradient }}
          transition={{ duration: 0.6 }}
          style={{
            width: 200,
            height: 200,
            borderRadius: '50%',
            background: orbGradient,
            animation: 'orbPulse 4s ease-in-out infinite',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Specular highlight */}
          <div
            style={{
              position: 'absolute',
              top: '14%',
              left: '18%',
              width: '42%',
              height: '32%',
              borderRadius: '50%',
              background: 'radial-gradient(ellipse, rgba(255,255,255,0.38) 0%, transparent 75%)',
              filter: 'blur(3px)',
            }}
          />
          {/* Secondary highlight */}
          <div
            style={{
              position: 'absolute',
              top: '10%',
              left: '24%',
              width: '20%',
              height: '16%',
              borderRadius: '50%',
              background: 'rgba(255,255,255,0.5)',
              filter: 'blur(5px)',
            }}
          />
          {/* Rim light bottom-right */}
          <div
            style={{
              position: 'absolute',
              bottom: '12%',
              right: '14%',
              width: '28%',
              height: '22%',
              borderRadius: '50%',
              background: rimColor,
              filter: 'blur(6px)',
            }}
          />
          {/* Center content */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 2,
            }}
          >
            <span style={{ color: 'rgba(255,255,255,0.65)', fontSize: 12, fontWeight: 500, letterSpacing: '0.05em' }}>
              NET BALANCE
            </span>
            <span style={{ color: '#fff', fontSize: 26, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.1 }}>
              {formatCurrency(Math.abs(balance), currency)}
            </span>
            {isDeficit && (
              <span style={{ color: 'rgba(254,202,202,0.9)', fontSize: 11, fontWeight: 500 }}>in deficit</span>
            )}
          </div>
        </motion.div>

        {/* Ground shadow / glow */}
        <div
          style={{
            width: 120,
            height: 18,
            borderRadius: '50%',
            background: glowColor,
            filter: 'blur(14px)',
            margin: '10px auto 0',
          }}
        />
      </motion.div>
    </div>
  )
}
