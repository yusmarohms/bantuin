
import { Link } from 'react-router-dom'
import '../styles/profile-activity.css'
import '../styles/profile-layout.css'
import '../styles/profile-settings.css'

function ProfileLayout({
  user,
  profile,
  avatarUrl,
  pageTitle,
  activeSection,
  children,
}) {
  const fullName = profile?.fullName ?? user.fullName ?? user.name
  const nim = profile?.nim ?? user.nim
  const major = profile?.major ?? user.major
  const resolvedAvatarUrl =
    avatarUrl || profile?.avatarUrl || user.avatar_url || ''

  const profileMenuItems = [
    {
      id: 'profile',
      label: 'Informasi Pribadi',
      icon: 'bi-person',
      to: '/profil',
    },
    {
      id: 'history',
      label: 'Riwayat Pekerjaan',
      icon: 'bi-clock-history',
      to: '/riwayat-pekerjaan',
    },
    {
      id: 'completeness',
      label: 'Kelengkapan Profil',
      icon: 'bi-person-check',
      to: '/profil/kelengkapan',
    },
    {
      id: 'settings',
      label: 'Pengaturan Akun',
      icon: 'bi-gear',
      to: '/profil/pengaturan',
    },
    {
      id: 'security',
      label: 'Keamanan Akun',
      icon: 'bi-shield-lock',
      to: '/profil/keamanan',
    },
    {
      id: 'notifications',
      label: 'Preferensi Notifikasi',
      icon: 'bi-bell',
      to: '/profil/notifikasi',
    },
    {
      id: 'help',
      label: 'Pusat Bantuan',
      icon: 'bi-question-circle',
      to: '/profil/bantuan',
    },
  ]

  return (
    <div className="profile-page">
      <header className="profile-page-header">
        <h2>{pageTitle}</h2>
      </header>

      <div className="profile-layout">
        <aside className="profile-side-card" aria-label="Informasi profil">
          <div className="profile-identity">
            <div className="profile-avatar-large">
              {resolvedAvatarUrl ? (
                <img
                  src={resolvedAvatarUrl}
                  alt={`Foto profil ${fullName}`}
                  className="profile-avatar-image"
                />
              ) : (
                (fullName || 'U').trim().charAt(0).toUpperCase()
              )}
            </div>

            <h3>{fullName}</h3>
            <p>{nim || 'NIM belum diisi'}</p>

            {major && <p>{major}</p>}

            <span className="profile-verification">
              <i className="bi bi-patch-check-fill"></i>
              Akun Mahasiswa
            </span>
          </div>

          <nav className="profile-menu" aria-label="Menu profil">
            <span className="profile-menu-label">Profil</span>

            {profileMenuItems.slice(0, 2).map((item) => (
              <Link
                className={`profile-menu-item${activeSection === item.id ? ' active' : ''}`}
                to={item.to}
                aria-current={activeSection === item.id ? 'page' : undefined}
                key={item.id}
              >
                <i className={`bi ${item.icon}`}></i>
                <span>{item.label}</span>
              </Link>
            ))}

            <span className="profile-menu-label">Akun & dukungan</span>

            {profileMenuItems.slice(2).map((item) => (
              <Link
                className={`profile-menu-item${activeSection === item.id ? ' active' : ''}`}
                to={item.to}
                aria-current={activeSection === item.id ? 'page' : undefined}
                key={item.id}
              >
                <i className={`bi ${item.icon}`}></i>
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
        </aside>

        <section className="profile-information-card">
          {children}
        </section>
      </div>
    </div>
  )
}

export default ProfileLayout
