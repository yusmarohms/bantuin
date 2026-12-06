import { Link, useParams } from 'react-router-dom'
import { JOB_STATUS_LABELS } from '../components/post-card/statusLabels'
import '../styles/public-user-profile.css'

function PublicUserProfile({ jobs, applications = [], currentUser }) {
  const { userId } = useParams()
  const userJobs = jobs.filter((job) => job.ownerId === userId && !job.deletedAt)
  const firstJob = userJobs[0]
  const isCurrentUser = currentUser?.id === userId
  const user = isCurrentUser
    ? { id: currentUser.id, name: currentUser.fullName || currentUser.name, initial: currentUser.initial, major: currentUser.major, faculty: currentUser.faculty, verified: true }
    : firstJob
      ? { id: firstJob.ownerId, name: firstJob.name, initial: firstJob.initial, major: firstJob.major, verified: firstJob.verified, rating: firstJob.rating, reviewCount: firstJob.reviewCount, completedJobs: firstJob.completedJobs }
      : null

  if (!user) return <main className="public-user-page"><Link to="/jelajahi" className="public-user-back">← Kembali</Link><section className="public-user-empty"><i className="bi bi-person-x"/><h1>Pengguna tidak ditemukan</h1><p>Profil ini tidak tersedia atau belum memiliki pekerjaan publik.</p></section></main>

  // Ulasan publik hanya berasal dari transaksi yang benar-benar berstatus selesai.
  // ownerRating = pemilik menilai pelaksana; workerRating = pelaksana menilai pemilik.
  const publicReviews = applications.flatMap((application) => {
    if (application.status !== 'completed') return []
    const job = jobs.find((item) => item.id === application.jobId)
    if (!job) return []

    const reviews = []
    if (application.applicantId === userId && application.ownerRating != null) {
      reviews.push({
        id: `${application.id}-owner-review`,
        rating: Number(application.ownerRating),
        review: application.ownerReview || '',
        reviewedAt: application.ownerReviewedAt,
        reviewerId: job.ownerId,
        reviewerName: job.name || 'Pemilik pekerjaan',
        reviewerInitial: job.initial || job.name?.[0] || 'P',
        jobId: job.id,
        jobTitle: job.title,
      })
    }
    if (job.ownerId === userId && application.workerRating != null) {
      reviews.push({
        id: `${application.id}-worker-review`,
        rating: Number(application.workerRating),
        review: application.workerReview || '',
        reviewedAt: application.workerReviewedAt,
        reviewerId: application.applicantId,
        reviewerName: application.applicantName || 'Pelaksana',
        reviewerInitial: application.applicantInitial || application.applicantName?.[0] || 'P',
        jobId: job.id,
        jobTitle: job.title,
      })
    }
    return reviews
  }).sort((a, b) => (b.reviewedAt || 0) - (a.reviewedAt || 0))

  const userRatings = publicReviews
  const rating = userRatings.length
    ? userRatings.reduce((sum, item) => sum + item.rating, 0) / userRatings.length
    : user.rating ?? null
  const reviews = userRatings.length || user.reviewCount || 0

  const completed = applications.filter((application) => application.status === 'completed' && (application.applicantId === userId || jobs.some((job) => job.id === application.jobId && job.ownerId === userId))).length
  const completedJobs = Math.max(completed, user.completedJobs || 0)
  const trustScore = Math.min(100, Math.round(50 + (rating != null ? Number(rating) * 6 : 0) + Math.min(20, completedJobs * 2)))

  function reportReview(item) {
    const description = window.prompt('Jelaskan alasan kamu melaporkan ulasan ini:')
    if (!description?.trim()) return
    try {
      const existing = JSON.parse(window.localStorage.getItem('bantuin.demo.reports.v1') || '[]')
      const report = {
        id: `review-${Date.now()}-${Math.random()}`,
        target: `Ulasan: ${item.jobTitle || 'Pekerjaan selesai'}`,
        jobId: item.jobId,
        jobTitle: item.jobTitle,
        reviewId: item.id,
        reporterId: currentUser?.id || 'guest',
        reporter: currentUser?.fullName || currentUser?.name || 'Pengunjung',
        ownerId: userId,
        reason: 'Ulasan tidak pantas atau menyesatkan',
        description: description.trim(),
        createdAt: Date.now(),
        status: 'pending',
      }
      window.localStorage.setItem('bantuin.demo.reports.v1', JSON.stringify([report, ...existing]))
      window.alert('Laporan ulasan berhasil dicatat dalam demo.')
    } catch (error) {
      console.error('Gagal menyimpan laporan ulasan demo.', error)
      window.alert('Laporan tidak dapat disimpan di browser ini.')
    }
  }

  return (
    <main className="public-user-page">
      <Link to="/jelajahi" className="public-user-back">← Kembali ke Jelajahi</Link>
      <section className="public-user-card">
        <div className="public-user-heading">
          <div className="public-user-avatar">{user.initial || user.name?.[0] || '?'}</div>
          <div className="public-user-identity"><h1>{user.name}</h1><p>{user.major || 'Mahasiswa UNESA'}{user.faculty ? ` · ${user.faculty}` : ''}</p><span className="public-user-verified"><i className="bi bi-shield-check"/> Skor reputasi demo: {trustScore}/100</span></div>
        </div>
        <p className="public-user-score-note">Skor demo dihitung dari rata-rata ulasan dan riwayat pekerjaan selesai. Skor ini bukan verifikasi identitas kampus.</p>
        <div className="public-user-stats">
          <div><strong>{rating != null ? Number(rating).toFixed(1) : '—'}</strong><span>Rata-rata ulasan ({reviews})</span></div>
          <div><strong>{completedJobs}</strong><span>Selesai</span></div><div><strong>{trustScore}</strong><span>Skor reputasi</span></div>
          <div><strong>{userJobs.length}</strong><span>Dibuat</span></div>
        </div>
      </section>
      <section className="public-user-reviews" aria-labelledby="public-user-reviews-title">
        <div className="public-user-section-heading">
          <div>
            <h2 id="public-user-reviews-title">Ulasan yang diterima</h2>
            <p>Ulasan dari pengguna setelah pekerjaan selesai.</p>
          </div>
          <span>{publicReviews.length} ulasan</span>
        </div>
        {publicReviews.length ? (
          <div className="public-user-review-list">
            {publicReviews.map((item) => (
              <article className="public-user-review" key={item.id}>
                <div className="public-user-review-heading">
                  <div className="public-user-reviewer-avatar">{item.reviewerInitial}</div>
                  <div className="public-user-reviewer-details">
                    <strong className="public-user-reviewer-name">{item.reviewerName}</strong>
                    <span>{item.reviewedAt ? new Date(item.reviewedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Tanggal ulasan tidak tersedia'}</span>
                  </div>
                  <div className="public-user-review-rating" aria-label={`${item.rating} dari 5 bintang`}>
                    <span aria-hidden="true">{'★'.repeat(item.rating)}{'☆'.repeat(Math.max(0, 5 - item.rating))}</span>
                    <strong>{item.rating.toFixed(1)}</strong>
                  </div>
                </div>
                <div className="public-user-review-job">
                  Pekerjaan: <Link to={`/pekerjaan/${item.jobId}`}>{item.jobTitle || 'Pekerjaan selesai'}</Link>
                </div>
                {item.review ? <p className="public-user-review-text">“{item.review}”</p> : <p className="public-user-review-text public-user-review-empty-text">Tidak ada komentar tertulis.</p>}
                <div className="public-user-review-footer">
                  <span className="public-user-review-completed"><i className="bi bi-check-circle-fill"/> Transaksi selesai</span>
                  <button type="button" className="public-user-review-report" onClick={() => reportReview(item)}>Laporkan ulasan</button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="public-user-empty public-user-reviews-empty">
            <i className="bi bi-chat-square-heart" />
            <strong>Belum ada ulasan</strong>
            <p>Ulasan akan muncul di sini setelah pengguna menyelesaikan pekerjaan dan memberikan penilaian.</p>
          </div>
        )}
      </section>
      <section className="public-user-jobs">
        <div className="public-user-section-heading"><div><h2>Pekerjaan yang dibuat</h2><p>Daftar pekerjaan yang pernah dipublikasikan pengguna ini.</p></div><span>{userJobs.length}</span></div>
        {userJobs.length ? userJobs.sort((a,b) => (b.createdAt || 0) - (a.createdAt || 0)).map((job) => (
          <Link className="public-user-job" to={`/pekerjaan/${job.id}`} key={job.id}>
            <div className="public-user-job-top"><span>{job.category}</span><span className={`public-user-job-status status-${job.status || 'open'}`}>{JOB_STATUS_LABELS[job.status || 'open'] || 'Tersedia'}</span></div>
            <h3>{job.title}</h3><p>{job.description}</p>
            <div className="public-user-job-meta"><span><i className="bi bi-geo-alt"/> {job.location}</span><strong>Rp{Number(job.price || 0).toLocaleString('id-ID')}</strong></div>
          </Link>
        )) : <div className="public-user-empty"><i className="bi bi-inbox"/><strong>Belum ada pekerjaan</strong><p>Pengguna ini belum membuat pekerjaan.</p></div>}
      </section>
    </main>
  )
}

export default PublicUserProfile
