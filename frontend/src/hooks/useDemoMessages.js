import { useCallback } from 'react'
import {
  DEMO_CHAT_APPLICATION,
  DEMO_CHAT_JOB,
  DEMO_CHAT_MESSAGES,
} from '../data/demoData'
import { isChatAvailable } from '../utils/chat'
import usePersistentDemoState from './usePersistentDemoState'

function getDemoReply(text) {
  const normalizedText = text.toLocaleLowerCase('id')

  if (
    normalizedText.includes('sudah sampai') ||
    normalizedText.includes('sudah beli') ||
    normalizedText.includes('selesai')
  ) {
    return 'Terima kasih sudah mengabari. Saya segera menemuimu di depan Fakultas Teknik.'
  }

  if (
    normalizedText.includes('sampai') ||
    normalizedText.includes('ketemu') ||
    normalizedText.includes('tiba')
  ) {
    return 'Oke, kabari saya kalau sudah sampai. Saya tunggu di depan Fakultas Teknik.'
  }

  if (
    normalizedText.includes('terima kasih') ||
    normalizedText.includes('makasih')
  ) {
    return 'Sama-sama, Hafiz! Kabari saya kalau ada perubahan ya.'
  }

  return 'Siap, terima kasih sudah mengabari. Kalau ada perubahan, kabari saya di sini ya.'
}

function useDemoMessages({ jobs, applications, currentUser }) {
  const [messages, setMessages, storageError] = usePersistentDemoState(
    'bantuin.demo.messages.v1',
    DEMO_CHAT_MESSAGES,
  )

  function sendMessage(conversationId, text, contextJobId = null) {
    const pairMatch = String(conversationId).startsWith('pair-')
    const pairIds = pairMatch ? String(conversationId).slice(5).split('--') : []
    const directJobId = String(conversationId).startsWith('job-') ? String(conversationId).slice(4) : null
    const targetJobId = contextJobId ?? directJobId

    let application = null
    let job = null
    if (pairMatch) {
      application = [...applications, DEMO_CHAT_APPLICATION].find((item) => {
        const relatedJob = item.id === DEMO_CHAT_APPLICATION.id
          ? DEMO_CHAT_JOB
          : jobs.find((jobItem) => String(jobItem.id) === String(item.jobId))
        return relatedJob && String(relatedJob.id) === String(targetJobId) &&
          pairIds.includes(String(item.applicantId)) && pairIds.includes(String(relatedJob.ownerId))
      }) || null
      job = String(targetJobId) === String(DEMO_CHAT_JOB.id)
        ? DEMO_CHAT_JOB
        : jobs.find((item) => String(item.id) === String(targetJobId))
    } else if (directJobId) {
      job = jobs.find((item) => String(item.id) === String(directJobId))
    } else {
      application = applications.find((item) => item.id === conversationId) ||
        (conversationId === DEMO_CHAT_APPLICATION.id ? DEMO_CHAT_APPLICATION : null)
      job = application?.id === DEMO_CHAT_APPLICATION.id
        ? DEMO_CHAT_JOB
        : jobs.find((item) => String(item.id) === String(application?.jobId))
    }

    const isDemoConversation = application?.id === DEMO_CHAT_APPLICATION.id
    if (!job || !text.trim()) return
    if (application && !isChatAvailable(application, job, currentUser.id)) return
    if (!application && !directJobId && !pairMatch) return

    const sentAt = Date.now()
    setMessages((currentMessages) => [
      ...currentMessages,
      {
        id: `${sentAt}-${Math.random()}`,
        applicationId: application?.id ?? null,
        conversationId,
        jobId: job.id,
        jobTitle: job.title,
        senderId: currentUser.id,
        text: text.trim(),
        createdAt: sentAt,
        readBy: [currentUser.id],
      },
    ])

    if (isDemoConversation) {
      window.setTimeout(() => {
        const repliedAt = Date.now()
        setMessages((currentMessages) => [
          ...currentMessages,
          {
            id: `${repliedAt}-${Math.random()}`,
            applicationId: application.id,
            conversationId,
            jobId: job.id,
            jobTitle: job.title,
            senderId: DEMO_CHAT_JOB.ownerId,
            text: getDemoReply(text.trim()),
            createdAt: repliedAt,
            readBy: [DEMO_CHAT_JOB.ownerId],
          },
        ])
      }, 800)
    }
  }

  const markConversationRead = useCallback((conversationId) => {
    const pairIds = String(conversationId).startsWith('pair-') ? String(conversationId).slice(5).split('--') : []
    const pairApplicationIds = pairIds.length ? [...applications, DEMO_CHAT_APPLICATION].filter((item) => {
      const relatedJob = item.id === DEMO_CHAT_APPLICATION.id ? DEMO_CHAT_JOB : jobs.find((job) => job.id === item.jobId)
      return relatedJob && pairIds.includes(String(item.applicantId)) && pairIds.includes(String(relatedJob.ownerId))
    }).map((item) => item.id) : []
    setMessages((items) => items.map((message) => {
      const messageConversation = message.conversationId || message.applicationId
      const legacyJob = String(message.conversationId || '').startsWith('job-')
        ? jobs.find((job) => String(job.id) === String(message.conversationId).slice(4))
        : null
      const legacyBelongsToPair = pairIds.length && legacyJob &&
        pairIds.includes(String(legacyJob.ownerId)) &&
        (pairIds.includes(String(message.senderId)) || pairIds.includes(String(currentUser.id)))
      const belongsToPair = pairIds.length && (
        message.conversationId === conversationId ||
        pairApplicationIds.includes(message.applicationId) ||
        legacyBelongsToPair
      )
      if (String(messageConversation) !== String(conversationId) && !belongsToPair) return message
      const readBy = Array.isArray(message.readBy) ? message.readBy : []
      return readBy.includes(currentUser.id) ? message : { ...message, readBy: [...readBy, currentUser.id] }
    }))
  }, [setMessages, currentUser.id, applications, jobs])

  return { messages, sendMessage, markConversationRead, storageError }
}

export default useDemoMessages
