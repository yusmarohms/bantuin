import { useState } from 'react'

function AdminReports({ reports, onResolve }) {
  const [filter, setFilter] = useState('all')
  const filteredReports = reports.filter(
    (report) => filter === 'all' || report.status === filter,
  )
  const filters = [
    { id: 'all', label: 'Semua' },
    { id: 'pending', label: 'Menunggu' },
    { id: 'resolved', label: 'Selesai' },
  ]

  return (
    <section className="admin-panel-card">
      <div className="admin-panel-heading admin-reports-heading">
        <div>
          <h3>Laporan Komunitas</h3>
          <p>Tinjau laporan contoh dan tandai yang sudah ditangani.</p>
        </div>
        <div className="admin-filter-tabs" aria-label="Filter laporan">
          {filters.map((item) => (
            <button
              type="button"
              className={filter === item.id ? 'active' : ''}
              aria-pressed={filter === item.id}
              key={item.id}
              onClick={() => setFilter(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {filteredReports.length ? (
        <div className="admin-report-list">
          {filteredReports.map((report) => (
            <article className="admin-report-item" key={report.id}>
              <span className="admin-report-icon">
                <i className="bi bi-flag"></i>
              </span>
              <div className="admin-report-copy">
                <div>
                  <strong>{report.target || report.jobTitle || 'Laporan pengguna'}</strong>
                  <span>{report.id}</span>
                </div>
                <p>{report.reason || report.description || 'Tidak ada keterangan tambahan'}</p>
                <small>Dilaporkan oleh {report.reporter || report.reporterId || 'Pengguna'}</small>
              </div>
              <div className="admin-report-action">
                <span
                  className={`admin-status admin-status-${report.status === 'pending' ? 'review' : 'active'}`}
                >
                  {report.status === 'pending' ? 'Menunggu' : 'Selesai'}
                </span>
                {report.status === 'pending' && (
                  <button
                    type="button"
                    className="admin-table-action"
                    onClick={() => onResolve(report.id)}
                  >
                    Tandai selesai
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="admin-empty-state">
          <i className="bi bi-check2-circle"></i>
          <p>Tidak ada laporan pada filter ini.</p>
        </div>
      )}
    </section>
  )
}

export default AdminReports
