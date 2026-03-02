import { useLiveQuery } from 'dexie-react-hooks'
import { useCallback, useState, useEffect } from 'react'
import { db } from '../lib/db'
import { parseISO, isWithinInterval } from 'date-fns'

export function useTransactions() {
  // Primary: live query (auto-updates on DB changes)
  const liveTransactions = useLiveQuery(
    () => db.transactions.orderBy('date').reverse().toArray(),
    []
  )

  // Fallback state for manual refresh (handles mobile edge cases)
  const [fallback, setFallback] = useState(null)

  // If liveQuery returns undefined after 2s, do a one-time manual fetch
  useEffect(() => {
    if (liveTransactions !== undefined) {
      setFallback(null) // live query is working, clear fallback
      return
    }
    const timer = setTimeout(async () => {
      try {
        const rows = await db.transactions.orderBy('date').reverse().toArray()
        setFallback(rows)
      } catch (e) {
        setFallback([])
      }
    }, 2000)
    return () => clearTimeout(timer)
  }, [liveTransactions])

  const transactions = liveTransactions ?? fallback
  const isLoading = transactions === null || transactions === undefined
  const list = transactions ?? []

  const totalIncome = list
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0)

  const totalExpenses = list
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0)

  const balance = totalIncome - totalExpenses

  const addTransaction = useCallback(async (data) => {
    const id = await db.transactions.add({
      ...data,
      amount: parseFloat(data.amount),
      createdAt: Date.now(),
    })
    // Eagerly update fallback so mobile sees the change immediately
    // even if useLiveQuery notification is delayed
    try {
      const rows = await db.transactions.orderBy('date').reverse().toArray()
      setFallback(rows)
    } catch {}
    return id
  }, [])

  const editTransaction = useCallback(async (id, data) => {
    await db.transactions.update(id, {
      ...data,
      amount: parseFloat(data.amount),
    })
  }, [])

  const deleteTransaction = useCallback(async (id) => {
    await db.transactions.delete(id)
    try {
      const rows = await db.transactions.orderBy('date').reverse().toArray()
      setFallback(rows)
    } catch {}
  }, [])

  const togglePin = useCallback(async (id) => {
    const tx = list.find(t => t.id === id)
    if (!tx) return
    await db.transactions.update(id, { pinned: !tx.pinned })
    try {
      const rows = await db.transactions.orderBy('date').reverse().toArray()
      setFallback(rows)
    } catch {}
  }, [list])

  const getByMonth = useCallback((monthKey) => {
    // monthKey format: 'yyyy-MM'
    return list.filter(t => t.date && t.date.startsWith(monthKey))
  }, [list])

  const getByDateRange = useCallback((startDate, endDate) => {
    return list.filter(t => {
      if (!t.date) return false
      try {
        const d = parseISO(t.date)
        return isWithinInterval(d, { start: startDate, end: endDate })
      } catch {
        return false
      }
    })
  }, [list])

  const getByCategory = useCallback((category) => {
    return list.filter(t => t.category === category)
  }, [list])

  const getByDay = useCallback((dateStr) => {
    return list.filter(t => t.date === dateStr)
  }, [list])

  const getDailyTotals = useCallback(() => {
    const totals = {}
    list.filter(t => t.type === 'expense').forEach(t => {
      if (t.date) {
        totals[t.date] = (totals[t.date] || 0) + t.amount
      }
    })
    return totals
  }, [list])

  const getCategoryTotals = useCallback((monthKey = null) => {
    const filtered = monthKey ? list.filter(t => t.date?.startsWith(monthKey)) : list
    const totals = {}
    filtered.filter(t => t.type === 'expense').forEach(t => {
      totals[t.category] = (totals[t.category] || 0) + t.amount
    })
    return totals
  }, [list])

  return {
    transactions: list,
    isLoading,
    totalIncome,
    totalExpenses,
    balance,
    addTransaction,
    editTransaction,
    deleteTransaction,
    togglePin,
    getByMonth,
    getByDateRange,
    getByCategory,
    getByDay,
    getDailyTotals,
    getCategoryTotals,
  }
}
