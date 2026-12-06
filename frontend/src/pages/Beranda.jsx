import { useLayoutEffect, useState } from 'react'
import CategoryFilter from '../components/feed/CategoryFilter'
import FeedTabs from '../components/feed/FeedTabs'
import JobPostList from '../components/feed/JobPostList'
import { JOB_CATEGORIES } from '../data/demoData'
import '../styles/feed.css'

function Beranda({
  jobs,
  applications,
  currentUserId,
  onApply,
}) {
  const [activeTab, setActiveTab] = useState('Semua')
  const [activeCategory, setActiveCategory] = useState('Jastip Makanan')

  useLayoutEffect(() => {
    try {
      const savedPosition = window.sessionStorage.getItem('bantuin-list-return')
      if (!savedPosition) return
      const { path, scrollY } = JSON.parse(savedPosition)
      if (path !== window.location.pathname) return
      window.sessionStorage.removeItem('bantuin-list-return')
      window.requestAnimationFrame(() => window.scrollTo(0, Number(scrollY) || 0))
    } catch (error) {
      console.error('Tidak dapat memulihkan posisi Beranda.', error)
    }
  }, [])

  const availableJobs = jobs.filter((job) => !job.deletedAt && job.status !== 'hidden')
  const filteredJobs = activeTab === 'Terbaru'
    ? availableJobs
    : availableJobs.filter((job) => job.category === activeCategory)
  const visibleJobs = activeTab === 'Terbaru'
    ? [...filteredJobs].sort((first, second) => second.createdAt - first.createdAt)
    : filteredJobs

  return (
    <div className="feed">
      <header className="feed-header">
        <div>
          <h2>Beranda</h2>
          <p>Temukan peluang dan bantu teman kampusmu.</p>
        </div>
      </header>

      <FeedTabs
        tabs={['Semua', 'Terbaru']}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {activeTab === 'Semua' && (
        <CategoryFilter
          categories={JOB_CATEGORIES.filter((category) => category !== 'Semua')}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
        />
      )}

      <section className="feed-posts">
        <div className="posts-heading">
          <div>
            <h3>Butuh Bantuan</h3>
            <p>Postingan dari mahasiswa UNESA</p>
          </div>
          <span className="posts-count">{visibleJobs.length} pekerjaan</span>
        </div>

        <p className="demo-data-note">
          Data demo disimpan di browser ini saja.
        </p>

        <JobPostList
          jobs={visibleJobs}
          applications={applications}
          currentUserId={currentUserId}
          onApply={onApply}
          emptyTitle="Tidak ada pekerjaan yang cocok"
          emptyDescription="Coba ubah kata pencarian atau kategori."
        />
      </section>
    </div>
  )
}

export default Beranda
