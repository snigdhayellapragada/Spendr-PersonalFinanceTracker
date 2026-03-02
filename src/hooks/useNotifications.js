import { useLiveQuery } from 'dexie-react-hooks'
import { useCallback } from 'react'
import { db } from '../lib/db'

const isSupported = typeof window !== 'undefined' && 'Notification' in window

export function useNotifications() {
  const notifications = useLiveQuery(
    () => db.notifications.orderBy('createdAt').reverse().toArray(),
    []
  ) ?? []

  const unreadCount = notifications.filter(n => !n.read).length
  const isGranted = isSupported && Notification.permission === 'granted'

  const requestPermission = useCallback(async () => {
    if (!isSupported) return false
    try {
      const result = await Notification.requestPermission()
      return result === 'granted'
    } catch {
      return false
    }
  }, [])

  const notify = useCallback(async (title, body, { type = 'general', tag = '' } = {}) => {
    // Always store in-app notification center
    await db.notifications.add({
      title,
      body,
      type,
      tag,
      read: false,
      createdAt: Date.now(),
    })

    // Show OS notification if permission is granted
    if (isSupported && Notification.permission === 'granted') {
      try {
        const swReg = await navigator.serviceWorker?.ready
        if (swReg?.showNotification) {
          await swReg.showNotification(title, {
            body,
            icon: '/icons/icon-192x192.svg',
            badge: '/icons/icon-192x192.svg',
            tag: tag || undefined,
            vibrate: [100, 50, 100],
          })
        } else {
          new Notification(title, {
            body,
            icon: '/icons/icon-192x192.svg',
          })
        }
      } catch {
        // OS notification failed silently — in-app entry already stored
      }
    }
  }, [])

  const markAllRead = useCallback(async () => {
    const unread = notifications.filter(n => !n.read)
    if (unread.length === 0) return
    await Promise.all(unread.map(n => db.notifications.update(n.id, { read: true })))
  }, [notifications])

  const clearAll = useCallback(async () => {
    await db.notifications.clear()
  }, [])

  return {
    notifications,
    unreadCount,
    isGranted,
    isSupported,
    requestPermission,
    notify,
    markAllRead,
    clearAll,
  }
}
