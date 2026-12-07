import {
  getAuthToken,
  getCurrentUser,
  clearAuthToken,
} from './services/api'
import { useEffect, useState } from 'react'
import {
  NavLink,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom'
import CreatePostModal from './components/CreatePostModal'
import ProfileCompletionModal from './components/ProfileCompletionModal'
import MobileNav from './components/MobileNav'
import RightSidebar from './components/RightSidebar'
import Sidebar from './components/Sidebar'
import AppRoutes from './routes/AppRoutes'
import useDemoApplications from './hooks/useDemoApplications'
import useDemoJobs from './hooks/useDemoJobs'
import useDemoJobManagement from './hooks/useDemoJobManagement'
import useDemoMessages from './hooks/useDemoMessages'
import useDemoNotifications from './hooks/useDemoNotifications'
import {
  DEMO_CHAT_APPLICATION,
  DEMO_CHAT_JOB,
  DEMO_CURRENT_USER,
  DEMO_USERS,
} from './data/demoData'
import AdminDashboard from './pages/AdminDashboard'
import { DEMO_ADMIN_USERS } from './data/adminDemoData'
import usePersistentDemoState from './hooks/usePersistentDemoState'
import ForgotPassword from './pages/ForgotPassword'
import Login from './pages/Login'
import Register from './pages/Register'
import { isChatAvailable } from './utils/chat'
import './styles/mobile-nav.css'

const THEME_STORAGE_KEY = 'bantuin-theme'
const FONT_STORAGE_KEY = 'bantuin-font-size'

function getSavedTheme() {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY)
    return ['dark', 'light', 'system'].includes(saved) ? saved : 'system'
  } catch (error) {
    console.error('Unable to read the saved theme preference.', error)
    return 'light'
  }
}

function getProfileForUser(user) {
  return {
    fullName: user.fullName ?? user.name ?? '',
    nim: user.nim ?? '',
    major: user.major ?? user.program_studi ?? '',
    faculty: user.faculty ?? user.fakultas ?? '',
    email: user.email ?? '',
  }
}

function getSavedFontSize() {
  try { return window.localStorage.getItem(FONT_STORAGE_KEY) || 'medium' } catch { return 'medium' }
}

