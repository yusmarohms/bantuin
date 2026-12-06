import { useLayoutEffect, useMemo, useState } from 'react'
import CategoryFilter from '../components/feed/CategoryFilter'
import JobPostList from '../components/feed/JobPostList'
import '../styles/feed.css'

function getDistance(job, userCoordinates) {
  const coordinates = job.locationCoordinates
  if (
    !coordinates ||
    !Number.isFinite(Number(coordinates.latitude)) ||
    !Number.isFinite(Number(coordinates.longitude)) ||
    !userCoordinates
  ) {
    return null
  }

  const toRadians = (value) => (value * Math.PI) / 180
  const earthRadiusKm = 6371
  const latitudeDifference = toRadians(
    Number(coordinates.latitude) - userCoordinates.latitude,
  )
  const longitudeDifference = toRadians(
    Number(coordinates.longitude) - userCoordinates.longitude,
  )
  const a =
    Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(toRadians(userCoordinates.latitude)) *
      Math.cos(toRadians(Number(coordinates.latitude))) *
      Math.sin(longitudeDifference / 2) ** 2

  return 2 * earthRadiusKm * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function Explore({
  jobs,
  applications,
  currentUserId,
  onApply,
  isPublicPreview = false,
}) {
  const [query, setQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('Semua')
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [timeFilter, setTimeFilter] = useState('all')
  const [urgencyFilter, setUrgencyFilter] = useState('all')
  const [sortBy, setSortBy] = useState('newest')
  const [userCoordinates, setUserCoordinates] = useState(null)
  const [locationPermission, setLocationPermission] = useState('idle')
  const normalizedQuery = query.trim().toLocaleLowerCase('id')

  useLayoutEffect(() => {
    try {
      const savedPosition = window.sessionStorage.getItem('bantuin-list-return')
      if (!savedPosition) return
      const { path, scrollY } = JSON.parse(savedPosition)
      if (path !== window.location.pathname) return
      window.sessionStorage.removeItem('bantuin-list-return')
      window.requestAnimationFrame(() => window.scrollTo(0, Number(scrollY) || 0))
    } catch (error) {
      console.error('Tidak dapat memulihkan posisi Jelajahi.', error)
    }
  }, [])

  const hasJobCoordinates = jobs.some(
    (job) =>
      job.locationCoordinates &&
      Number.isFinite(Number(job.locationCoordinates.latitude)) &&
      Number.isFinite(Number(job.locationCoordinates.longitude)),
  )

  function requestUserLocation() {
    if (!navigator.geolocation) {
      setLocationPermission('unsupported')
      return
    }

    setLocationPermission('loading')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setUserCoordinates({
          latitude: coords.latitude,
          longitude: coords.longitude,
        })
        setLocationPermission('ready')
      },
      () => setLocationPermission('denied'),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    )
  }

  const filteredJobs = useMemo(() => {
    const timeLimits = {
      '24h': 24 * 60 * 60 * 1000,
      '7d': 7 * 24 * 60 * 60 * 1000,
      '30d': 30 * 24 * 60 * 60 * 1000,
    }

    const visibleJobs = jobs.filter((job) => {
      const matchesCategory =
        activeCategory === 'Semua' || job.category === activeCategory
      const matchesUrgency =
        urgencyFilter === 'all' ||
        (job.urgency || 'normal') === urgencyFilter
      const createdAt = Number(job.createdAt || 0)
      const age = Date.now() - createdAt
      const matchesTime =
        timeFilter === 'all' ||
        (createdAt > 0 && age >= 0 && age <= timeLimits[timeFilter])
      const searchableText = [
        job.title,
        job.description,
        job.location,
        job.category,
        job.name,
      ]
        .join(' ')
        .toLocaleLowerCase('id')
      const isVisible =
        !job.deletedAt &&
        job.status !== 'hidden' &&
        (!isPublicPreview ||
          (job.status === 'open' && job.ownerId !== currentUserId))

      return (
        isVisible &&
        matchesCategory &&
        matchesUrgency &&
        matchesTime &&
        searchableText.includes(normalizedQuery)
      )
    })

    return [...visibleJobs].sort((first, second) => {
      if (sortBy === 'oldest') {
        return Number(first.createdAt || 0) - Number(second.createdAt || 0)
      }
      if (sortBy === 'price_low') {
        return Number(first.price || 0) - Number(second.price || 0)
      }
      if (sortBy === 'price_high') {
        return Number(second.price || 0) - Number(first.price || 0)
      }
      if (sortBy === 'distance_near' || sortBy === 'distance_far') {
        const firstDistance = getDistance(first, userCoordinates)
        const secondDistance = getDistance(second, userCoordinates)
        if (firstDistance == null && secondDistance == null) return 0
        if (firstDistance == null) return 1
        if (secondDistance == null) return -1
        return sortBy === 'distance_near'
          ? firstDistance - secondDistance
          : secondDistance - firstDistance
      }
      return Number(second.createdAt || 0) - Number(first.createdAt || 0)
    })
  }, [
    jobs,
    activeCategory,
    urgencyFilter,
    timeFilter,
    normalizedQuery,
    isPublicPreview,
    currentUserId,
    sortBy,
    userCoordinates,
  ])

  function resetFilters() {
    setTimeFilter('all')
    setUrgencyFilter('all')
    setSortBy('newest')
    setUserCoordinates(null)
    setLocationPermission('idle')
  }

  return (
    <div className="feed">
      <header className="feed-header">
        <div>
          <h2>Jelajahi</h2>
          <p>
            {isPublicPreview
              ? 'Lihat contoh pekerjaan. Daftar untuk mengajukan bantuan.'
              : 'Temukan pekerjaan dan peluang bantuan dari mahasiswa UNESA.'}
          </p>
        </div>
      </header>

      <section className="explore-search">
        <i className="bi bi-search" aria-hidden="true"></i>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Cari pekerjaan atau lokasi"
          aria-label="Cari pekerjaan atau lokasi"
        />
      </section>

      <CategoryFilter
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        title="Filter kategori"
        description=""
      />

      <section className="explore-filter-bar">
        <span>Semua pekerjaan</span>
        <button
          type="button"
          className={`explore-filter-toggle ${isFilterOpen ? 'is-open' : ''}`}
          aria-expanded={isFilterOpen}
          aria-controls="explore-filter-panel"
          onClick={() => setIsFilterOpen((open) => !open)}
        >
          <i className="bi bi-sliders" aria-hidden="true"></i>
          Filter
          <i className={`bi bi-chevron-${isFilterOpen ? 'up' : 'down'}`} aria-hidden="true"></i>
        </button>
      </section>

      {isFilterOpen && (
        <section className="explore-filter-panel" id="explore-filter-panel">
          <label>
            <span>Urutkan berdasarkan</span>
            <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
              <option value="newest">Terbaru</option>
              <option value="oldest">Terlama</option>
              <option value="price_low">Harga termurah</option>
              <option value="price_high">Harga tertinggi</option>
              <option value="distance_near" disabled={!hasJobCoordinates || !userCoordinates}>
                Jarak terdekat
              </option>
              <option value="distance_far" disabled={!hasJobCoordinates || !userCoordinates}>
                Jarak terjauh
              </option>
            </select>
          </label>

          <label>
            <span>Tingkat urgensi</span>
            <select value={urgencyFilter} onChange={(event) => setUrgencyFilter(event.target.value)}>
              <option value="all">Semua urgensi</option>
              <option value="normal">Normal</option>
              <option value="urgent">Mendesak</option>
              <option value="very_urgent">Sangat mendesak</option>
            </select>
          </label>

          <label>
            <span>Waktu posting</span>
            <select value={timeFilter} onChange={(event) => setTimeFilter(event.target.value)}>
              <option value="all">Semua waktu</option>
              <option value="24h">24 jam terakhir</option>
              <option value="7d">7 hari terakhir</option>
              <option value="30d">30 hari terakhir</option>
            </select>
          </label>

          {hasJobCoordinates && !userCoordinates && (
            <div className="explore-location-hint">
              <p>Izinkan lokasi perangkat untuk mengurutkan berdasarkan jarak.</p>
              <button type="button" onClick={requestUserLocation}>
                {locationPermission === 'loading' ? 'Mengambil lokasi...' : 'Gunakan lokasi saya'}
              </button>
              {locationPermission === 'denied' && <small>Izin lokasi ditolak. Aktifkan izin lokasi browser untuk menggunakan filter jarak.</small>}
              {locationPermission === 'unsupported' && <small>Browser ini tidak mendukung akses lokasi.</small>}
            </div>
          )}

          {!hasJobCoordinates && (
            <p className="explore-location-hint">
              Filter jarak belum tersedia karena data pekerjaan demo belum memiliki koordinat lokasi.
            </p>
          )}

          <div className="explore-filter-actions">
            <button type="button" className="explore-filter-reset" onClick={resetFilters}>
              Reset filter
            </button>
            <button type="button" className="explore-filter-apply" onClick={() => setIsFilterOpen(false)}>
              Terapkan
            </button>
          </div>
        </section>
      )}

      <section className="feed-posts">
        <div className="posts-heading">
          <div>
            <h3>Semua pekerjaan</h3>
            <p>Ajukan bantuan pada pekerjaan yang sesuai.</p>
          </div>
          <span className="posts-count">{filteredJobs.length} pekerjaan</span>
        </div>

        <p className="demo-data-note">
          Data demo lokal — belum terhubung ke backend.
        </p>

        <JobPostList
          jobs={filteredJobs}
          applications={applications}
          currentUserId={currentUserId}
          onApply={onApply}
          isPublicPreview={isPublicPreview}
          emptyTitle="Tidak ada pekerjaan yang cocok"
          emptyDescription="Coba ubah kata pencarian atau filter."
        />
      </section>
    </div>
  )
}

export default Explore
