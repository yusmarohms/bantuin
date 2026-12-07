
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import AccountSecurity from '../pages/AccountSecurity'
import AccountSettings from '../pages/AccountSettings'
import Beranda from '../pages/Beranda'
import Explore from '../pages/Explore'
import JobDetail from '../pages/JobDetail'
import Messages from '../pages/Messages'
import MyJobs from '../pages/MyJobs'
import NotificationPreferences from '../pages/NotificationPreferences'
import Notifications from '../pages/Notifications'
import Profile from '../pages/Profile'
import PublicUserProfile from '../pages/PublicUserProfile'
import ProfileCompleteness from '../pages/ProfileCompleteness'
import ProfileHelp from '../pages/ProfileHelp'
import PublicHome from '../pages/PublicHome'
import WorkHistory from '../pages/WorkHistory'
import Wallet from '../pages/Wallet'

function AppRoutes(props) {
  const {
    jobs,
    applications,
    profile,
    onSaveProfile,
    notifications,
    onMarkNotificationRead,
    onDeleteNotification,
    onDeleteAllNotifications,
    notificationPreferences,
    onPreferenceChange,
    messages,
    currentUser,
    theme,
    onThemeChange,
    fontSize,
    onFontSizeChange,
    onApply,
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
    onSendMessage,
    onMarkConversationRead,
    isPublicPreview,
    profileIsComplete,
    isAuthenticated,
    isAuthLoading,
  } = props

  const location = useLocation()

  const requireAuthentication = (element) => {
    if (isAuthLoading) {
      return (
        <div className="auth-session-loading" role="status">
          Memeriksa sesi akun...
        </div>
      )
    }

    if (!isAuthenticated) {
      return <Navigate to="/login" replace state={{ from: location }} />
    }

    return element
  }

  const protectedPage = (element) => {
    if (isPublicPreview) {
      return <Navigate to="/login" replace />
    }

    return requireAuthentication(
      !profileIsComplete
        ? <Navigate to="/profil/kelengkapan" replace />
        : element,
    )
  }

  const completenessPage = (element) =>
    isPublicPreview
      ? <Navigate to="/login" replace />
      : requireAuthentication(element)

  return (
    <Routes>
      <Route
        path="/"
        element={
          <PublicHome
            jobs={jobs}
            currentUserId={currentUser.id}
          />
        }
      />

      <Route
        path="/beranda"
        element={protectedPage(
          <Beranda
            jobs={jobs}
            applications={applications}
            currentUserId={currentUser.id}
            onApply={onApply}
          />,
        )}
      />

      <Route
        path="/jelajahi"
        element={
          <Explore
            jobs={jobs}
            applications={applications}
            currentUserId={currentUser.id}
            onApply={onApply}
            isPublicPreview={isPublicPreview}
          />
        }
      />

      <Route
        path="/beranda/jelajahi"
        element={protectedPage(
          <Explore
            jobs={jobs}
            applications={applications}
            currentUserId={currentUser.id}
            onApply={onApply}
          />,
        )}
      />

      <Route
        path="/pekerjaan/:jobId"
        element={
          <JobDetail
            jobs={jobs}
            applications={applications}
            currentUserId={currentUser.id}
            currentUser={currentUser}
            onApply={onApply}
            isPublicPreview={isPublicPreview}
          />
        }
      />

      <Route
        path="/pengguna/:userId"
        element={
          <PublicUserProfile
            jobs={jobs}
            applications={applications}
            currentUser={currentUser}
          />
        }
      />

      <Route
        path="/wallet"
        element={protectedPage(
          <Wallet
            jobs={jobs}
            applications={applications}
            currentUser={currentUser}
          />,
        )}
      />

      <Route
        path="/pesan"
        element={protectedPage(
          <Messages
            jobs={jobs}
            applications={applications}
            currentUserId={currentUser.id}
            messages={messages}
            onSendMessage={onSendMessage}
            onMarkConversationRead={onMarkConversationRead}
          />,
        )}
      />

      <Route
        path="/pesan/:applicationId"
        element={protectedPage(
          <Messages
            jobs={jobs}
            applications={applications}
            currentUserId={currentUser.id}
            messages={messages}
            onSendMessage={onSendMessage}
            onMarkConversationRead={onMarkConversationRead}
          />,
        )}
      />

      <Route
        path="/notifikasi"
        element={protectedPage(
          <Notifications
            notifications={notifications}
            currentUserId={currentUser.id}
            onMarkRead={onMarkNotificationRead}
            onDelete={onDeleteNotification}
            onDeleteAll={onDeleteAllNotifications}
          />,
        )}
      />

      <Route
        path="/pekerjaan-saya"
        element={protectedPage(
          <MyJobs
            jobs={jobs}
            applications={applications}
            currentUserId={currentUser.id}
            onCancelApplication={onCancelApplication}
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
          />,
        )}
      />

      <Route
        path="/profil"
        element={
          isPublicPreview ? (
            <Navigate to="/login" replace />
          ) : (
            requireAuthentication(
              <Profile
                user={currentUser}
                profile={profile}
                onSaveProfile={onSaveProfile}
                jobs={jobs}
                applications={applications}
              />,
            )
          )
        }
      />

      <Route
        path="/profil/kelengkapan"
        element={completenessPage(
          <ProfileCompleteness
            user={currentUser}
            profile={profile}
            onSaveProfile={onSaveProfile}
          />,
        )}
      />

      <Route
        path="/profil/pengaturan"
        element={protectedPage(
          <AccountSettings
            user={currentUser}
            profile={profile}
            theme={theme}
            onThemeChange={onThemeChange}
            fontSize={fontSize}
            onFontSizeChange={onFontSizeChange}
          />,
        )}
      />

      <Route
        path="/profil/keamanan"
        element={protectedPage(
          <AccountSecurity
            user={currentUser}
            profile={profile}
          />,
        )}
      />

      <Route
        path="/profil/notifikasi"
        element={protectedPage(
          <NotificationPreferences
            user={currentUser}
            profile={profile}
            preferences={notificationPreferences}
            onPreferenceChange={onPreferenceChange}
          />,
        )}
      />

      <Route
        path="/profil/bantuan"
        element={protectedPage(
          <ProfileHelp
            user={currentUser}
            profile={profile}
          />,
        )}
      />

      <Route
        path="/riwayat-pekerjaan"
        element={protectedPage(
          <WorkHistory
            user={currentUser}
            profile={profile}
            jobs={jobs}
            applications={applications.filter(
              (application) => application.applicantId === currentUser.id,
            )}
          />,
        )}
      />
    </Routes>
  )
}

export default AppRoutes
