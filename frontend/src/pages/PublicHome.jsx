import { useState } from 'react'
import { Link } from 'react-router-dom'
import CategoryFilter from '../components/feed/CategoryFilter'
import FeedTabs from '../components/feed/FeedTabs'
import JobPostList from '../components/feed/JobPostList'
import '../styles/feed.css'

function PublicHome({ jobs, currentUserId }) {
  const [activeTab, setActiveTab] = useState('Untuk Kamu')
  const [activeCategory, setActiveCategory] = useState('Semua')
  const filteredJobs = jobs.filter(
  (job) =>
    !job.deletedAt &&
    job.status !== 'hidden' &&
    job.status === 'open' &&
    job.ownerId !== currentUserId &&
    (activeCategory === 'Semua' || job.category === activeCategory),
)
  const visibleJobs =
    activeTab === 'Terbaru'
      ? [...filteredJobs].sort(
          (first, second) => second.createdAt - first.createdAt,
        )
      : filteredJobs

  return (
    <div className="feed">
      <header className="feed-header">
        <div>
          <h2>Beranda</h2>
          <p>Temukan peluang dan bantu teman kampusmu.</p>
        </div>
        <nav className="home-auth-actions" aria-label="Akun">
          <Link className="home-auth-login" to="/login">
            Masuk
          </Link>
          <Link className="home-auth-register" to="/register">
            Daftar
          </Link>
        </nav>
      </header>

      <section className="home-preview-banner">
        <span className="home-preview-icon">
          <i className="bi bi-eye"></i>
        </span>
        <div>
          <strong>Jelajahi dulu, gabung kapan saja</strong>
          <p>
            Lihat contoh pekerjaan. Daftar untuk mengajukan bantuan atau membuat
            postingan.
          </p>
        </div>
        <Link to="/register">Daftar gratis</Link>
      </section>

      <FeedTabs
        tabs={['Untuk Kamu', 'Terbaru']}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      <CategoryFilter
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
      />

      <section className="feed-posts">
        <div className="posts-heading">
          <div>
            <h3>Butuh Bantuan</h3>
            <p>Postingan dari mahasiswa UNESA</p>
          </div>
          <span className="posts-count">{visibleJobs.length} pekerjaan</span>
        </div>

        <p className="demo-data-note">
          Data demo lokal — belum terhubung ke backend.
        </p>

        <JobPostList
          jobs={visibleJobs}
          currentUserId={currentUserId}
          isPublicPreview
        />
      </section>
    </div>
  )
}

export default PublicHome
