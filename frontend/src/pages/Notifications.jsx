import { Link } from 'react-router-dom'
import '../styles/feed.css'

function Notifications({ notifications, currentUserId, onMarkRead, onDelete, onDeleteAll }) {
  const visibleNotifications = notifications.filter(
    (notification) =>
      notification.recipientId == null ||
      notification.recipientId === currentUserId,
  )
  return (
    <div className="feed">
      <header className="feed-header">
        <div>
          <h2>Notifikasi</h2>
          <p>Pembaruan aktivitas selama sesi demo ini.</p>
        </div>
      </header>

      {visibleNotifications.length > 0 && <div className="notification-toolbar"><span>{visibleNotifications.length} notifikasi</span><button type="button" onClick={() => { if (window.confirm('Hapus semua notifikasi pada akun ini?')) onDeleteAll?.(currentUserId) }}>Hapus semua</button></div>}
      <p className="demo-data-note">
        Notifikasi lokal — tidak dikirim dari server.
      </p>

      {visibleNotifications.length ? (
        <ul className="notification-list">
          {visibleNotifications.map((notification) => (
            <li key={notification.id}>
              <Link to={notification.to} onClick={() => onMarkRead?.(notification.id)} className={`notification-item${notification.readAt ? ' is-read' : ''}`}>
                <span className="notification-icon" aria-hidden="true">
                  <i className="bi bi-bell"></i>
                </span>
                <span className="notification-copy">
                  <strong>{notification.title}</strong>
                  <span>{notification.description}</span>
                  <small>{notification.time}</small>
                </span>
                <i className="bi bi-chevron-right" aria-hidden="true"></i>
              </Link>
              <button type="button" className="notification-delete" aria-label={`Hapus notifikasi ${notification.title}`} title="Hapus notifikasi" onClick={() => onDelete?.(notification.id)}><i className="bi bi-trash3" /></button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="empty-feed">
          <i className="bi bi-bell"></i>
          <h4>Belum ada notifikasi</h4>
          <p>Aktivitas demo akan muncul di sini.</p>
        </div>
      )}
    </div>
  )
}

export default Notifications
