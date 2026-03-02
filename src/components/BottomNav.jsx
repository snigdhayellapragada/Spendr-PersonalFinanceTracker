import { NavLink, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Home, BarChart2, Target, Calendar, User, Settings } from 'lucide-react'
import { useSettings } from '../hooks/useSettings'

const TABS = [
  { path: '/',         icon: Home,      label: 'Home'     },
  { path: '/charts',   icon: BarChart2, label: 'Charts'   },
  { path: '/budget',   icon: Target,    label: 'Budget'   },
  { path: '/calendar', icon: Calendar,  label: 'Calendar' },
  { path: '/profile',  icon: User,      label: 'Profile'  },
  { path: '/settings', icon: Settings,  label: 'Settings' },
]

export function BottomNav() {
  const { pathname } = useLocation()
  const { settings } = useSettings()
  const isDark = (settings.theme || 'dark') === 'dark'

  const inactiveColor = isDark ? 'rgba(255,255,255,0.38)' : 'rgba(0,0,0,0.4)'
  const activeColor   = '#818cf8'
  const activeIconBg  = isDark ? 'rgba(99,102,241,0.15)' : 'rgba(99,102,241,0.1)'

  return (
    <nav className="bottom-nav">
      <div className="flex items-center justify-around px-2 py-2">
        {TABS.map(({ path, icon: Icon, label }) => {
          const active = pathname === path || (path !== '/' && pathname.startsWith(path))
          return (
            <NavLink
              key={path}
              to={path}
              className="flex flex-col items-center gap-0.5 flex-1 py-1 select-none"
              style={{ textDecoration: 'none' }}
              onClick={() => { if (navigator.vibrate) navigator.vibrate(8) }}
            >
              <motion.div
                className="relative flex flex-col items-center"
                whileTap={{ scale: 0.82 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              >
                {active && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute -top-1 w-1 h-1 rounded-full"
                    style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}

                <div
                  className="p-1.5 rounded-xl transition-all duration-200"
                  style={active ? { background: activeIconBg } : {}}
                >
                  <Icon
                    size={20}
                    strokeWidth={active ? 2.2 : 1.8}
                    style={{ color: active ? activeColor : inactiveColor, transition: 'color 0.2s ease' }}
                  />
                </div>

                <span
                  className="text-[10px] font-medium leading-none"
                  style={{ color: active ? activeColor : inactiveColor, transition: 'color 0.2s ease' }}
                >
                  {label}
                </span>
              </motion.div>
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}
