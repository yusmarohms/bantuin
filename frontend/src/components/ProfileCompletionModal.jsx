import { useMemo, useState } from 'react'
import '../styles/profile-completion-modal.css'

function ProfileCompletionModal({ profile, onSave }) {
  const [form, setForm] = useState({
    fullName: profile.fullName ?? '',
    nim: profile.nim ?? '',
    major: profile.major ?? '',
    faculty: profile.faculty ?? '',
    email: profile.email ?? '',
  })
  const fields = useMemo(() => [form.fullName, form.nim, form.major, form.faculty, form.email], [form])
  const completed = fields.filter((value) => String(value).trim()).length
  const progress = Math.round((completed / fields.length) * 100)

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  function submit(event) {
    event.preventDefault()
    if (completed !== fields.length) return
    onSave({ ...form, fullName: form.fullName.trim(), nim: form.nim.trim(), major: form.major.trim(), faculty: form.faculty.trim(), email: form.email.trim() })
  }

  return (
    <div className="profile-completion-backdrop">
      <section className="profile-completion-modal" role="dialog" aria-modal="true" aria-labelledby="profile-completion-title">
        <header className="profile-completion-header">
          <h2 id="profile-completion-title">Lengkapi Profil</h2>
          <span className="profile-completion-lock" aria-label="Wajib dilengkapi"><i className="bi bi-lock-fill" /></span>
        </header>
        <form onSubmit={submit}>
          <div className="profile-completion-body">
            <h3>Kenalan dulu, yuk!</h3>
            <p className="profile-completion-description">Lengkapi informasi profilmu sebelum mulai menggunakan BANTUIN.</p>
            <div className="profile-completion-progress">
              <div className="profile-completion-progress-label"><strong>Progress Profil</strong><strong>{progress}%</strong></div>
              <div className="profile-completion-progress-track"><span style={{ width: `${progress}%` }} /></div>
              <small>{completed} dari 5 informasi terisi</small>
            </div>
            <div className="profile-completion-fields">
              <label htmlFor="completion-fullName">Nama Lengkap</label>
              <input id="completion-fullName" name="fullName" value={form.fullName} onChange={updateField} placeholder="Masukkan nama lengkap" autoComplete="name" required />

              <label htmlFor="completion-nim">NIM</label>
              <input id="completion-nim" name="nim" value={form.nim} onChange={updateField} placeholder="Masukkan NIM" inputMode="numeric" required />

              <label htmlFor="completion-major">Program Studi</label>
              <input id="completion-major" name="major" value={form.major} onChange={updateField} placeholder="Contoh: Teknik Informatika" required />

              <label htmlFor="completion-faculty">Fakultas</label>
              <input id="completion-faculty" name="faculty" value={form.faculty} onChange={updateField} placeholder="Contoh: Fakultas Teknik" required />

              <label htmlFor="completion-email">Email Mahasiswa</label>
              <input id="completion-email" name="email" type="email" value={form.email} readOnly required />
              <small className="profile-completion-email-hint">Email berasal dari akun Google dan tidak dapat diubah.</small>
            </div>
          </div>
          <footer className="profile-completion-footer">
            <button type="submit" disabled={completed !== fields.length}>Simpan Profil dan Mulai</button>
            <small>Lengkapi semua informasi untuk melanjutkan.</small>
          </footer>
        </form>
      </section>
    </div>
  )
}

export default ProfileCompletionModal
