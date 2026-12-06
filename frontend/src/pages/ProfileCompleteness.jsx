import { Link } from 'react-router-dom'
import ProfileLayout from '../components/ProfileLayout'
import ProfileSectionContent from '../components/ProfileSectionContent'
import '../styles/feed.css'

function ProfileCompleteness({ user, profile }) {
  const profileFields = [
    { label: 'Nama lengkap', value: profile.fullName },
    { label: 'NIM', value: profile.nim },
    { label: 'Program studi', value: profile.major },
    { label: 'Fakultas', value: profile.faculty },
    { label: 'Email mahasiswa', value: profile.email },
  ]
  const completedFields = profileFields.filter((field) =>
    Boolean(String(field.value ?? '').trim()),
  ).length
  const completionPercentage = Math.round(
    (completedFields / profileFields.length) * 100,
  )

  return (
    <ProfileLayout
      user={user}
      profile={profile}
      pageTitle="Kelengkapan Profil"
      activeSection="completeness"
    >
      <ProfileSectionContent
        title="Lengkapi profil mahasiswa"
        description="Profil yang lengkap membantu pengguna lain mengenalmu dengan lebih baik."
      >
        <div
          className="profile-completion-meter"
          role="progressbar"
          aria-label="Kelengkapan profil"
          aria-valuemin="0"
          aria-valuemax="100"
          aria-valuenow={completionPercentage}
        >
          <div className="profile-completion-meter-label">
            <strong>{completionPercentage}% lengkap</strong>
            <span>
              {completedFields} dari {profileFields.length} informasi
            </span>
          </div>
          <div className="profile-completion-track">
            <span style={{ width: `${completionPercentage}%` }}></span>
          </div>
        </div>

        <ul className="profile-checklist">
          {profileFields.map((field) => {
            const isComplete = Boolean(String(field.value ?? '').trim())
            return (
              <li key={field.label}>
                <i
                  className={`bi ${isComplete ? 'bi-check-circle-fill' : 'bi-circle'}`}
                  aria-hidden="true"
                ></i>
                <span>{field.label}</span>
                <strong>{isComplete ? 'Terisi' : 'Belum diisi'}</strong>
              </li>
            )
          })}
        </ul>

        <Link className="profile-settings-link-button" to="/profil">
          <i className="bi bi-pencil"></i>
          Perbarui informasi profil
        </Link>
      </ProfileSectionContent>
    </ProfileLayout>
  )
}

export default ProfileCompleteness
