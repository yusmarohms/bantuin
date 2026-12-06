import { Link } from 'react-router-dom'
import ProfileLayout from '../components/ProfileLayout'
import ProfileSectionContent from '../components/ProfileSectionContent'
import '../styles/feed.css'

function ProfileHelp({ user, profile }) {
  return (
    <ProfileLayout
      user={user}
      profile={profile}
      pageTitle="Pusat Bantuan"
      activeSection="help"
    >
      <ProfileSectionContent
        title="Pertanyaan yang sering diajukan"
        description="Panduan singkat menggunakan Bantuin."
      >
        <div className="profile-help-list">
          <details>
            <summary>Bagaimana cara mengajukan bantuan?</summary>
            <p>
              Buka Beranda atau Jelajahi, pilih pekerjaan yang tersedia, lalu
              kirim pengajuan. Pengajuanmu dapat dipantau di{' '}
              <Link to="/pekerjaan-saya">Pekerjaan Saya</Link>.
            </p>
          </details>
          <details>
            <summary>Di mana saya bisa melihat pekerjaan yang selesai?</summary>
            <p>
              Buka <Link to="/riwayat-pekerjaan">Riwayat Pekerjaan</Link>. Hanya
              pekerjaan yang sudah dikonfirmasi selesai yang tercatat.
            </p>
          </details>
          <details>
            <summary>Apakah perubahan data tersimpan permanen?</summary>
            <p>
              Belum. Aplikasi saat ini menggunakan data demo lokal yang tersedia
              selama sesi berjalan.
            </p>
          </details>
        </div>
      </ProfileSectionContent>
    </ProfileLayout>
  )
}

export default ProfileHelp
