import { useState } from 'react'
import PostCard from '../components/PostCard'
import FeedTabs from '../components/feed/FeedTabs'
import '../styles/feed.css'

function MyJobs({
  jobs,
  applications,
  currentUserId,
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
  const [activeTab, setActiveTab] = useState('Dibuat')
  const createdJobs = jobs.filter((job) => job.ownerId === currentUserId && !job.deletedAt)
  const myApplications = applications.filter(
    (application) => application.applicantId === currentUserId,
  )
  const appliedJobs = myApplications
    .map((application) => ({
      application,
      job: jobs.find((job) => job.id === application.jobId),
    }))
    .filter(({ job }) => job && !job.deletedAt)

  return (
    <div className="feed">
      <header className="feed-header">
        <div>
          <h2>Pekerjaan Saya</h2>
          <p>Kelola pekerjaan yang kamu buat dan bantuan yang kamu ajukan.</p>
        </div>
      </header>

      <p className="demo-data-note">
        Data demo lokal — perubahan hanya tersimpan selama aplikasi terbuka.
      </p>
      <FeedTabs tabs={['Dibuat', 'Dibantu']} activeTab={activeTab} onTabChange={setActiveTab} />

      {activeTab === 'Dibuat' && <section className="feed-posts">
        <div className="posts-heading">
          <div>
            <h3>Pekerjaan yang dibuat</h3>
            <p>Kelola postingan dan pengajuan yang masuk.</p>
          </div>
          <span className="posts-count">{createdJobs.length}</span>
        </div>

        {createdJobs.length ? (
          createdJobs.map((job) => (
            <PostCard
              key={job.id}
              post={job}
              isOwner
              showManagement
              ownerApplications={applications.filter(
                (application) => application.jobId === job.id,
              )}
              onAcceptApplication={onAcceptApplication}
              onSimulateJobPayment={onSimulateJobPayment}
              onSimulateJobPayout={onSimulateJobPayout}
              onRateApplication={onRateApplication}
              onRejectApplication={onRejectApplication}
              onMarkComplete={onMarkComplete}
              onConfirmCompletion={onConfirmCompletion}
              onEditJob={onEditJob}
              onCancelJob={onCancelJob}
              onDeleteJob={onDeleteJob}
            />
          ))
        ) : (
          <div className="empty-feed">
            <i className="bi bi-briefcase"></i>
            <h4>Belum ada pekerjaan buatanmu</h4>
            <p>Buat pekerjaan dari tombol tambah untuk melihatnya di sini.</p>
          </div>
        )}
      </section>}

      {activeTab === 'Dibantu' && <section className="feed-posts">
        <div className="posts-heading">
          <div>
            <h3>Bantuan yang diajukan</h3>
            <p>Pantau status setiap pengajuanmu.</p>
          </div>
          <span className="posts-count">{appliedJobs.length}</span>
        </div>

        {appliedJobs.length ? (
          appliedJobs.map(({ application, job }) => (
            <PostCard
              key={application.id}
              post={job}
              isApplied
              application={application}
              onCancelApplication={onCancelApplication}
              onMarkComplete={onMarkComplete}
              onRateApplication={onRateApplication}
            />
          ))
        ) : (
          <div className="empty-feed">
            <i className="bi bi-send"></i>
            <h4>Belum ada pengajuan</h4>
            <p>Ajukan bantuan dari halaman Beranda atau Jelajahi.</p>
          </div>
        )}
      </section>}
    </div>
  )
}

export default MyJobs
