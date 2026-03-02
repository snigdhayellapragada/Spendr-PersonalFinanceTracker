import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useCallback } from 'react'
import { db } from '../lib/db'

function arrayToObject(arr = []) {
  return arr.reduce((acc, { key, value }) => {
    acc[key] = value
    return acc
  }, {})
}

export function useSettings() {
  const rawSettings = useLiveQuery(() => db.settings.toArray(), [])
  const isLoading = rawSettings === undefined

  const settings = arrayToObject(rawSettings ?? [])

  // Apply theme class to <html> whenever theme changes
  useEffect(() => {
    const theme = settings.theme || 'dark'
    document.documentElement.className = theme
  }, [settings.theme])

  const updateSetting = useCallback(async (key, value) => {
    await db.settings.put({ key, value })
  }, [])

  const toggleTheme = useCallback(async () => {
    const current = settings.theme || 'dark'
    const next = current === 'dark' ? 'light' : 'dark'
    await db.settings.put({ key: 'theme', value: next })
  }, [settings.theme])

  const exportCSV = useCallback(async () => {
    const transactions = await db.transactions.orderBy('date').reverse().toArray()
    const header = 'Date,Description,Category,Type,Amount\n'
    const rows = transactions
      .map(t => `${t.date},"${t.description}",${t.category},${t.type},${t.amount}`)
      .join('\n')

    const csvContent = header + rows
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `spendr-export-${new Date().toISOString().split('T')[0]}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }, [])

  const clearAllData = useCallback(async () => {
    await Promise.all([
      db.transactions.clear(),
      db.budgets.clear(),
      db.notifications.clear(),
    ])
  }, [])

  return {
    settings,
    isLoading,
    updateSetting,
    toggleTheme,
    exportCSV,
    clearAllData,
  }
}
