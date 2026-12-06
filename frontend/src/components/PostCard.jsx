import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import ApplicationManagement from './post-card/ApplicationManagement'
import OwnerManagement from './post-card/OwnerManagement'
import { JOB_STATUS_LABELS } from './post-card/statusLabels'
import '../styles/post-card.css'

function PostCard({
  post,
  currentUserId,
  isOwner = false,
  isPublicPreview = false,
  showManagement = false,
  application,
  ownerApplications = [],
  onCancelApplication,
  onAcceptApplication,
  onSimulateJobPayment,
  onSimulateJobPayout,
  onRateApplication,
  onRejectApplication,
  onMarkComplete,
  onConfirmCompletion,
  onEditJob,
  onCancelJob,
  onDeleteJob,
}) {
  const status = post.status ?? 'open'
  const navigate = useNavigate()
  const [isPostMenuOpen, setIsPostMenuOpen] = useState(false)
  const [isReportOpen, setIsReportOpen] = useState(false)
  const [reportSubmitted, setReportSubmitted] = useState(false)

  function openJobDetail() {
    try {
      window.sessionStorage.setItem(
        'bantuin-list-return',
        JSON.stringify({
          path: window.location.pathname,
          scrollY: window.scrollY,
        }),
      )
    } catch (error) {
      console.error('Tidak dapat menyimpan posisi daftar pekerjaan.', error)
    }
    navigate(`/pekerjaan/${post.id}`)
  }

  function handleCardClick(event) {
    if (
      event.target.closest(
        'a, button, input, select, textarea, [role="button"], [data-card-interactive="true"]',
      )
    ) {
      return
    }
    openJobDetail()
  }

  function handleCardKeyDown(event) {
    if (event.target !== event.currentTarget) return
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      openJobDetail()
    }
  }

  return (
    <article
      className="post-card post-card-clickable"
      onClick={handleCardClick}
      onKeyDown={handleCardKeyDown}
      role="link"
      tabIndex={0}
      aria-label={`Lihat detail pekerjaan: ${post.title}`}
    >
      <div className="post-header">
        <Link className="post-avatar post-creator-link" to={`/pengguna/${post.ownerId}`} onClick={(event) => event.stopPropagation()} aria-label={`Lihat profil ${post.name}`}>{post.initial}</Link>

        <div className="post-user">
          <div className="post-name">
            <Link className="post-creator-name" to={`/pengguna/${post.ownerId}`} onClick={(event) => event.stopPropagation()}>{post.name}</Link>
            {post.rating != null && <span className="post-trust-indicator" title="Reputasi berdasarkan ulasan dan riwayat pekerjaan"><i className="bi bi-star-fill"/> {Number(post.rating).toFixed(1)}</span>}
            <span className="post-time">· {post.time}</span>
          </div>

          <span>{post.major}</span>

          <div className="account-rating">
            {post.rating != null ? (
              <>
                <i className="bi bi-star-fill rating-star"></i>
                <strong>{post.rating.toFixed(1)}</strong>
                <span>({post.reviewCount} ulasan)</span>
                <span className="rating-divider">·</span>
                <span>{post.completedJobs} pekerjaan selesai</span>
              </>
            ) : (
              <span className="no-rating">Belum ada rating</span>
            )}
          </div>
        </div>

        <div className="post-menu-wrap" onClick={(event) => event.stopPropagation()}>
          <button className="post-more" aria-label="Menu postingan" aria-expanded={isPostMenuOpen} type="button" onClick={() => setIsPostMenuOpen((open) => !open)}>
            <i className="bi bi-three-dots"></i>
          </button>
          {isPostMenuOpen && (
            <div className="post-menu-popover">
              {!isOwner && !isPublicPreview && (
                <button type="button" onClick={() => { setIsReportOpen(true); setIsPostMenuOpen(false) }}>
                  <i className="bi bi-flag" aria-hidden="true"></i> Laporkan
                </button>
              )}
              <button type="button" onClick={() => {
                try { navigator.clipboard?.writeText(`${window.location.origin}/pekerjaan/${post.id}`) } catch (error) { console.error(error) }
                setIsPostMenuOpen(false)
              }}>
                <i className="bi bi-link-45deg" aria-hidden="true"></i> Salin tautan
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="post-content">
        <div className="post-badges">
          <span className="post-category">
            <i className="bi bi-tag" aria-hidden="true"></i>
            {post.category}
          </span>
          <span className={`post-urgency post-urgency-${post.urgency || 'normal'}`}>
            {post.urgency === 'very_urgent'
              ? 'Sangat mendesak'
              : post.urgency === 'urgent'
                ? 'Mendesak'
                : 'Normal'}
          </span>
        </div>

        <h3>{post.title}</h3>
        <p className="post-description">{post.description}</p>
        <Link
          className="post-detail-link"
          to={`/pekerjaan/${post.id}`}
          onClick={(event) => event.stopPropagation()}
        >
          Selengkapnya <i className="bi bi-arrow-right" aria-hidden="true"></i>
        </Link>

        <div className="post-information">
          <div className="information-item">
            <i className="bi bi-geo-alt"></i>
            <span>{post.location}</span>
          </div>
          <div className="information-item">
            <i className="bi bi-calendar3"></i>
            <span>{post.schedule}</span>
          </div>
        </div>

        <div className="post-bottom">
          <div className="post-reward">
            <span>{post.priority ? 'Upah dasar' : 'Upah ditawarkan'}</span>
            <strong>Rp{post.price.toLocaleString('id-ID')}</strong>
          </div>


        </div>

        <div className="post-social">
          <span>
            <i className="bi bi-people"></i>
            {post.applicants} pengajuan
          </span>
          <div
            className={`job-status ${
              post.deletedAt ? 'job-status-deleted' : `job-status-${status}`
            }`}
          >
            <i className="bi bi-circle-fill"></i>
            {post.deletedAt
              ? 'Dihapus'
              : JOB_STATUS_LABELS[status] ?? 'Status tidak diketahui'}
          </div>
        </div>

        {application && (
          <ApplicationManagement
            application={application}
            jobStatus={status}
            payment={post.payment}
            onCancelApplication={onCancelApplication}
            onMarkComplete={onMarkComplete}
            onRateApplication={onRateApplication}
          />
        )}

        {isOwner && showManagement && (
          <OwnerManagement
            post={post}
            status={status}
            applications={ownerApplications}
            onEditJob={onEditJob}
            onCancelJob={onCancelJob}
            onDeleteJob={onDeleteJob}
            onAcceptApplication={onAcceptApplication}
            onSimulateJobPayment={onSimulateJobPayment}
            onSimulateJobPayout={onSimulateJobPayout}
            onRateApplication={onRateApplication}
            onRejectApplication={onRejectApplication}
            onMarkComplete={onMarkComplete}
            onConfirmCompletion={onConfirmCompletion}
          />
        )}
      </div>
      {isReportOpen && (
        <div className="report-modal-backdrop" onClick={(event) => { event.stopPropagation(); if (event.target === event.currentTarget) setIsReportOpen(false) }}>
          <section className="report-modal" role="dialog" aria-modal="true" aria-labelledby={`report-title-${post.id}`} onClick={(event) => event.stopPropagation()}>
            <div className="report-modal-heading">
              <h3 id={`report-title-${post.id}`}>Laporkan pekerjaan</h3>
              <button type="button" aria-label="Tutup" onClick={() => setIsReportOpen(false)}>×</button>
            </div>
            {reportSubmitted ? (
              <div className="report-success">
                <i className="bi bi-check-circle-fill" aria-hidden="true"></i>
                <strong>Laporan tersimpan</strong>
                <p>Laporan demo telah dicatat di browser ini.</p>
                <button type="button" onClick={() => { setIsReportOpen(false); setReportSubmitted(false) }}>Selesai</button>
              </div>
            ) : (
              <form onSubmit={(event) => {
                event.preventDefault()
                const formData = new FormData(event.currentTarget)
                const report = {
                  id: `${Date.now()}-${Math.random()}`,
                  jobId: post.id,
                  jobTitle: post.title,
                  reporterId: currentUserId ?? null,
                  ownerId: post.ownerId,
                  reason: formData.get('reason'),
                  description: String(formData.get('description') || '').trim(),
                  createdAt: Date.now(),
                  status: 'pending',
                }
                try {
                  const existing = JSON.parse(window.localStorage.getItem('bantuin.demo.reports.v1') || '[]')
                  window.localStorage.setItem('bantuin.demo.reports.v1', JSON.stringify([report, ...existing]))
                  setReportSubmitted(true)
                } catch (error) {
                  console.error('Gagal menyimpan laporan demo.', error)
                  window.alert('Laporan tidak dapat disimpan di browser ini.')
                }
              }}>
                <p className="report-target">Postingan: <strong>{post.title}</strong></p>
                <label>Alasan laporan</label>
                <select name="reason" required defaultValue="">
                  <option value="" disabled>Pilih alasan</option>
                  <option value="spam">Spam atau iklan</option>
                  <option value="fraud">Penipuan atau informasi palsu</option>
                  <option value="inappropriate">Konten tidak pantas</option>
                  <option value="harassment">Pelecehan atau diskriminasi</option>
                  <option value="other">Lainnya</option>
                </select>
                <label>Keterangan tambahan (opsional)</label>
                <textarea name="description" rows="3" maxLength="500" placeholder="Jelaskan masalah yang kamu temukan..." />
                <div className="report-modal-actions">
                  <button type="button" className="report-cancel" onClick={() => setIsReportOpen(false)}>Batal</button>
                  <button type="submit" className="report-submit">Kirim laporan</button>
                </div>
              </form>
            )}
          </section>
        </div>
      )}
    </article>
  )
}

export default PostCard
