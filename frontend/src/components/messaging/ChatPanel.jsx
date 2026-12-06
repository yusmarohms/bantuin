import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'

function ChatPanel({
  selectedConversation,
  conversationCount,
  currentUserId,
  onSendMessage,
}) {
  const messagesEndRef = useRef(null)
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' })
  }, [selectedConversation?.id, selectedConversation?.messages?.length])

  function handleSubmit(event) {
    event.preventDefault()
    if (!selectedConversation) return

    const form = event.currentTarget
    const formData = new FormData(form)
    const text = String(formData.get('message') ?? '').trim()
    if (!text) return

    onSendMessage(selectedConversation.id, text, selectedConversation.job?.id)
    form.reset()
  }

  return (
    <section className="chat-panel" aria-label="Percakapan">
      {selectedConversation ? (
        <>
          <header className="chat-header">
            <Link
              className="chat-back-button"
              to="/pesan"
              aria-label="Kembali ke daftar pesan"
            >
              <i className="bi bi-arrow-left"></i>
            </Link>
            <span className="conversation-avatar">
              {selectedConversation.partner.initial}
            </span>
            <div>
              <strong>{selectedConversation.partner.name}</strong>
              <span>{selectedConversation.partner.major}</span>
              <small>{selectedConversation.job.title}</small>
              {selectedConversation.isDemo && (
                <small className="chat-demo-label">
                  DEMO · pesan lokal
                </small>
              )}
            </div>
          </header>

          <div className="chat-messages" aria-live="polite">
            <p className="chat-job-context">
              Percakapan ini terkait pekerjaan
              <strong>{selectedConversation.job.title}</strong>
            </p>
            {selectedConversation.messages.length ? (
              selectedConversation.messages.map((message) => {
                const isMine = message.senderId === currentUserId

                return (
                  <div
                    className={`chat-message-row${isMine ? ' mine' : ''}`}
                    key={message.id}
                  >
                    <div className="chat-message-bubble">
                      {message.jobTitle && message.jobTitle !== selectedConversation.job.title && <small className="chat-message-job-context">Pekerjaan: {message.jobTitle}</small>}
                      <p>{message.text}</p>
                      <time
                        dateTime={new Date(message.createdAt).toISOString()}
                      >
                        {new Date(message.createdAt).toLocaleTimeString(
                          'id-ID',
                          { hour: '2-digit', minute: '2-digit' },
                        )}
                      </time>
                    </div>
                  </div>
                )
              })
            ) : (
              <div className="chat-first-message">
                <i className="bi bi-chat-dots"></i>
                <strong>{selectedConversation.isDirect && selectedConversation.job.ownerId === currentUserId ? 'Belum ada pesan' : 'Percakapan dimulai'}</strong>
                <p>{selectedConversation.isDirect && selectedConversation.job.ownerId === currentUserId ? 'Pesan dari pengguna yang tertarik membantu pekerjaanmu akan muncul di sini.' : 'Kirim pesan untuk mulai mengatur detail pekerjaan.'}</p>
              </div>
            )}
            <div ref={messagesEndRef} aria-hidden="true" />
          </div>

          <form className="chat-compose" onSubmit={handleSubmit}>
            <label className="visually-hidden" htmlFor="chat-message">
              Tulis pesan
            </label>
            <input
              id="chat-message"
              name="message"
              placeholder="Tulis pesan..."
              autoComplete="off"
              maxLength={1000}
              required
            />
            <button type="submit" aria-label="Kirim pesan">
              <i className="bi bi-send-fill"></i>
            </button>
          </form>
        </>
      ) : (
        <div className="chat-select-state">
          <i className="bi bi-chat-dots"></i>
          <h3>
            {conversationCount
              ? 'Pilih percakapan'
              : 'Chat dibuka setelah pengajuan diterima'}
          </h3>
          <p>
            {conversationCount
              ? 'Pilih mahasiswa dari daftar untuk melihat pesan.'
              : 'Setelah pemilik menerima pengajuan, kamu dan mahasiswa yang membantu dapat berkoordinasi di sini.'}
          </p>
        </div>
      )}
    </section>
  )
}

export default ChatPanel
