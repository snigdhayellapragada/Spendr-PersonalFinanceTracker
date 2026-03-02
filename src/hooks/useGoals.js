import { useLiveQuery } from 'dexie-react-hooks'
import { useCallback } from 'react'
import { db } from '../lib/db'

export function useGoals() {
  const goals = useLiveQuery(() => db.goals.orderBy('createdAt').toArray(), []) ?? []

  const addGoal = useCallback(async (data) => {
    return db.goals.add({
      ...data,
      savedAmount: 0,
      createdAt: Date.now(),
    })
  }, [])

  const editGoal = useCallback(async (id, data) => {
    await db.goals.update(id, data)
  }, [])

  const deleteGoal = useCallback(async (id) => {
    await db.goals.delete(id)
  }, [])

  // Creates a real expense transaction (deducts from balance) and updates goal progress.
  // Returns true if the goal just became complete.
  const contribute = useCallback(async (id, amount) => {
    const goal = await db.goals.get(id)
    if (!goal) return false

    const today = new Date().toISOString().slice(0, 10)

    // Create a real savings transaction — shows in Home, deducts from balance
    await db.transactions.add({
      type: 'expense',
      category: 'Savings',
      description: `Savings: ${goal.name}`,
      amount: parseFloat(amount),
      date: today,
      createdAt: Date.now(),
    })

    const newSaved = goal.savedAmount + parseFloat(amount)
    await db.goals.update(id, { savedAmount: newSaved })
    return newSaved >= goal.targetAmount
  }, [])

  return { goals, addGoal, editGoal, deleteGoal, contribute }
}
