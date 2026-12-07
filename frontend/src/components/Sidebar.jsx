
import { useEffect, useRef, useState } from 'react'
import { logout as logoutApi } from '../services/api'
import { Link, NavLink } from 'react-router-dom'
import '../styles/sidebar.css'

function Sidebar({
  onHomeClick,
  chatCount,
  currentUser,
  publicMode = false,
}) {
  const [collapsed, setCollapsed] = useState(
    () =>
      window.localStorage.getItem('bantuin-sidebar-collapsed') === 'true',
  )
  const [accountMenuOpen, setAccountMenuOpen] = useState(false)
  const accountMenuRef = useRef(null)

  useEffect(() => {
    if (!accountMenuOpen) return undefined

    function handlePointerDown(event) {
      if (!accountMenuRef.current?.contains(event.target)) {
        setAccountMenuOpen(false)
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setAccountMenuOpen(false)
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [accountMenuOpen])

  const getLinkClass = ({ isActive }) =>
    `sidebar-link${isActive ? ' active' : ''}`

  const userName =
    currentUser?.fullName ||
    currentUser?.name ||
    'Pengguna Bantuin'

  const userInitial = userName.trim().charAt(0).toUpperCase() || 'U'
  const avatarUrl = currentUser?.avatar_url || currentUser?.avatarUrl || ''

  function toggleCollapsed() {
    setCollapsed((value) => {
      window.localStorage.setItem(
        'bantuin-sidebar-collapsed',
        String(!value),
      )

      return !value
    })
  }

  async function logout() {
    setAccountMenuOpen(false)

    try {
      await logoutApi()
    } catch (error) {
      console.error('Logout dari server gagal:', error)
    } finally {
      window.location.replace('/login')
    }
  }

  return (
    <aside className={`sidebar${collapsed ? ' is-collapsed' : ''}`}>
      <div className="sidebar-topline">
        <Link
          className="sidebar-brand"
          to={publicMode ? '/' : '/beranda'}
          onClick={onHomeClick}
          title="Bantuin"
        >
          <img src="/favicon.svg" alt="" />

          {!collapsed && (
            <span className="sidebar-brand-text">
              Bantu<span>in.</span>
            </span>
          )}
        </Link>

        <button
          className="sidebar-collapse-button"
          type="button"
          onClick={toggleCollapsed}
          aria-label={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
          title={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
        >
          <i
            className={`bi ${
              collapsed ? 'bi-chevron-right' : 'bi-chevron-left'
            }`}
          />
        </button>
      </div>

      <nav className="sidebar-menu" aria-label="Navigasi utama">
        <NavLink
          to={publicMode ? '/' : '/beranda'}
          end
          onClick={onHomeClick}
          className={getLinkClass}
          title="Beranda"
        >
          <i className="bi bi-house-door" />
          <span>Beranda</span>
        </NavLink>

        <NavLink
          to={publicMode ? '/jelajahi' : '/beranda/jelajahi'}
          className={getLinkClass}
          title="Jelajahi"
        >
          <i className="bi bi-search" />
          <span>Jelajahi</span>
        </NavLink>

        {!publicMode && (
          <>
            <NavLink
              to="/pesan"
              className={getLinkClass}
              title="Pesan"
            >
              <i className="bi bi-chat-dots" />
              <span>Pesan</span>
              <span
                className={`nav-count-badge${
                  chatCount ? ' has-conversations' : ''
                }`}
              >
                {chatCount > 99 ? '99+' : chatCount}
              </span>
            </NavLink>

            <NavLink
              to="/notifikasi"
              className={getLinkClass}
              title="Notifikasi"
            >
              <i className="bi bi-bell" />
              <span>Notifikasi</span>
            </NavLink>

            <NavLink
              to="/pekerjaan-saya"
              className={getLinkClass}
              title="Pekerjaan Saya"
            >
              <i className="bi bi-briefcase" />
              <span>Pekerjaan Saya</span>
            </NavLink>

            <NavLink
              to="/wallet"
              className={getLinkClass}
              title="Wallet"
            >
              <i className="bi bi-wallet2" />
              <span>Wallet</span>
            </NavLink>
          </>
        )}
      </nav>

      {publicMode ? (
        <div className="sidebar-public-actions">
          <Link className="sidebar-public-login" to="/login">
            Masuk
          </Link>

          <Link className="create-job-button" to="/register">
            <i className="bi bi-person-plus" />
            Daftar
          </Link>
        </div>
      ) : (
        <div className="sidebar-user-wrap" ref={accountMenuRef}>
          <div className="sidebar-user">
            <Link
              to="/profil"
              className="user-profile-link"
              title="Buka profil"
            >
              <span className="user-avatar">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={`Foto profil ${userName}`}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      borderRadius: '50%',
                      display: 'block',
                    }}
                  />
                ) : (
                  userInitial
                )}
              </span>
            </Link>

            {!collapsed && (
              <Link
                to="/profil"
                className="user-info"
                title="Buka profil"
              >
                <strong>{userName}</strong>
                <span>Mahasiswa UNESA</span>
              </Link>
            )}

            <button
              className="sidebar-user-menu-button"
              type="button"
              aria-label="Menu akun"
              aria-expanded={accountMenuOpen}
              onClick={() => setAccountMenuOpen((open) => !open)}
              title="Menu akun"
            >
              <i className="bi bi-three-dots" />
            </button>
          </div>

          {accountMenuOpen && (
            <div className="sidebar-account-menu">
              <Link
                to="/profil"
                onClick={() => setAccountMenuOpen(false)}
              >
                <i className="bi bi-person" />
                Lihat akun
              </Link>

              <Link
                to="/profil/pengaturan"
                onClick={() => setAccountMenuOpen(false)}
              >
                <i className="bi bi-gear" />
                Pengaturan akun
              </Link>

              <button type="button" onClick={logout}>
                <i className="bi bi-box-arrow-right" />
                Keluar
              </button>
            </div>
          )}
        </div>
      )}
    </aside>
  )
}

export default Sidebar
