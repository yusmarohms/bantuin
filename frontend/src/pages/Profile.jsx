
import { useEffect, useRef, useState } from 'react'
import ProfileLayout from '../components/ProfileLayout'
import { updateProfile, updateProfilePhoto } from '../services/api'
import '../styles/feed.css'

function Profile({ user, profile, onSaveProfile, jobs = [], applications = [] }) {
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [draft, setDraft] = useState(profile)
  const [avatarUrl, setAvatarUrl] = useState(
    profile?.avatarUrl || user?.avatar_url || '',
  )

  const fileInputRef = useRef(null)

  useEffect(() => {
    setDraft(profile)
    setAvatarUrl(profile?.avatarUrl || user?.avatar_url || '')
  }, [profile, user?.avatar_url])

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

  const createdJobCount = jobs.filter(
    (job) => job.ownerId === user.id,
  ).length

  function startEditing() {
    setDraft(profile)
    setErrorMessage('')
    setSuccessMessage('')
    setIsEditing(true)
  }

  function cancelEditing() {
    setDraft(profile)
    setErrorMessage('')
    setIsEditing(false)
  }

  async function saveProfile(event) {
    event.preventDefault()

    setErrorMessage('')
    setSuccessMessage('')
    setIsSaving(true)

    try {
      const result = await updateProfile({
        name: draft.fullName.trim(),
        nim: draft.nim.trim(),
        program_studi: draft.major.trim(),
        fakultas: draft.faculty.trim(),
      })

      const updatedProfile = {
        fullName: result.user.name ?? '',
        nim: result.user.nim ?? '',
        major: result.user.program_studi ?? '',
        faculty: result.user.fakultas ?? '',
        email: result.user.email ?? '',
        avatarUrl: result.user.avatar_url ?? avatarUrl,
      }

      onSaveProfile(updatedProfile)
      setDraft(updatedProfile)
      setAvatarUrl(updatedProfile.avatarUrl)
      setIsEditing(false)
      setSuccessMessage(result.message || 'Profil berhasil diperbarui.')
    } catch (error) {
      const validationErrors = error.errors
        ? Object.values(error.errors).flat().join(' ')
        : ''

      setErrorMessage(
        validationErrors || error.message || 'Profil gagal diperbarui.',
      )
    } finally {
      setIsSaving(false)
    }
  }

  async function handlePhotoChange(event) {
    const file = event.target.files?.[0]

    if (!file) return

    setErrorMessage('')
    setSuccessMessage('')

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']

    if (!allowedTypes.includes(file.type)) {
      setErrorMessage('Pilih foto berformat JPG, PNG, atau WEBP.')
      event.target.value = ''
      return
    }

    if (file.size > 2 * 1024 * 1024) {
      setErrorMessage('Ukuran foto maksimal 2 MB.')
      event.target.value = ''
      return
    }

    setIsUploading(true)

    try {
      const result = await updateProfilePhoto(file)
      const newAvatarUrl = result.user.avatar_url || ''

      setAvatarUrl(newAvatarUrl)

      onSaveProfile({
        ...profile,
        avatarUrl: newAvatarUrl,
      })

      setSuccessMessage(
        result.message || 'Foto profil berhasil diperbarui.',
      )
    } catch (error) {
      const validationErrors = error.errors
        ? Object.values(error.errors).flat().join(' ')
        : ''

      setErrorMessage(
        validationErrors || error.message || 'Foto profil gagal diunggah.',
      )
    } finally {
      setIsUploading(false)

      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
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
      avatarUrl={avatarUrl}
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

      <section className="profile-photo-section">
        <div className="profile-photo-preview">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt="Foto profil"
              className="profile-photo-image"
            />
          ) : (
            <span>
              {(profile.fullName || user.name || 'U')
                .trim()
                .charAt(0)
                .toUpperCase()}
            </span>
          )}
        </div>

        <div className="profile-photo-details">
          <strong>Foto Profil</strong>
          <p>Format JPG, PNG, atau WEBP. Maksimal 2 MB.</p>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handlePhotoChange}
            hidden
          />

          <button
            type="button"
            className="profile-edit-button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
          >
            <i className="bi bi-camera"></i>
            {isUploading ? 'Mengunggah...' : 'Ubah Foto'}
          </button>
        </div>
      </section>

      {successMessage && (
        <p role="status" style={{ color: 'green', marginBottom: '16px' }}>
          {successMessage}
        </p>
      )}

      {errorMessage && (
        <p role="alert" style={{ color: 'red', marginBottom: '16px' }}>
          {errorMessage}
        </p>
      )}

      <form className="profile-form" onSubmit={saveProfile}>
        <div className="profile-form-grid">
          <label>
            <span>Nama Lengkap</span>
            <input
              type="text"
              value={isEditing ? draft.fullName : profile.fullName}
              onChange={(event) =>
                updateDraft('fullName', event.target.value)
              }
              disabled={!isEditing || isSaving}
              required
            />
          </label>

          <label>
            <span>NIM</span>
            <input
              type="text"
              value={isEditing ? draft.nim : profile.nim}
              onChange={(event) =>
                updateDraft('nim', event.target.value)
              }
              disabled={!isEditing || isSaving}
              required
            />
          </label>

          <label>
            <span>Program Studi</span>
            <input
              type="text"
              value={isEditing ? draft.major : profile.major}
              onChange={(event) =>
                updateDraft('major', event.target.value)
              }
              disabled={!isEditing || isSaving}
              required
            />
          </label>

          <label>
            <span>Fakultas</span>
            <input
              type="text"
              value={isEditing ? draft.faculty : profile.faculty}
              onChange={(event) =>
                updateDraft('faculty', event.target.value)
              }
              disabled={!isEditing || isSaving}
              required
            />
          </label>

          <label className="profile-email-field">
            <span>Email UNESA</span>
            <input
              type="email"
              value={profile.email}
              disabled
              readOnly
            />
          </label>
        </div>

        <p className="profile-email-note">
          Email institusi digunakan sebagai identitas akun dan tidak dapat
          diubah melalui halaman profil.
        </p>

        {isEditing && (
          <div className="profile-form-actions">
            <button
              type="button"
              className="profile-cancel-button"
              onClick={cancelEditing}
              disabled={isSaving}
            >
              Batal
            </button>

            <button
              type="submit"
              className="profile-save-button"
              disabled={isSaving}
            >
              {isSaving ? 'Menyimpan...' : 'Simpan'}
            </button>
          </div>
        )}
      </form>

      <section
        className="profile-activity"
        aria-labelledby="profile-activity-title"
      >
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
