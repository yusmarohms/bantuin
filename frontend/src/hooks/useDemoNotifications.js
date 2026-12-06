import { useState } from 'react'
import usePersistentDemoState from './usePersistentDemoState'

function useDemoNotifications() {
  const [notifications, setNotifications] = usePersistentDemoState(
    'bantuin.demo.notifications.v1',
    [],
  )
  const [notificationPreferences, setNotificationPreferences] = useState({
    jobUpdates: true,
    applicationUpdates: true,
  })

  function addNotification(
    title,
    description,
    category = 'applicationUpdates',
    recipientId = null,
  ) {
    if (!notificationPreferences[category]) return

    setNotifications((currentNotifications) => [
      {
        id: `${Date.now()}-${Math.random()}`,
        recipientId,
        title,
        description,
        time: 'Baru saja',
        to: '/pekerjaan-saya',
      },
      ...currentNotifications,
    ])
  }

  function markNotificationRead(notificationId) {
    setNotifications((items) => items.map((item) => item.id === notificationId ? { ...item, readAt: Date.now() } : item))
  }

  function deleteNotification(notificationId) {
    setNotifications((items) => items.filter((item) => item.id !== notificationId))
  }

  function deleteAllNotifications(recipientId) {
    setNotifications((items) => items.filter((item) => item.recipientId != null && item.recipientId !== recipientId))
  }

  function updateNotificationPreference(preference, enabled) {
    setNotificationPreferences((currentPreferences) => ({
      ...currentPreferences,
      [preference]: enabled,
    }))
  }

  return {
    notifications,
    notificationPreferences,
    addNotification,
    updateNotificationPreference,
    markNotificationRead,
    deleteNotification,
    deleteAllNotifications,
  }
}

export default useDemoNotifications
