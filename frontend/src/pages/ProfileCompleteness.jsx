
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ProfileLayout from '../components/ProfileLayout'
import { updateProfile } from '../services/api'
import '../styles/feed.css'

function ProfileCompleteness({ user, profile, onSaveProfile }) {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    fullName: profile.fullName || '',
    nim: profile.nim || '',
    major: profile.major || '',
    faculty: profile.faculty || '',
  })

  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  function handleChange(event) {
    const { name, value } = event.target

    setForm((current) => ({
      ...current,
      [name]: value,
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setErrorMessage('')

    if (
      !form.fullName.trim() ||
      !form.nim.trim() ||
      !form.major.trim() ||
      !form.faculty.trim()
    ) {
      setErrorMessage('Semua informasi wajib diisi sebelum melanjutkan.')
      return
    }

    setIsSaving(true)

    try {
      const result = await updateProfile({
        name: form.fullName.trim(),
        nim: form.nim.trim(),
        program_studi: form.major.trim(),
        fakultas: form.faculty.trim(),
      })

      const updatedProfile = {
        fullName: result.user.name || '',
        nim: result.user.nim || '',
        major: result.user.program_studi || '',
        faculty: result.user.fakultas || '',
        email: result.user.email || profile.email || '',
      }

      onSaveProfile(updatedProfile)

      navigate('/beranda', { replace: true })
    } catch (error) {
      const validationErrors = error.errors
        ? Object.values(error.errors).flat().join(' ')
        : ''

      setErrorMessage(
        validationErrors ||
          error.message ||
          'Profil gagal disimpan. Silakan coba kembali.',
      )
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <ProfileLayout
      user={user}
      profile={profile}
      pageTitle="Lengkapi Profil"
      activeSection="completeness"
    >
      <div className="profile-information-header">
        <div>
          <h3>Lengkapi Data Diri</h3>
          <p>
            Lengkapi informasi mahasiswa sebelum mulai menggunakan
            fitur utama Bantuin.
          </p>
        </div>
      </div>

      <div className="profile-completion-notice">
        <i className="bi bi-info-circle"></i>
        <span>
          Nama lengkap, NIM, program studi, dan fakultas wajib diisi.
          Foto profil bersifat opsional dan dapat ditambahkan nanti.
        </span>
      </div>

      <form className="profile-form" onSubmit={handleSubmit}>
        <div className="profile-form-grid">
          <label>
            <span>Nama Lengkap *</span>
            <input
              type="text"
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
              placeholder="Masukkan nama lengkap"
              maxLength={255}
              required
              disabled={isSaving}
            />
          </label>

          <label>
            <span>NIM *</span>
            <input
              type="text"
              name="nim"
              value={form.nim}
              onChange={handleChange}
              placeholder="Masukkan NIM"
              maxLength={30}
              required
              disabled={isSaving}
            />
          </label>

          <label>
            <span>Program Studi *</span>
            <input
              type="text"
              name="major"
              value={form.major}
              onChange={handleChange}
              placeholder="Contoh: Teknik Informatika"
              maxLength={255}
              required
              disabled={isSaving}
            />
          </label>

          <label>
            <span>Fakultas *</span>
            <input
              type="text"
              name="faculty"
              value={form.faculty}
              onChange={handleChange}
              placeholder="Contoh: Fakultas Teknik"
              maxLength={255}
              required
              disabled={isSaving}
            />
          </label>

          <label className="profile-email-field">
            <span>Email Mahasiswa</span>
            <input
              type="email"
              value={profile.email || user.email || ''}
              readOnly
              disabled
            />
          </label>
        </div>

        <p className="profile-email-note">
          Email mengikuti akun yang digunakan saat registrasi dan
          tidak perlu diisi ulang.
        </p>

        {errorMessage && (
          <p role="alert" style={{ color: 'red', marginTop: '16px' }}>
            {errorMessage}
          </p>
        )}

        <div className="profile-form-actions">
          <button
            type="submit"
            className="profile-save-button"
            disabled={isSaving}
          >
            {isSaving ? 'Menyimpan...' : 'Simpan dan Lanjutkan'}
          </button>
        </div>
      </form>
    </ProfileLayout>
  )
}

export default ProfileCompleteness
