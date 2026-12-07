
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import { login as loginApi } from '../services/api'

function Login({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const navigate = useNavigate()
  const location = useLocation()

  const emailVerified =
    new URLSearchParams(location.search).get('verified') === '1'
  console.log('URL:', location.pathname + location.search)
  console.log('Email verified:', emailVerified)
  async function handleSubmit(event) {
    event.preventDefault()

    setError('')
    setLoading(true)

    try {
      const result = await loginApi(email, password)

      onLogin(result.user)

      navigate(location.state?.from?.pathname || '/beranda', {
        replace: true,
      })
    } catch (err) {
      setError(
        err.errors?.email?.[0] ||
        err.message ||
        'Login gagal. Silakan coba lagi.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Masuk"
      description="Masuk menggunakan akun mahasiswa UNESA."
      switchText="Belum punya akun?"
      switchLink="/register"
      switchLabel="Daftar sekarang"
    >
      {emailVerified && (
        <p className="auth-notice" role="status">
          Email berhasil diverifikasi. Silakan masuk ke akun Bantuin.
        </p>
      )}

      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="auth-field">
          <label htmlFor="login-email">Email</label>
          <input
            id="login-email"
            type="email"
            name="email"
            placeholder="Masukkan email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            required
          />
        </div>

        <div className="auth-field">
          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            type="password"
            name="password"
            placeholder="Masukkan password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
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
          className="auth-google-button"
          disabled={loading}
        >
          {loading ? 'Sedang masuk...' : 'Masuk'}
        </button>

        <p className="auth-notice" role="note">
          Gunakan email dan password yang sudah terdaftar.
        </p>
      </form>

      <div className="auth-divider">
        <span>atau</span>
      </div>

      <Link className="auth-secondary-button" to="/">
        Jelajahi sebagai tamu
      </Link>
    </AuthLayout>
  )
}

export default Login
