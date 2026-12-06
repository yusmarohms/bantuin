import { Link, useNavigate, useParams } from 'react-router-dom'
import { JOB_STATUS_LABELS } from '../components/post-card/statusLabels'
import '../styles/job-detail.css'

function JobDetail({ jobs, applications = [], currentUserId, onApply, isPublicPreview = false }) {
  const { jobId } = useParams()
  const navigate = useNavigate()
  const backToExplore = () => {
    if (window.history.length > 1) {
      navigate(-1)
    } else {
      navigate('/jelajahi')
    }
  }
  const job = jobs.find((item) => String(item.id) === jobId && !item.deletedAt)

  if (!job) {
    return (
      <main className="job-detail-page">
        <button className="job-detail-back" type="button" onClick={backToExplore}>← Kembali ke Jelajahi</button>
        <section className="job-detail-empty">
          <i className="bi bi-search" aria-hidden="true"></i>
          <h2>Pekerjaan tidak ditemukan</h2>
          <p>Pekerjaan mungkin sudah dihapus atau tidak tersedia.</p>
          <Link to="/jelajahi">Jelajahi pekerjaan lain</Link>
        </section>
      </main>
    )
  }

  const isOwner = !isPublicPreview && job.ownerId === currentUserId
  const creatorProfilePath = `/pengguna/${job.ownerId}`
  const isApplied = applications.some((item) => item.jobId === job.id && item.applicantId === currentUserId)
  const status = job.status || 'open'
  const urgencyLabel = job.urgency === 'very_urgent' ? 'Sangat mendesak' : job.urgency === 'urgent' ? 'Mendesak' : 'Normal'
  const canApply = !isPublicPreview && !isOwner && status === 'open' && !isApplied

  const progressSteps = [
    { id: 'open', label: 'Dipublikasikan' },
    { id: 'payment_pending', label: 'Pelaksana dipilih' },
    { id: 'in_progress', label: 'Sedang dikerjakan' },
    { id: 'awaiting_confirmation', label: 'Menunggu konfirmasi' },
    { id: 'completed', label: 'Selesai' },
  ]
  const progressIndex = progressSteps.findIndex((step) => step.id === status)

  return (
    <main className="job-detail-page">
      <button className="job-detail-back" type="button" onClick={backToExplore}>← Kembali ke Jelajahi</button>
      <article className="job-detail-card">
        <div className="job-detail-user">
          <Link className="job-detail-avatar job-creator-link" to={creatorProfilePath} aria-label={`Lihat profil ${job.name || 'pengguna'}`}>{job.initial || '?'}</Link>
          <div>
            <Link className="job-detail-creator-name" to={creatorProfilePath}>{job.name || 'Pengguna BANTUIN'}</Link>
            <span>{job.major || 'Mahasiswa UNESA'}</span>
            {job.rating != null && <small>★ {Number(job.rating).toFixed(1)} · {job.reviewCount || 0} ulasan</small>}
          </div>
        </div>
        <div className="job-detail-tags">
          <span>{job.category}</span>
          <span className={'urgency-label urgency-' + (job.urgency || 'normal')}>{urgencyLabel}</span>
          <span className={'job-detail-status status-' + status}>{JOB_STATUS_LABELS[status] || status}</span>
        </div>
        {['payment_pending', 'in_progress', 'awaiting_confirmation', 'completed'].includes(status) && <section className="job-progress-timeline" aria-label="Progress pekerjaan"><h2>Progress pekerjaan</h2><ol>{progressSteps.map((step, index) => <li key={step.id} className={index <= progressIndex ? 'is-done' : ''}><span>{index < progressIndex ? '✓' : index + 1}</span><strong>{step.label}</strong></li>)}</ol></section>}
        <h1>{job.title}</h1>
        <p className="job-detail-description">{job.description}</p>
        <div className="job-detail-facts">
          <div><i className="bi bi-geo-alt" aria-hidden="true" /><span><small>Lokasi</small><strong>{job.location || 'Belum ditentukan'}</strong></span></div>
          <div><i className="bi bi-calendar3" aria-hidden="true" /><span><small>Jadwal</small><strong>{job.schedule || 'Belum ditentukan'}</strong></span></div>
          <div><i className="bi bi-cash" aria-hidden="true" /><span><small>Upah</small><strong>Rp{Number(job.price || 0).toLocaleString('id-ID')}</strong></span></div>
          <div><i className="bi bi-people" aria-hidden="true" /><span><small>Pengajuan</small><strong>{job.applicants || 0} orang</strong></span></div>
        </div>
        {job.priority && <aside className="job-detail-priority"><strong><i className="bi bi-lightning-charge-fill" /> Paket prioritas {job.priority.durationHours} jam</strong><span>Bonus Rp{Number(job.priority.bonus || 0).toLocaleString('id-ID')} jika selesai sesuai ketentuan. Timer prioritas dimulai setelah pembayaran dikonfirmasi.</span></aside>}
        <div className="job-detail-actions">
          {isPublicPreview ? <Link className="job-detail-primary" to="/register">Daftar untuk membantu</Link> : isOwner ? (
            <>
              <button className="job-detail-primary" type="button" onClick={() => navigate('/pekerjaan-saya')}>Edit di Pekerjaan Saya</button>
              <Link className="job-detail-secondary" to={`/pesan/job-${job.id}`}>Chat</Link>
            </>
          ) : (
            <>
              <button className="job-detail-primary" type="button" disabled={!canApply} onClick={() => onApply?.(job.id)}>
                {isApplied ? 'Sedang diajukan' : status !== 'open' ? (JOB_STATUS_LABELS[status] || 'Tidak tersedia') : 'Saya Bisa Bantu'}
              </button>
              <Link className="job-detail-secondary" to={`/pesan/job-${job.id}`}>Chat Pembuat</Link>
            </>
          )}
        </div>
      </article>
    </main>
  )
}

export default JobDetail