function App() {
  const location = useLocation()
  const navigate = useNavigate()
  const [currentUser, setCurrentUser] = useState(DEMO_CURRENT_USER)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isAuthLoading, setIsAuthLoading] = useState(true)
  const [guestPreview, setGuestPreview] = useState(() => ['/', '/jelajahi'].includes(window.location.pathname) || window.sessionStorage.getItem('bantuin.guest-mode') === 'true')
  const [theme, setTheme] = useState(getSavedTheme)
  const [fontSize, setFontSize] = useState(getSavedFontSize)
  const [isMobileTopBarVisible, setIsMobileTopBarVisible] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showProfileCompletion, setShowProfileCompletion] = useState(false)
  const [editingJob, setEditingJob] = useState(null)
  const [profile, setProfile] = useState(() =>
    getProfileForUser(DEMO_CURRENT_USER),
  )
  const [adminUsers, setAdminUsers] = usePersistentDemoState('bantuin.admin.users.v2', DEMO_ADMIN_USERS)
  useEffect(() => {
    let isMounted = true

    async function restoreSession() {
      if (!getAuthToken()) {
        setIsAuthLoading(false)
        return
      }

      try {
        const result = await getCurrentUser()

        if (!isMounted) return

        const user = {
          ...result.user,
          fullName: result.user.name,
          major: result.user.program_studi ?? '',
          faculty: result.user.fakultas ?? '',
        }

        setCurrentUser(user)
        setProfile(getProfileForUser(user))
        setIsAuthenticated(true)

        if (window.location.pathname === '/login') {
          navigate('/beranda', { replace: true })
        }
      } catch (error) {
        clearAuthToken()
        setIsAuthenticated(false)
        console.error('Sesi login tidak dapat dipulihkan:', error)
      } finally {
        if (isMounted) setIsAuthLoading(false)
      }
    }

  restoreSession()

  return () => {
    isMounted = false
  }
}, [navigate])
  const {
    notifications,
    notificationPreferences,
    addNotification,
    updateNotificationPreference,
    markNotificationRead,
    deleteNotification,
    deleteAllNotifications,
  } = useDemoNotifications()
  const {
    jobs,
    setJobs,
    createJob,
    updateJob,
    storageError: jobsStorageError,
  } = useDemoJobs(addNotification, currentUser)
  const {
    applications,
    setApplications,
    storageError: applicationsStorageError,
    applyToJob,
    cancelApplication,
    acceptApplication,
    simulateJobPayment,
    simulateJobPayout,
    rateTransaction,
    rejectApplication,
    markJobComplete,
    confirmCompletion,
  } = useDemoApplications({ jobs, setJobs, addNotification, currentUser })
  const { cancelJob, deleteJob } = useDemoJobManagement({
    jobs,
    applications,
    setJobs,
    setApplications,
    addNotification,
    currentUser,
  })
  const {
    messages,
    sendMessage,
    markConversationRead,
    storageError: messagesStorageError,
  } = useDemoMessages({ jobs, applications, currentUser })

  useEffect(() => {
    const resolvedTheme = theme === 'system'
      ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
      : theme
    document.documentElement.dataset.theme = resolvedTheme
    document.documentElement.dataset.themePreference = theme
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch (error) {
      console.error('Unable to save the theme preference.', error)
    }
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const updateSystemTheme = () => {
      if (theme === 'system') document.documentElement.dataset.theme = media.matches ? 'dark' : 'light'
    }
    media.addEventListener?.('change', updateSystemTheme)
    return () => media.removeEventListener?.('change', updateSystemTheme)
  }, [theme])

  useEffect(() => {
    document.documentElement.dataset.fontSize = fontSize
    try { window.localStorage.setItem(FONT_STORAGE_KEY, fontSize) } catch (error) { console.error('Unable to save font preference.', error) }
  }, [fontSize])

  useEffect(() => {
    if (['/', '/jelajahi'].includes(location.pathname)) { setGuestPreview(true); window.sessionStorage.setItem('bantuin.guest-mode', 'true') }
    else if (['/beranda', '/beranda/jelajahi', '/login', '/register'].includes(location.pathname)) { setGuestPreview(false); window.sessionStorage.removeItem('bantuin.guest-mode') }
  }, [location.pathname])

  useEffect(() => {
    const path = location.pathname
    let title = 'Bantuin'
    if (path === '/' || path === '/beranda') title = 'Beranda'
    else if (path.includes('jelajahi')) title = 'Jelajahi'
    else if (path.startsWith('/pekerjaan/')) title = 'Detail Pekerjaan'
    else if (path.startsWith('/pesan')) title = 'Pesan'
    else if (path === '/notifikasi') title = 'Notifikasi'
    else if (path === '/pekerjaan-saya') title = 'Pekerjaan Saya'
    else if (path === '/wallet') title = 'Wallet'
    else if (path.startsWith('/pengguna/')) title = 'Profil Pengguna'
    else if (path.startsWith('/profil/pengaturan')) title = 'Pengaturan Akun'
    else if (path.startsWith('/profil/kelengkapan')) title = 'Kelengkapan Profil'
    else if (path.startsWith('/profil/keamanan')) title = 'Keamanan Akun'
    else if (path.startsWith('/profil/notifikasi')) title = 'Preferensi Notifikasi'
    else if (path.startsWith('/profil/bantuan')) title = 'Pusat Bantuan'
    else if (path.startsWith('/riwayat-pekerjaan')) title = 'Riwayat Pekerjaan'
    else if (path.startsWith('/profil')) title = 'Profil'
    else if (path === '/login') title = 'Masuk'
    else if (path === '/register') title = 'Daftar'
    else if (path === '/admin') title = 'Admin'
    document.title = `${title} | Bantuin`
  }, [location.pathname])

  useEffect(() => {
    let previousScrollY = window.scrollY

    function handleScroll() {
      const currentScrollY = window.scrollY
      const scrollDifference = currentScrollY - previousScrollY

      if (showCreateModal || currentScrollY <= 16 || scrollDifference < -4) {
        setIsMobileTopBarVisible(true)
      } else if (scrollDifference > 4) {
        setIsMobileTopBarVisible(false)
      }

      previousScrollY = currentScrollY
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [showCreateModal])

  function handleLoginSuccess(user) {
  const normalizedUser = {
    ...user,
    fullName: user.name,
    major: user.program_studi ?? '',
    faculty: user.fakultas ?? '',
  }

  setCurrentUser(normalizedUser)
  setProfile(getProfileForUser(normalizedUser))
  setIsAuthenticated(true)
  setGuestPreview(false)

  window.sessionStorage.removeItem('bantuin.guest-mode')
}
  function switchDemoAccount(userId) {
    const nextUser = DEMO_USERS.find((user) => user.id === userId)
    if (!nextUser) {
      console.error(`Unknown demo account "${userId}".`)
      return
    }

    setCurrentUser(nextUser)
    setProfile(getProfileForUser(nextUser))
    setShowCreateModal(false)
    setEditingJob(null)
  }

  function submitJob(job) {
    if (editingJob) {
      updateJob(job)
    } else {
      createJob(job)
    }
    setShowCreateModal(false)
    setEditingJob(null)
  }

  function openCreateModal() {
    if (!(profile.fullName?.trim() && profile.nim?.trim() && profile.major?.trim() && profile.faculty?.trim() && profile.email?.trim())) { navigate('/profil/kelengkapan'); return }
    if (isAccountSuspended) { window.alert('Akun sedang ditangguhkan oleh Admin. Kamu belum dapat membuat pekerjaan.'); return }
    setEditingJob(null)
    setIsMobileTopBarVisible(true)
    setShowCreateModal(true)
  }

  function editJob(job) {
    if (isAccountSuspended) { window.alert('Akun sedang ditangguhkan oleh Admin. Kamu belum dapat mengubah pekerjaan.'); return }
    setEditingJob(job)
    setShowCreateModal(true)
  }

  const directChatCount = new Set(
    messages.map((message) => message.conversationId).filter((id) => String(id || '').startsWith('job-')),
  ).size
  const chatCount =
    applications.filter((application) =>
      isChatAvailable(
        application,
        jobs.find((job) => job.id === application.jobId),
        currentUser.id,
      ),
    ).length +
    Number(
      isChatAvailable(
        DEMO_CHAT_APPLICATION,
        DEMO_CHAT_JOB,
        currentUser.id,
      ),
    ) + directChatCount
  const isPublicPreview = guestPreview
  const activeAccount = adminUsers.find((user) => user.id === currentUser.id)
  const isAccountSuspended = activeAccount?.status === 'suspended'
  const visibleJobs = jobs.filter((job) => adminUsers.find((user) => user.id === job.ownerId)?.status !== 'suspended')
  const homePath = isPublicPreview ? '/' : '/beranda'
  const storageErrors = [
    jobsStorageError,
    applicationsStorageError,
    messagesStorageError,
  ].filter(Boolean)

  function handleHomeClick(event) {
    event.preventDefault()
    setIsMobileTopBarVisible(true)
    if (location.pathname !== homePath) {
      navigate(homePath)
    }
    window.requestAnimationFrame(() =>
      window.scrollTo({ top: 0, behavior: 'smooth' }),
    )
  }

  const isPublicRoute =
  location.pathname === '/' ||
  location.pathname === '/jelajahi' ||
  location.pathname.startsWith('/pekerjaan/') ||
  location.pathname.startsWith('/pengguna/')

  if (isAuthLoading && !isPublicRoute) {
    return (
      <div className="auth-session-loading" role="status" aria-live="polite">
        Memeriksa sesi akun...
      </div>
    )
  }
  if (location.pathname === '/admin') {
    if (!isAuthenticated) {
      return <Navigate to="/login" replace />
    }

    if (!currentUser.is_admin) {
      return <Navigate to="/beranda" replace />
    }

    return (
      <AdminDashboard
        jobs={jobs}
        setJobs={setJobs}
        applications={applications}
        users={adminUsers}
        setUsers={setAdminUsers}
      />
    )
  }

  if (
    ['/login', '/register', '/lupa-password'].includes(location.pathname)
  ) {
    return (
      <Routes>
        <Route
          path="/login"
          element={<Login onLogin={handleLoginSuccess} />}
        />
        <Route path="/register" element={<Register onRegister={() => { setProfile({ fullName: currentUser.fullName ?? currentUser.name ?? '', nim: '', major: '', faculty: '', email: currentUser.email ?? '' }); setShowProfileCompletion(true) }} />} />
        <Route path="/lupa-password" element={<ForgotPassword />} />
      </Routes>
    )
  }

  return (
    <div className="app-layout">
      <Sidebar
        onCreate={openCreateModal}
        onHomeClick={handleHomeClick}
        chatCount={chatCount}
        publicMode={isPublicPreview}
        currentUser={currentUser}
      />

      <main
        className={`main-content${isPublicPreview ? '' : ' mobile-app-content'}`}
      >
        {!isPublicPreview && (
          <div
            className={`mobile-top-bar${isMobileTopBarVisible ? '' : ' is-hidden'}`}
          >
            <strong className="mobile-top-brand">
              Bantu<span>in.</span>
            </strong>
            <NavLink
              to="/notifikasi"
              onClick={() => setIsMobileTopBarVisible(true)}
              className={({ isActive }) =>
                `mobile-top-action mobile-top-notifications${isActive ? ' active' : ''}`
              }
              aria-label={
                notifications.filter((item) => !item.readAt).length
                  ? `Notifikasi, ${notifications.filter((item) => !item.readAt).length} pemberitahuan belum dibaca`
                  : 'Notifikasi'
              }
              title="Notifikasi"
            >
              <i className="bi bi-bell" aria-hidden="true"></i>
              {notifications.some((item) => !item.readAt) && (
                <span className="mobile-notification-dot" aria-hidden="true"></span>
              )}
            </NavLink>
          </div>
        )}      
        {!isAuthenticated && (
          <div className="demo-account-toolbar">
            <div className="demo-account-info">
              <strong>Mode simulasi dua akun</strong>
              <span>Data dibagikan antar akun demo di browser ini.</span>
            </div>

            <label className="demo-account-selector">
              <span>Akun aktif</span>
              <select
                value={currentUser.id}
                onChange={(event) => switchDemoAccount(event.target.value)}
                aria-label="Pilih akun demo"
              >
                {DEMO_USERS.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}
        {storageErrors.map((error) => (
          <p className="demo-storage-warning" role="alert" key={error}>
            <i className="bi bi-exclamation-triangle"></i>
            {error}
          </p>
        ))}
        <AppRoutes
          isAuthenticated={isAuthenticated}
          isAuthLoading={isAuthLoading}
          jobs={visibleJobs}
          applications={applications}
          profile={profile}
          onSaveProfile={setProfile}
          notifications={notifications}
          onMarkNotificationRead={markNotificationRead}
          onDeleteNotification={deleteNotification}
          onDeleteAllNotifications={deleteAllNotifications}
          notificationPreferences={notificationPreferences}
          onPreferenceChange={updateNotificationPreference}
          messages={messages}
          currentUser={currentUser}
          theme={theme}
          onThemeChange={setTheme}
          fontSize={fontSize}
          onFontSizeChange={setFontSize}
          onApply={(jobId) => {
            if (isPublicPreview) { navigate('/login'); return }
            if (!(profile.fullName?.trim() && profile.nim?.trim() && profile.major?.trim() && profile.faculty?.trim() && profile.email?.trim())) { navigate('/profil/kelengkapan'); return }
            if (isAccountSuspended) { window.alert('Akun sedang ditangguhkan oleh Admin. Aktivitas ini tidak tersedia.'); return }
            applyToJob(jobId)
          }}
          onCancelApplication={cancelApplication}
          onAcceptApplication={acceptApplication}
          onSimulateJobPayment={simulateJobPayment}
          onSimulateJobPayout={simulateJobPayout}
          onRateApplication={rateTransaction}
          onRejectApplication={rejectApplication}
          onMarkComplete={markJobComplete}
          onConfirmCompletion={confirmCompletion}
          onEditJob={editJob}
          onCancelJob={cancelJob}
          onDeleteJob={deleteJob}
          onSendMessage={sendMessage}
          onMarkConversationRead={markConversationRead}
          isPublicPreview={isPublicPreview}
          profileIsComplete={Boolean(profile.fullName?.trim() && profile.nim?.trim() && profile.major?.trim() && profile.faculty?.trim() && profile.email?.trim())}
        />
      </main>

      {showProfileCompletion && (
        <ProfileCompletionModal
          profile={profile}
          onSave={(updatedProfile) => {
            setProfile(updatedProfile)
            setShowProfileCompletion(false)
            navigate('/beranda', { replace: true })
          }}
        />
      )}

      <RightSidebar
        jobs={visibleJobs}
        applications={applications}
        currentUserId={currentUser.id}
        publicMode={isPublicPreview}
      />
      {!isPublicPreview &&
        !location.pathname.startsWith('/pekerjaan/') &&
        !['/pesan', '/wallet'].some((path) => location.pathname === path || location.pathname.startsWith(`${path}/`)) &&
        !showCreateModal && (
          <button type="button" className="floating-create-button" onClick={openCreateModal}>
            <i className="bi bi-pencil-square" aria-hidden="true"></i>
            <span>Minta Bantuan</span>
          </button>
        )}

      <MobileNav
        chatCount={chatCount}
        publicMode={isPublicPreview}
        onHomeClick={handleHomeClick}
        onShowTopBar={() => setIsMobileTopBarVisible(true)}
      />

      {showCreateModal && (
        <CreatePostModal
          job={editingJob}
          currentUser={currentUser}
          onClose={() => {
            setShowCreateModal(false)
            setEditingJob(null)
          }}
          onSubmit={submitJob}
        />
      )}
    </div>
  )
}

export default App
