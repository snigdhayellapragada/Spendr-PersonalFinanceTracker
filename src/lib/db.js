import Dexie from 'dexie'
import { SEED_SETTINGS } from '../utils/seedData'

export const db = new Dexie('SpendrDB')

db.version(1).stores({
  transactions: '++id, type, category, date, createdAt',
  budgets: '++id, category, month',
  settings: 'key',
})

db.version(2).stores({
  transactions: '++id, type, category, date, createdAt',
  budgets: '++id, category, month',
  settings: 'key',
  notifications: '++id, type, read, createdAt',
})

db.version(3).stores({
  transactions: '++id, type, category, date, createdAt',
  budgets: '++id, category, month',
  settings: 'key',
  notifications: '++id, type, read, createdAt',
  goals: '++id, createdAt',
})

export async function seedDefaultData() {
  try {
    const settingsCount = await db.settings.count()
    if (settingsCount === 0) {
      await db.settings.bulkPut(SEED_SETTINGS)
    }
  } catch (err) {
    console.error('Seed error:', err)
  }
}

export async function getSetting(key, fallback = null) {
  const row = await db.settings.get(key)
  return row ? row.value : fallback
}

export async function setSetting(key, value) {
  await db.settings.put({ key, value })
}
