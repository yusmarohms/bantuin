import { Link } from 'react-router-dom'
import ProfileLayout from '../components/ProfileLayout'
import ProfileSectionContent from '../components/ProfileSectionContent'
import '../styles/feed.css'

function AccountSettings({ user, profile, theme, onThemeChange, fontSize = 'medium', onFontSizeChange }) {
  return (
    <ProfileLayout
      user={user}
      profile={profile}
      pageTitle="Pengaturan Akun"
      activeSection="settings"
    >
      <ProfileSectionContent
        title="Informasi akun"
        description="Identitas akun yang digunakan di Bantuin."
      >
        <dl className="profile-account-details">
          <div>
            <dt>Jenis akun</dt>
            <dd>Mahasiswa</dd>
          </div>
          <div>
            <dt>Email akun</dt>
            <dd>{profile.email || 'Belum diisi'}</dd>
          </div>
          <div>
            <dt>NIM</dt>
            <dd>{profile.nim || 'Belum diisi'}</dd>
          </div>
        </dl>
        <p className="profile-settings-note">
          Data akun saat ini menggunakan mode demo. Untuk mengubah nama,
          fakultas, program studi, atau email, gunakan Informasi Pribadi.
        </p>
        <Link className="profile-settings-link-button" to="/profil">
          Buka Informasi Pribadi
        </Link>
      </ProfileSectionContent>
      <ProfileSectionContent
        title="Tampilan"
        description="Sesuaikan tema dan ukuran tulisan Bantuin dengan preferensimu."
      >
        <div className="profile-notification-options">
          <div className="profile-notification-option theme-setting-option">
            <span>
              <strong>Tema aplikasi</strong>
              <small>Terang, gelap, atau mengikuti pengaturan perangkat.</small>
            </span>
            <select className="appearance-select" value={theme} onChange={(event) => onThemeChange(event.target.value)} aria-label="Tema aplikasi">
              <option value="light">Terang</option>
              <option value="dark">Gelap</option>
              <option value="system">Ikuti Sistem</option>
            </select>
          </div>
          <div className="profile-notification-option font-size-setting-option">
            <span>
              <strong>Ukuran teks</strong>
              <small>Atur ukuran tulisan di seluruh halaman.</small>
            </span>
            <div className="font-size-options" role="group" aria-label="Ukuran teks">
              {[['small', 'Kecil'], ['medium', 'Sedang'], ['large', 'Besar']].map(([value, label]) => (
                <button key={value} type="button" className={fontSize === value ? 'active' : ''} aria-pressed={fontSize === value} onClick={() => onFontSizeChange?.(value)}>{label}</button>
              ))}
            </div>
          </div>
        </div>
      </ProfileSectionContent>
    </ProfileLayout>
  )
}

export default AccountSettings
