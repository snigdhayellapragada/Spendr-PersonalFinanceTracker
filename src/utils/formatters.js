import { format, isToday, isYesterday, startOfWeek, endOfWeek, startOfMonth, endOfMonth, subWeeks, subMonths } from 'date-fns'

export const formatCurrency = (amount, currency = 'INR') => {
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(amount)
  } catch {
    return `₹${Math.round(amount).toLocaleString('en-IN')}`
  }
}

export const formatCurrencyCompact = (amount, currency = 'INR') => {
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}K`
  return formatCurrency(amount, currency)
}

export const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  if (isToday(d)) return 'Today'
  if (isYesterday(d)) return 'Yesterday'
  return format(d, 'MMM d, yyyy')
}

export const formatDateShort = (dateStr) => {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return format(d, 'MMM d')
}

export const formatMonth = (date) => {
  const d = typeof date === 'string' ? new Date(date) : date
  return format(d, 'MMMM yyyy')
}

export const formatMonthShort = (date) => {
  const d = typeof date === 'string' ? new Date(date) : date
  return format(d, 'MMM yy')
}

export const getMonthKey = (date = new Date()) => {
  const d = typeof date === 'string' ? new Date(date) : date
  return format(d, 'yyyy-MM')
}

export const getTodayKey = () => format(new Date(), 'yyyy-MM-dd')

export const getWeekRanges = (count = 8) => {
  const ranges = []
  for (let i = count - 1; i >= 0; i--) {
    const weekDate = subWeeks(new Date(), i)
    ranges.push({
      start: startOfWeek(weekDate, { weekStartsOn: 1 }),
      end: endOfWeek(weekDate, { weekStartsOn: 1 }),
      label: format(startOfWeek(weekDate, { weekStartsOn: 1 }), 'MMM d'),
    })
  }
  return ranges
}

export const getMonthRanges = (count = 6) => {
  const ranges = []
  for (let i = count - 1; i >= 0; i--) {
    const monthDate = subMonths(new Date(), i)
    ranges.push({
      start: startOfMonth(monthDate),
      end: endOfMonth(monthDate),
      label: format(monthDate, 'MMM'),
      key: format(monthDate, 'yyyy-MM'),
    })
  }
  return ranges
}

export const greeting = () => {
  const h = new Date().getHours()
  if (h < 12) return 'Good Morning'
  if (h < 17) return 'Good Afternoon'
  return 'Good Evening'
}
