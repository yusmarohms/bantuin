function AdminOverview({ users, jobs, reports, withdrawals = [], onNavigate }) {
  const statistics = [
    {
      label: 'Total pengguna',
      value: users.length,
      icon: 'bi-people',
      section: 'users',
    },
    {
      label: 'Total pekerjaan',
      value: jobs.length,
      icon: 'bi-briefcase',
      section: 'jobs',
    },
    {
      label: 'Akun ditangguhkan',
      value: users.filter((user) => user.status === 'suspended').length,
      icon: 'bi-person-exclamation',
      section: 'users',
    },
    {
      label: 'Laporan aktif',
      value: reports.filter((report) => report.status === 'pending').length,
      icon: 'bi-flag',
      section: 'reports',
    },
    { label: 'Penarikan menunggu', value: withdrawals.filter((item) => item.status === 'pending').length, icon: 'bi-wallet2', section: 'withdrawals' },
  ]

  return (
    <>
      <section className="admin-stat-grid" aria-label="Ringkasan statistik">
        {statistics.map((statistic) => (
          <article className="admin-stat-card" key={statistic.label}>
            <span className="admin-stat-icon">
              <i className={`bi ${statistic.icon}`}></i>
            </span>
            <span className="admin-stat-label">{statistic.label}</span>
            <strong>{statistic.value}</strong>
            <button
              type="button"
              onClick={() => onNavigate(statistic.section)}
            >
              Lihat detail
              <i className="bi bi-arrow-right"></i>
            </button>
          </article>
        ))}
      </section>

      <section className="admin-overview-grid">
        <article className="admin-panel-card">
          <div className="admin-panel-heading">
            <div>
              <h3>Perlu ditinjau</h3>
              <p>Pengguna dan laporan yang membutuhkan perhatian.</p>
            </div>
          </div>
          <button
            type="button"
            className="admin-review-row"
            onClick={() => onNavigate('users')}
          >
            <span className="admin-review-icon warning">
              <i className="bi bi-person-exclamation"></i>
            </span>
            <span>
              <strong>Akun dibatasi</strong>
              <small>
                {statistics[2].value} akun ditangguhkan
              </small>
            </span>
            <i className="bi bi-chevron-right"></i>
          </button>
          <button
            type="button"
            className="admin-review-row"
            onClick={() => onNavigate('reports')}
          >
            <span className="admin-review-icon danger">
              <i className="bi bi-flag"></i>
            </span>
            <span>
              <strong>Laporan masuk</strong>
              <small>{statistics[3].value} laporan belum diselesaikan</small>
            </span>
            <i className="bi bi-chevron-right"></i>
          </button>
        </article>

        <article className="admin-panel-card admin-guidance-card">
          <span className="admin-guidance-icon">
            <i className="bi bi-shield-check"></i>
          </span>
          <h3>Jaga komunitas tetap aman</h3>
          <p>
            Tinjau laporan dan informasi pekerjaan sebelum mengambil tindakan
            moderasi.
          </p>
          <button type="button" onClick={() => onNavigate('reports')}>
            Tinjau laporan
          </button>
        </article>
      </section>
    </>
  )
}

export default AdminOverview
