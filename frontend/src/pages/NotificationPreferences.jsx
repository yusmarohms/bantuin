import ProfileLayout from '../components/ProfileLayout'
import ProfileSectionContent from '../components/ProfileSectionContent'
import '../styles/feed.css'

function NotificationPreferences({
  user,
  profile,
  preferences,
  onPreferenceChange,
}) {
  return (
    <ProfileLayout
      user={user}
      profile={profile}
      pageTitle="Preferensi Notifikasi"
      activeSection="notifications"
    >
      <ProfileSectionContent
        title="Atur notifikasi aktivitas"
        description="Pilih jenis pembaruan yang ingin dicatat sebagai notifikasi."
      >
        <div className="profile-notification-options">
          <label className="profile-notification-option">
            <span>
              <strong>Pembaruan pekerjaan</strong>
              <small>
                Pekerjaan baru, perubahan, pembatalan, dan penghapusan.
              </small>
            </span>
            <input
              type="checkbox"
              checked={preferences.jobUpdates}
              onChange={(event) =>
                onPreferenceChange('jobUpdates', event.target.checked)
              }
            />
          </label>
          <label className="profile-notification-option">
            <span>
              <strong>Status pengajuan</strong>
              <small>
                Pengajuan diterima, ditolak, dibatalkan, atau diselesaikan.
              </small>
            </span>
            <input
              type="checkbox"
              checked={preferences.applicationUpdates}
              onChange={(event) =>
                onPreferenceChange('applicationUpdates', event.target.checked)
              }
            />
          </label>
        </div>
        <p className="profile-settings-note">
          Preferensi memengaruhi notifikasi baru selama sesi demo. Pengaturan
          akan kembali ke kondisi awal saat aplikasi dibuka ulang.
        </p>
      </ProfileSectionContent>
    </ProfileLayout>
  )
}

export default NotificationPreferences
