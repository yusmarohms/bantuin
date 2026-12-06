import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'

function Register({ onRegister }) {
 const [notice,setNotice]=useState('')
 const navigate=useNavigate()
 function continueDemo(){setNotice('Mode demo: pendaftaran Google belum terhubung ke OAuth. Lengkapi profil demo sebelum menggunakan fitur anggota.');onRegister?.();navigate('/profil/kelengkapan', { replace: true })}
 return <AuthLayout title="Daftar" description="Bergabung menggunakan akun mahasiswa UNESA." switchText="Sudah punya akun?" switchLink="/login" switchLabel="Masuk"><div className="auth-form"><p className="auth-field-hint">Gunakan akun Google dengan email kampus UNESA. Akun dengan domain lain nantinya akan ditolak oleh backend.</p><button type="button" className="auth-google-button" onClick={continueDemo}><i className="bi bi-google"/> Daftar dengan Google (demo)</button>{notice&&<p className="auth-notice" role="status">{notice}</p>}</div></AuthLayout>
}
export default Register
