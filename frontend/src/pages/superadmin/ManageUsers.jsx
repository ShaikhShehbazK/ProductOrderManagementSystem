import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api, { getErrorMessage } from '../../services/api';

const roles = [
  { id: 1, name: 'USER' },
  { id: 2, name: 'ADMIN' },
  { id: 3, name: 'SUPER_ADMIN' },
];

const roleBadgeColors = {
  USER: 'bg-secondary',
  ADMIN: 'bg-primary',
  SUPER_ADMIN: 'bg-danger',
};

function ManageUsers() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    async function loadUsers() {
      try {
        const response = await api.get('/super-admin/users');
        setUsers(response.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }
    loadUsers();
  }, []);

  function isCurrentUser(user) {
    return user.email.toLowerCase() === currentUser.email.toLowerCase();
  }

  async function handleRoleChange(user, roleId) {
    const newRole = roles.find((role) => role.id === roleId);
    if (!window.confirm(`Change ${user.name}'s role to ${newRole.name}?`)) {
      return;
    }

    setError('');
    setSuccess('');
    setUpdatingId(user.id);

    try {
      await api.put(`/super-admin/users/${user.id}/role/${roleId}`);
      setUsers(users.map((u) => (u.id === user.id ? { ...u, role: newRole } : u)));
      setSuccess(`${user.name}'s role changed to ${newRole.name}.`);
    } catch (err) {
      setError(getErrorMessage(err));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <>
      <h3 className="mb-4">
        <i className="bi bi-people me-2"></i>
        Manage Users
      </h3>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {loading && (
        <div className="text-center my-5">
          <div className="spinner-border text-primary"></div>
        </div>
      )}

      {!loading && users.length === 0 && (
        <div className="text-center text-muted py-5">
          <i className="bi bi-person-x fs-1"></i>
          <p className="mt-2">No users found.</p>
        </div>
      )}

      {!loading && users.length > 0 && (
        <div className="card shadow-sm">
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Current Role</th>
                  <th>Change Role</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>
                      {user.name}
                      {isCurrentUser(user) && <span className="badge bg-dark ms-2">You</span>}
                    </td>
                    <td>{user.email}</td>
                    <td>
                      <span className={`badge ${roleBadgeColors[user.role.name]}`}>{user.role.name}</span>
                    </td>
                    <td>
                      <select
                        className="form-select form-select-sm"
                        style={{ minWidth: '150px' }}
                        value={user.role.id}
                        onChange={(e) => handleRoleChange(user, Number(e.target.value))}
                        disabled={isCurrentUser(user) || updatingId === user.id}
                        title={isCurrentUser(user) ? 'You cannot change your own role' : ''}
                      >
                        {roles.map((role) => (
                          <option key={role.id} value={role.id}>{role.name}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <p className="text-muted small mt-3">
        A role change applies to the backend immediately. The user should log out and log in again to see their new
        dashboard.
      </p>
    </>
  );
}

export default ManageUsers;
