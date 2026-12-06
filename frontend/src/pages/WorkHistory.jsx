import { Link } from 'react-router-dom'
import ProfileLayout from '../components/ProfileLayout'
import '../styles/feed.css'

function WorkHistory({ user, profile, jobs, applications }) {
  const completedJobs = applications
    .filter((application) => application.status === 'completed')
    .map((application) => ({
      application,
      job: jobs.find((item) => item.id === application.jobId),
    }))
    .filter(({ job }) => job)
    .sort(
      (first, second) =>
        (second.application.completedAt ?? 0) -
        (first.application.completedAt ?? 0),
    )
  const categoryCounts = completedJobs.reduce((counts, { job }) => {
    const category = job.category ?? 'Lainnya'
    counts[category] = (counts[category] ?? 0) + 1
    return counts
  }, {})
  const topCategory =
    Object.entries(categoryCounts).sort(
      (first, second) => second[1] - first[1],
    )[0]?.[0] ?? 'Belum ada'
  const historyStats = [
    {
      label: 'Pekerjaan selesai',
      value: completedJobs.length,
      icon: 'bi-check2-circle',
    },
    {
      label: 'Kategori dijelajahi',
      value: Object.keys(categoryCounts).length,
      icon: 'bi-grid',
    },
    {
      label: 'Kategori teratas',
      value: topCategory,
      icon: 'bi-star',
    },
  ]

  return (
    <ProfileLayout
      user={user}
      profile={profile}
      pageTitle="Riwayat Pekerjaan"
      activeSection="history"
    >
      <div className="profile-information-header">
        <div>
          <h3>Pekerjaan yang Selesai</h3>
          <p>Daftar bantuan yang sudah kamu selesaikan.</p>
        </div>
      </div>

      <section
        className="profile-history-summary"
        aria-label="Ringkasan riwayat pekerjaan"
      >
        {historyStats.map((stat) => (
          <article className="profile-history-stat" key={stat.label}>
            <i className={`bi ${stat.icon}`}></i>
            <span>{stat.label}</span>
            <strong>{stat.value}</strong>
          </article>
        ))}
      </section>

      {completedJobs.length ? (
        <div className="profile-history-list">
          {completedJobs.map(({ application, job }) => (
            <article className="profile-history-item" key={application.id}>
              <div className="profile-history-item-header">
                <span className="profile-history-category">
                  <i className="bi bi-tag"></i>
                  {job.category}
                </span>
                <span className="profile-history-status">
                  <i className="bi bi-check-circle-fill"></i>
                  Selesai
                </span>
              </div>
              <h4>{job.title}</h4>
              <p className="profile-history-description">{job.description}</p>
              <div className="profile-history-details">
                <span>
                  <i className="bi bi-person"></i>
                  {job.name}
                </span>
                <span>
                  <i className="bi bi-geo-alt"></i>
                  {job.location}
                </span>
                <span>
                  <i className="bi bi-cash"></i>
                  Rp{job.price.toLocaleString('id-ID')}
                </span>
                {application.completedAt && (
                  <span>
                    <i className="bi bi-calendar-check"></i>
                    {new Intl.DateTimeFormat('id-ID', {
                      dateStyle: 'long',
                    }).format(new Date(application.completedAt))}
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="profile-history-empty">
          <i className="bi bi-clock-history"></i>
          <h4>Belum ada riwayat pekerjaan</h4>
          <p>Pekerjaan yang sudah kamu selesaikan akan tercatat di sini.</p>
          <Link to="/beranda/jelajahi">Cari pekerjaan</Link>
        </div>
      )}
    </ProfileLayout>
  )
}

export default WorkHistory
