import { useState } from 'react'
import { JOB_STATUS_LABELS } from '../post-card/statusLabels'

function AdminJobs({ jobs, onStatusChange }) {
  const [query, setQuery] = useState('')
  const normalizedQuery = query.trim().toLocaleLowerCase('id')
  const filteredJobs = jobs.filter((job) =>
    [job.title, job.name, job.category, job.location]
      .join(' ')
      .toLocaleLowerCase('id')
      .includes(normalizedQuery),
  )

  return (
    <section className="admin-panel-card">
      <div className="admin-panel-heading">
        <div>
          <h3>Moderasi Pekerjaan</h3>
          <p>Periksa postingan dan atur visibilitasnya pada mode demo.</p>
        </div>
        <label className="admin-search">
          <i className="bi bi-search" aria-hidden="true"></i>
          <span className="visually-hidden">Cari pekerjaan</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari judul atau pemilik"
          />
        </label>
      </div>

      <div className="admin-table-scroll">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Pekerjaan</th>
              <th>Pemilik</th>
              <th>Upah</th>
              <th>Status</th>
              <th>Aksi demo</th>
            </tr>
          </thead>
          <tbody>
            {filteredJobs.map((job) => {
              const isHidden = job.status === 'hidden'

              return (
                <tr key={job.id}>
                  <td>
                    <strong>{job.title}</strong>
                    <small>{job.category}</small>
                  </td>
                  <td>{job.name}</td>
                  <td>Rp{job.price.toLocaleString('id-ID')}</td>
                  <td>
                    <span
                      className={`admin-status ${isHidden ? 'admin-status-suspended' : 'admin-status-active'}`}
                    >
                      {isHidden
                        ? 'Disembunyikan'
                        : JOB_STATUS_LABELS[job.status] ?? 'Tersedia'}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="admin-table-action"
                      onClick={() =>
                        onStatusChange(job.id, isHidden ? 'open' : 'hidden')
                      }
                    >
                      {isHidden ? 'Tampilkan' : 'Sembunyikan'}
                    </button>
                  </td>
                </tr>
              )
            })}
            {!filteredJobs.length && (
              <tr>
                <td className="admin-table-empty" colSpan={5}>
                  Pekerjaan tidak ditemukan.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default AdminJobs
