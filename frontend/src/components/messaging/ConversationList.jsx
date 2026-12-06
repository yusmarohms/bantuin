import { Link } from 'react-router-dom'

function ConversationList({ conversations, applicationId, currentUserId }) {
  return (
    <aside className="conversation-sidebar">
      <div className="conversation-sidebar-heading">
        <h3>Percakapan</h3>
        <span>{conversations.length}</span>
      </div>

      {conversations.length ? (
        <nav className="conversation-list" aria-label="Daftar percakapan">
          {conversations.map((conversation) => {
            const latestMessage = conversation.messages[conversation.messages.length - 1]
            const unreadCount = conversation.messages.filter((message) => message.senderId !== currentUserId && !(message.readBy || []).includes(currentUserId)).length

            return (
              <Link
                className={`conversation-item${conversation.id === applicationId ? ' active' : ''}`}
                key={conversation.id}
                to={`/pesan/${conversation.id}`}
              >
                <span className="conversation-avatar">
                  {conversation.partner.initial}
                </span>
                <span className="conversation-copy">
                  <strong>{conversation.partner.name}</strong>
                  {conversation.isDemo && (
                    <span className="conversation-demo-badge">
                      Percakapan demo
                    </span>
                  )}
                  <small>{conversation.job.title}</small>
                  <span>{latestMessage?.text ?? 'Percakapan baru'}</span>
                  {unreadCount > 0 && <span className="conversation-unread-badge">{unreadCount} belum dibaca</span>}
                </span>
              </Link>
            )
          })}
        </nav>
      ) : (
        <div className="conversation-empty">
          <i className="bi bi-chat-square-text"></i>
          <strong>Belum ada percakapan</strong>
          <p>Chat tersedia setelah pemilik menerima pengajuan bantuan.</p>
        </div>
      )}
    </aside>
  )
}

export default ConversationList
