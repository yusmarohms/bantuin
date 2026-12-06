import { useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { DEMO_USERS, DEMO_CHAT_APPLICATION, DEMO_CHAT_JOB } from '../data/demoData'
import ChatPanel from '../components/messaging/ChatPanel'
import ConversationList from '../components/messaging/ConversationList'
import { isChatAvailable } from '../utils/chat'
import '../styles/messages.css'

function getPairId(userA, userB) {
  return `pair-${[String(userA), String(userB)].sort().join('--')}`
}

function Messages({ jobs, applications, currentUserId, messages, onSendMessage, onMarkConversationRead }) {
  const { applicationId } = useParams()

  // A conversation belongs to a pair of users, not to an individual job/application.
  // Job context is retained on each message so multiple jobs remain distinguishable.
  const grouped = new Map()
  const ensureConversation = (partner, isDemo = false) => {
    if (!partner?.id || String(partner.id) === String(currentUserId)) return null
    const id = getPairId(currentUserId, partner.id)
    const existing = grouped.get(id) || {
      id,
      partner,
      jobs: [],
      applicationIds: [],
      directConversationIds: [],
      isDemo: false,
      messages: [],
    }
    if (!existing.partner?.name || existing.partner.name === 'Pengguna BANTUIN') existing.partner = partner
    existing.isDemo = existing.isDemo || isDemo
    grouped.set(id, existing)
    return existing
  }

  const allApplications = [...applications, DEMO_CHAT_APPLICATION]
  allApplications.forEach((application) => {
    const job = application.id === DEMO_CHAT_APPLICATION.id
      ? DEMO_CHAT_JOB
      : jobs.find((item) => String(item.id) === String(application.jobId))
    if (!job || !isChatAvailable(application, job, currentUserId)) return
    const partner = job.ownerId === currentUserId
      ? { id: application.applicantId, name: application.applicantName, initial: application.applicantInitial, major: application.applicantMajor }
      : { id: job.ownerId, name: job.name, initial: job.initial, major: job.major }
    const conversation = ensureConversation(partner, application.id === DEMO_CHAT_APPLICATION.id)
    if (!conversation) return
    if (!conversation.jobs.some((item) => String(item.id) === String(job.id))) conversation.jobs.push(job)
    if (!conversation.applicationIds.includes(application.id)) conversation.applicationIds.push(application.id)
  })

  // Merge legacy job-based chats into the same user-pair conversation.
  const directIds = [...new Set(messages.map((message) => message.conversationId).filter((id) => String(id || '').startsWith('job-')))]
  directIds.forEach((id) => {
    const job = jobs.find((item) => String(item.id) === String(id).slice(4))
    if (!job) return
    const directMessages = messages.filter((message) => message.conversationId === id).sort((a, b) => a.createdAt - b.createdAt)
    const otherSender = directMessages.find((message) => String(message.senderId) !== String(currentUserId))?.senderId
    const relatedApplication = allApplications.find((application) => String(application.jobId) === String(job.id))
    const partner = String(job.ownerId) === String(currentUserId)
      ? (DEMO_USERS.find((user) => String(user.id) === String(otherSender || relatedApplication?.applicantId)) || {
          id: otherSender || relatedApplication?.applicantId || `owner-${job.id}`,
          name: relatedApplication?.applicantName || 'Pengguna BANTUIN',
          initial: relatedApplication?.applicantInitial || '?',
          major: relatedApplication?.applicantMajor || 'Mahasiswa UNESA',
        })
      : { id: job.ownerId, name: job.name, initial: job.initial, major: job.major }
    const conversation = ensureConversation(partner)
    if (!conversation) return
    if (!conversation.jobs.some((item) => String(item.id) === String(job.id))) conversation.jobs.push(job)
    if (!conversation.directConversationIds.includes(id)) conversation.directConversationIds.push(id)
  })

  const conversations = [...grouped.values()].map((conversation) => {
    const relatedMessages = messages.filter((message) =>
      conversation.applicationIds.includes(message.applicationId) ||
      conversation.directConversationIds.includes(message.conversationId) ||
      message.conversationId === conversation.id
    ).sort((a, b) => a.createdAt - b.createdAt)
    const latest = relatedMessages[relatedMessages.length - 1]
    const activeJob = conversation.jobs.find((job) => String(job.id) === String(latest?.jobId)) || conversation.jobs[conversation.jobs.length - 1]
    return { ...conversation, job: activeJob, messages: relatedMessages }
  }).filter((conversation) => conversation.job)

  const selectedConversation = conversations.find((conversation) => conversation.id === applicationId) ||
    (String(applicationId || '').startsWith('job-')
      ? conversations.find((conversation) => conversation.directConversationIds.includes(applicationId))
      : null)

  useEffect(() => {
    if (selectedConversation?.id) onMarkConversationRead?.(selectedConversation.id)
    else if (applicationId) onMarkConversationRead?.(applicationId)
  }, [applicationId, selectedConversation?.id, onMarkConversationRead])

  return (
    <div className={`messages-page${selectedConversation ? ' has-selected-conversation' : ''}`}>
      <header className="messages-page-header">
        <div>
          <h2>Pesan</h2>
          <p>Koordinasikan pekerjaan dengan mahasiswa yang terlibat.</p>
        </div>
      </header>
      <div className="messages-workspace">
        <ConversationList
          conversations={conversations}
          applicationId={selectedConversation?.id ?? applicationId}
          currentUserId={currentUserId}
        />
        <ChatPanel
          selectedConversation={selectedConversation}
          conversationCount={conversations.length}
          currentUserId={currentUserId}
          onSendMessage={onSendMessage}
        />
      </div>
      <p className="messages-demo-note">
        Percakapan bertanda Demo membalas otomatis untuk contoh. Pesan tersimpan di browser ini dan dapat dilihat saat berpindah akun demo. Chat belum realtime dan belum terhubung ke server.
      </p>
    </div>
  )
}

export default Messages
