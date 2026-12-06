
import { Link } from 'react-router-dom'

function RightSidebar({ jobs, applications, currentUserId, publicMode }) {
  const appliedJobIds = new Set(
    applications
      .filter((application) => application.applicantId === currentUserId)
      .map((application) => application.jobId),
  )
  const recommendations = jobs
    .filter(
      (job) =>
        !job.deletedAt &&
        job.status === 'open' &&
        job.ownerId !== currentUserId &&
        !appliedJobIds.has(job.id),
    )
    .sort((left, right) => (right.createdAt ?? 0) - (left.createdAt ?? 0))
    .slice(0, 3)
  const explorePath = publicMode ? '/jelajahi' : '/beranda/jelajahi'

  return (
    <aside className="right-sidebar">
      <div className="right-sidebar-heading">
        <h3>Temukan Bantuan</h3>
        <p>Pekerjaan terbuka yang bisa kamu ajukan.</p>
      </div>

      {recommendations.length ? (
        <div className="recommendation-list">
          {recommendations.map((job) => (
            <Link
              className="recommendation-card"
              key={job.id}
              to={explorePath}
            >
              <span className="recommendation-category">{job.category}</span>
              <strong>{job.title}</strong>
              <span className="recommendation-location">
                <i className="bi bi-geo-alt"></i>
                {job.location}
              </span>
              <span className="recommendation-price">
                Rp{job.price.toLocaleString('id-ID')}
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <p className="recommendation-empty">
          Belum ada pekerjaan terbuka yang bisa kamu ajukan.
        </p>
      )}

      <Link className="recommendation-more" to={explorePath}>
        Lihat semua pekerjaan
        <i className="bi bi-arrow-right"></i>
      </Link>
    </aside>
  )
}

export default RightSidebar
