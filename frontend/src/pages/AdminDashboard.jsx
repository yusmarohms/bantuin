import { useSearchParams } from 'react-router-dom'
import AdminJobs from '../components/admin/AdminJobs'
import AdminOverview from '../components/admin/AdminOverview'
import AdminReports from '../components/admin/AdminReports'
import AdminSidebar from '../components/admin/AdminSidebar'
import AdminUsers from '../components/admin/AdminUsers'
import AdminWithdrawals from '../components/admin/AdminWithdrawals'
import { DEMO_ADMIN_REPORTS } from '../data/adminDemoData'
import usePersistentDemoState from '../hooks/usePersistentDemoState'
import '../styles/admin.css'

const SECTION_TITLES = {
  overview: 'Ringkasan',
  users: 'Pengguna',
  jobs: 'Pekerjaan',
  reports: 'Laporan',
  withdrawals: 'Penarikan',
}

function AdminDashboard({ jobs, setJobs, applications = [], users, setUsers }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const requestedSection = searchParams.get('section')
  const activeSection = Object.prototype.hasOwnProperty.call(
    SECTION_TITLES,
    requestedSection,
  )
    ? requestedSection
    : 'overview'
  const usersStorageError = ''
  const jobsStorageError = ''
  const [withdrawals, setWithdrawals] = usePersistentDemoState('bantuin.demo.withdrawals.v1', [])
  const [reports, setReports, reportsStorageError] =
    usePersistentDemoState(
      'bantuin.demo.reports.v1',
      DEMO_ADMIN_REPORTS,
    )
  const storageErrors = [usersStorageError, jobsStorageError, reportsStorageError].filter(Boolean)

  function changeSection(section) {
    setSearchParams((currentParams) => {
      const nextParams = new URLSearchParams(currentParams)
      if (section === 'overview') {
        nextParams.delete('section')
      } else {
        nextParams.set('section', section)
      }
      return nextParams
    })
  }

  function updateUserStatus(userId, status) {
    setUsers((currentUsers) =>
      currentUsers.map((user) =>
        user.id === userId ? { ...user, status } : user,
      ),
    )
  }

  function updateJobStatus(jobId, status) {
    setJobs((currentJobs) => currentJobs.map((job) => {
      if (job.id !== jobId) return job
      if (status === 'hidden') return { ...job, moderationPreviousStatus: job.status, status: 'hidden' }
      return { ...job, status: job.moderationPreviousStatus || 'open', moderationPreviousStatus: undefined }
    }))
  }

  function updateWithdrawal(withdrawalId, status) { setWithdrawals(items => items.map(item => item.id === withdrawalId ? { ...item, status, processedAt: Date.now() } : item)) }

  function resolveReport(reportId) {
    setReports((currentReports) =>
      currentReports.map((report) =>
        report.id === reportId ? { ...report, status: 'resolved' } : report,
      ),
    )
  }

  function renderSection() {
    if (activeSection === 'users') {
      return <AdminUsers users={users} onStatusChange={updateUserStatus} />
    }

    if (activeSection === 'jobs') {
      return <AdminJobs jobs={jobs} onStatusChange={updateJobStatus} />
    }

    if (activeSection === 'reports') {
      return <AdminReports reports={reports} onResolve={resolveReport} />
    }
    if (activeSection === 'withdrawals') return <AdminWithdrawals withdrawals={withdrawals} onStatusChange={updateWithdrawal} />

    return (
      <AdminOverview
        users={users}
        jobs={jobs}
        reports={reports}
        withdrawals={withdrawals}
        onNavigate={changeSection}
      />
    )
  }

  return (
    <div className="admin-app">
      <AdminSidebar
        activeSection={activeSection}
        onSectionChange={changeSection}
      />

      <main className="admin-main">
        <header className="admin-page-header">
          <div>
            <h1>{SECTION_TITLES[activeSection]}</h1>
          </div>
          <span className="admin-account-badge">
            <i className="bi bi-person-gear"></i>
            Admin demo
          </span>
        </header>

        {storageErrors.map((error) => (
          <p className="admin-storage-warning" role="alert" key={error}>
            <i className="bi bi-exclamation-triangle"></i>
            {error}
          </p>
        ))}

        {renderSection()}
        {activeSection === 'overview' && <section className="admin-panel-card admin-activity-panel"><div className="admin-panel-heading"><div><h3>Aktivitas transaksi</h3><p>Data pembayaran dan progres dari pekerjaan pengguna.</p></div></div><div className="admin-activity-list">{jobs.filter((job) => job.payment).length ? jobs.filter((job) => job.payment).map((job) => <div className="admin-activity-row" key={job.id}><span><strong>{job.title}</strong><small>{job.name} · {job.status === 'completed' ? 'Selesai' : job.status === 'in_progress' ? 'Sedang dikerjakan' : 'Menunggu pembayaran'}</small></span><strong>Rp{Number(job.payment.amount || 0).toLocaleString('id-ID')}</strong><span className="admin-status admin-status-active">{job.payment.payoutStatus === 'paid' ? 'Dibayarkan (demo)' : job.payment.payoutStatus === 'held' ? 'Dana ditahan' : 'Belum dibayar'}</span></div>) : <p className="admin-empty-state">Belum ada transaksi. Aktivitas pembayaran akan muncul di sini.</p>}</div></section>}
      </main>
    </div>
  )
}

export default AdminDashboard
