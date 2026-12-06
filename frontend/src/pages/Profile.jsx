import { useState } from 'react'
import ProfileLayout from '../components/ProfileLayout'
import '../styles/feed.css'

function Profile({ user, profile, onSaveProfile, jobs = [], applications = [] }) {
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(profile)
  const myApplications = applications.filter(
    (application) => application.applicantId === user.id,
  )
  const completedWorkCount = myApplications.filter(
    (application) => application.status === 'completed',
  ).length
  const activeApplicationCount = myApplications.filter((application) =>
    ['pending', 'accepted', 'awaiting_confirmation'].includes(
      application.status,
    ),
  ).length
  const createdJobCount = jobs.filter((job) => job.ownerId === user.id).length

  function startEditing() {
    setDraft(profile)
    setIsEditing(true)
  }

  function cancelEditing() {
    setDraft(profile)
    setIsEditing(false)
  }

  function saveProfile(event) {
    event.preventDefault()
    onSaveProfile(draft)
    setIsEditing(false)
  }

  function updateDraft(field, value) {
    setDraft((currentDraft) => ({
      ...currentDraft,
      [field]: value,
    }))
  }

  return (
    <ProfileLayout
      user={user}
      profile={profile}
      pageTitle="Profil Saya"
      activeSection="profile"
    >
      <div className="profile-information-header">
        <div>
          <h3>Informasi Pribadi</h3>
          <p>Informasi identitas akun mahasiswa.</p>
        </div>
        {!isEditing && (
          <button
            type="button"
            className="profile-edit-button"
            onClick={startEditing}
          >
            <i className="bi bi-pencil"></i>
            Edit Profil
          </button>
        )}
      </div>

      <form className="profile-form" onSubmit={saveProfile}>
        <div className="profile-form-grid">
          <label>
            <span>Nama Lengkap</span>
            <input
              type="text"
              value={isEditing ? draft.fullName : profile.fullName}
              onChange={(event) => updateDraft('fullName', event.target.value)}
              disabled={!isEditing}
              required
            />
          </label>

          <label>
            <span>NIM</span>
            <input
              type="text"
              value={isEditing ? draft.nim : profile.nim}
              onChange={(event) => updateDraft('nim', event.target.value)}
              disabled={!isEditing}
              required
            />
          </label>

          <label>
            <span>Program Studi</span>
            <input
              type="text"
              value={isEditing ? draft.major : profile.major}
              onChange={(event) => updateDraft('major', event.target.value)}
              disabled={!isEditing}
              required
            />
          </label>

          <label>
            <span>Fakultas</span>
            <input
              type="text"
              value={isEditing ? draft.faculty : profile.faculty}
              onChange={(event) => updateDraft('faculty', event.target.value)}
              disabled={!isEditing}
              required
            />
          </label>

          <label className="profile-email-field">
            <span>Email UNESA</span>
            <input
              type="email"
              value={isEditing ? draft.email : profile.email}
              onChange={(event) => updateDraft('email', event.target.value)}
              disabled={!isEditing}
              pattern=".+@mhs\.unesa\.ac\.id"
              required
            />
          </label>
        </div>

        <p className="profile-email-note">
          Email institusi digunakan sebagai identitas akun.
        </p>

        {isEditing && (
          <div className="profile-form-actions">
            <button
              type="button"
              className="profile-cancel-button"
              onClick={cancelEditing}
            >
              Batal
            </button>
            <button type="submit" className="profile-save-button">
              Simpan
            </button>
          </div>
        )}
      </form>

      <section className="profile-activity" aria-labelledby="profile-activity-title">
        <div className="profile-activity-heading">
          <h3 id="profile-activity-title">Ringkasan Aktivitas</h3>
          <p>Aktivitas akunmu di Bantuin.</p>
        </div>
        <div className="profile-activity-grid">
          <article className="profile-activity-card">
            <i className="bi bi-check2-circle"></i>
            <strong>{completedWorkCount}</strong>
            <span>Pekerjaan selesai</span>
          </article>
          <article className="profile-activity-card">
            <i className="bi bi-send"></i>
            <strong>{activeApplicationCount}</strong>
            <span>Pengajuan aktif</span>
          </article>
          <article className="profile-activity-card">
            <i className="bi bi-briefcase"></i>
            <strong>{createdJobCount}</strong>
            <span>Pekerjaan dibuat</span>
          </article>
        </div>
      </section>
    </ProfileLayout>
  )
}

export default Profile
