import { Link } from 'react-router-dom'
import ProfileLayout from '../components/ProfileLayout'
import ProfileSectionContent from '../components/ProfileSectionContent'
import '../styles/feed.css'

function AccountSecurity({ user, profile }) {
  return (
    <ProfileLayout
      user={user}
      profile={profile}
      pageTitle="Keamanan Akun"
      activeSection="security"
    >
      <ProfileSectionContent
        title="Jaga keamanan akunmu"
        description="Gunakan email mahasiswa milikmu dan jangan bagikan kata sandi kepada orang lain."
      >
        <div className="profile-security-notice" role="status">
          <i className="bi bi-shield-lock"></i>
          <div>
            <strong>Pengelolaan keamanan belum terhubung ke server</strong>
            <p>
              Fitur ini berjalan dalam mode demo, jadi kata sandi dan sesi akun
              belum dapat diubah dari halaman ini.
            </p>
          </div>
        </div>
        <Link className="profile-settings-link-button" to="/lupa-password">
          <i className="bi bi-key"></i>
          Buka pemulihan kata sandi
        </Link>
      </ProfileSectionContent>
    </ProfileLayout>
  )
}

export default AccountSecurity
