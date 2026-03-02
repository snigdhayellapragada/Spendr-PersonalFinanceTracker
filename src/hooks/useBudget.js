import { useLiveQuery } from 'dexie-react-hooks'
import { useCallback } from 'react'
import { db } from '../lib/db'
import { useTransactions } from './useTransactions'
import { format } from 'date-fns'

export function useBudget(monthKey = null) {
  const currentMonth = monthKey || format(new Date(), 'yyyy-MM')

  const budgets = useLiveQuery(
    () => db.budgets.where('month').equals(currentMonth).toArray(),
    [currentMonth]
  )

  const { getByMonth } = useTransactions()

  const isLoading = budgets === undefined
  const budgetList = budgets ?? []

  const monthTransactions = getByMonth(currentMonth)
  const monthExpenses = monthTransactions.filter(t => t.type === 'expense')

  const getBudgetStatus = useCallback((category) => {
    const budget = budgetList.find(b => b.category === category)
    const spent = monthExpenses
      .filter(t => t.category === category)
      .reduce((sum, t) => sum + t.amount, 0)

    if (!budget) return { limit: 0, spent, percent: 0, isOverspent: false, hasBudget: false }

    const percent = budget.limit > 0 ? (spent / budget.limit) * 100 : 0
    return {
      limit: budget.limit,
      spent,
      percent: Math.min(percent, 100),
      rawPercent: percent,
      isOverspent: spent > budget.limit,
      hasBudget: true,
    }
  }, [budgetList, monthExpenses])

  const overspentCategories = budgetList
    .map(b => ({ ...b, ...getBudgetStatus(b.category) }))
    .filter(b => b.isOverspent)

  const addBudget = useCallback(async (data) => {
    // Upsert: delete existing for same category+month, then add
    const existing = budgetList.find(b => b.category === data.category)
    if (existing) {
      await db.budgets.update(existing.id, {
        limit: parseFloat(data.limit),
      })
      return existing.id
    }
    const id = await db.budgets.add({
      category: data.category,
      limit: parseFloat(data.limit),
      month: currentMonth,
      createdAt: Date.now(),
    })
    return id
  }, [budgetList, currentMonth])

  const editBudget = useCallback(async (id, data) => {
    await db.budgets.update(id, {
      limit: parseFloat(data.limit),
    })
  }, [])

  const deleteBudget = useCallback(async (id) => {
    await db.budgets.delete(id)
  }, [])

  return {
    budgets: budgetList,
    isLoading,
    getBudgetStatus,
    overspentCategories,
    addBudget,
    editBudget,
    deleteBudget,
    monthTransactions,
    monthExpenses,
  }
}
