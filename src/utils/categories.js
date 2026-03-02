export const CATEGORIES = [
  { id: 'Food',          label: 'Food',          emoji: '🍔', color: '#f59e0b', type: 'expense' },
  { id: 'Transport',     label: 'Transport',     emoji: '🚗', color: '#3b82f6', type: 'expense' },
  { id: 'Shopping',      label: 'Shopping',      emoji: '🛍️', color: '#ec4899', type: 'expense' },
  { id: 'Entertainment', label: 'Entertainment', emoji: '🎬', color: '#8b5cf6', type: 'expense' },
  { id: 'Health',        label: 'Health',        emoji: '💊', color: '#10b981', type: 'expense' },
  { id: 'Bills',         label: 'Bills',         emoji: '📱', color: '#6366f1', type: 'expense' },
  { id: 'Travel',        label: 'Travel',        emoji: '✈️', color: '#06b6d4', type: 'expense' },
  { id: 'Miscellaneous', label: 'Miscellaneous', emoji: '📦', color: '#64748b', type: 'expense' },
  { id: 'Savings',       label: 'Savings',       emoji: '🏦', color: '#818cf8', type: 'savings' },
  { id: 'Salary',        label: 'Salary',        emoji: '💼', color: '#22c55e', type: 'income'  },
  { id: 'Freelance',     label: 'Freelance',     emoji: '💻', color: '#34d399', type: 'income'  },
  { id: 'Investment',    label: 'Investment',    emoji: '📈', color: '#10b981', type: 'income'  },
  { id: 'Gift',          label: 'Gift',          emoji: '🎁', color: '#f472b6', type: 'income'  },
  { id: 'Other Income',  label: 'Other Income',  emoji: '💰', color: '#a3e635', type: 'income'  },
]

export const EXPENSE_CATEGORIES = CATEGORIES.filter(c => c.type === 'expense')
export const INCOME_CATEGORIES = CATEGORIES.filter(c => c.type === 'income')

export const getCategoryMeta = (id) =>
  CATEGORIES.find(c => c.id === id) ?? { id: id || 'Other', label: id || 'Other', emoji: '📌', color: '#64748b', type: 'expense' }

export const CHART_COLORS = CATEGORIES.map(c => c.color)
