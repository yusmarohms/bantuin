import { useState } from 'react'

function AdminUsers({ users, onStatusChange }) {
  const [query, setQuery] = useState('')
  const normalizedQuery = query.trim().toLocaleLowerCase('id')
  const filteredUsers = users.filter((user) =>
    [user.name, user.email, user.id]
      .join(' ')
      .toLocaleLowerCase('id')
      .includes(normalizedQuery),
  )

  return (
    <section className="admin-panel-card">
      <div className="admin-panel-heading">
        <div>
          <h3>Pengelolaan Pengguna</h3>
          <p>Tinjau status akun pada data demo ini.</p>
        </div>
        <label className="admin-search">
          <i className="bi bi-search" aria-hidden="true"></i>
          <span className="visually-hidden">Cari pengguna</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari nama atau email"
          />
        </label>
      </div>

      <div className="admin-table-scroll">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Pengguna</th>
              <th>ID akun</th>
              <th>Peran</th>
              <th>Status</th>
              <th>Aksi demo</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((user) => (
              <tr key={user.id}>
                <td>
                  <strong>{user.name}</strong>
                  <small>{user.email}</small>
                </td>
                <td>{user.accountCode || user.id}</td>
                <td>{user.role}</td>
                <td>
                  <span className={`admin-status admin-status-${user.status}`}>
                    {user.status === 'active'
                      ? 'Aktif'
                      : 'Ditangguhkan'}
                  </span>
                </td>
                <td>
                  <button
                    type="button"
                    className="admin-table-action"
                    onClick={() =>
                      onStatusChange(
                        user.id,
                        user.status === 'active' ? 'suspended' : 'active',
                      )
                    }
                  >
                    {user.status === 'suspended' ? 'Aktifkan' : 'Tangguhkan'}
                  </button>
                </td>
              </tr>
            ))}
            {!filteredUsers.length && (
              <tr>
                <td className="admin-table-empty" colSpan={5}>
                  Pengguna tidak ditemukan.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default AdminUsers
