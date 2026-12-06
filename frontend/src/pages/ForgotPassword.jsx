import { useState } from 'react'
import AuthLayout from '../components/AuthLayout'
import {
  UNIVERSITY_EMAIL_PATTERN,
  UNIVERSITY_EMAIL_TITLE,
} from '../utils/authValidation'

function ForgotPassword() {
  const [notice, setNotice] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    setNotice(
      'Permintaan valid, tetapi email pemulihan belum dapat dikirim karena aplikasi belum terhubung ke backend.',
    )
  }

  return (
    <AuthLayout
      title="Lupa kata sandi?"
      switchText="Ingat kata sandi?"
      switchLink="/login"
      switchLabel="Kembali masuk"
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <label>
          <span>Email mahasiswa UNESA</span>
          <input
            autoComplete="email"
            name="email"
            type="email"
            placeholder="nama@mhs.unesa.ac.id"
            pattern={UNIVERSITY_EMAIL_PATTERN}
            required
            title={UNIVERSITY_EMAIL_TITLE}
          />
        </label>

        <button type="submit" className="auth-submit-button">
          Kirim tautan pemulihan
        </button>
      </form>

      {notice && (
        <p className="auth-notice" role="status" aria-live="polite">
          <i className="bi bi-info-circle"></i>
          {notice}
        </p>
      )}
    </AuthLayout>
  )
}

export default ForgotPassword
