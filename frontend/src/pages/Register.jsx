
import { useState } from 'react'
import AuthLayout from '../components/AuthLayout'
import {
  register as registerApi,
  resendVerificationEmail,
} from '../services/api'

function Register() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [registered, setRegistered] = useState(false)
  const [resendMessage, setResendMessage] = useState('')
  const [resendLoading, setResendLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      await registerApi({
        name,
        email: email.trim().toLowerCase(),
        password,
        password_confirmation: passwordConfirmation,
      })

      setRegistered(true)
    } catch (err) {
      const firstError = Object.values(err.errors || {})[0]?.[0]
      setError(
        firstError || err.message || 'Pendaftaran gagal. Silakan coba lagi.'
      )
    } finally {
      setLoading(false)
    }
  }

  async function handleResend() {
    setResendMessage('')
    setResendLoading(true)

    try {
      const result = await resendVerificationEmail(
        email.trim().toLowerCase()
      )
      setResendMessage(result.message)
    } catch (err) {
      setResendMessage(
        err.message || 'Email verifikasi belum dapat dikirim.'
      )
    } finally {
      setResendLoading(false)
    }
  }

  return (
    <AuthLayout
      title={registered ? 'Cek Email Kampus' : 'Daftar'}
      description={
        registered
          ? 'Satu langkah lagi untuk mengaktifkan akun Bantuin.'
          : 'Buat akun menggunakan email mahasiswa UNESA.'
      }
      switchText="Sudah punya akun?"
      switchLink="/login"
      switchLabel="Masuk"
    >
      {registered ? (
        <div className="auth-form">
          <p className="auth-notice" role="status">
            Pendaftaran berhasil untuk <strong>{email}</strong>.
            Silakan ikuti petunjuk verifikasi email.
          </p>

          <button
            type="button"
            className="auth-submit-button"
            onClick={handleResend}
            disabled={resendLoading}
          >
            {resendLoading
              ? 'Mengirim ulang...'
              : 'Kirim ulang email verifikasi'}
          </button>

          {resendMessage && (
            <p className="auth-notice" role="status">
              {resendMessage}
            </p>
          )}
        </div>
      ) : (
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="register-name">Nama lengkap</label>
            <input
              id="register-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Masukkan nama lengkap"
              autoComplete="name"
              maxLength={255}
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="register-email">Email mahasiswa</label>
            <input
              id="register-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="nama@mhs.unesa.ac.id"
              autoComplete="email"
              required
            />
            <p className="auth-field-hint">
              Gunakan email dengan domain @mhs.unesa.ac.id.
            </p>
          </div>

          <div className="auth-field">
            <label htmlFor="register-password">Password</label>
            <input
              id="register-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Minimal 8 karakter"
              autoComplete="new-password"
              minLength={8}
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="register-password-confirmation">
              Konfirmasi password
            </label>
            <input
              id="register-password-confirmation"
              type="password"
              value={passwordConfirmation}
              onChange={(event) =>
                setPasswordConfirmation(event.target.value)
              }
              placeholder="Ulangi password"
              autoComplete="new-password"
              minLength={8}
              required
            />
          </div>

          {error && (
            <p className="auth-notice" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="auth-submit-button"
            disabled={loading}
          >
            {loading ? 'Mendaftarkan akun...' : 'Daftar'}
          </button>
        </form>
      )}
    </AuthLayout>
  )
}

export default Register
