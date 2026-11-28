import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth, getDashboardPath } from '../context/AuthContext';

const linksByRole = {
  USER: [
    { to: '/user/products', label: 'Products' },
    { to: '/user/cart', label: 'Cart' },
    { to: '/user/addresses', label: 'Addresses' },
    { to: '/user/orders', label: 'My Orders' },
  ],
  ADMIN: [
    { to: '/admin/products', label: 'Products' },
    { to: '/admin/inventory', label: 'Inventory' },
  ],
  SUPER_ADMIN: [
    { to: '/super-admin/categories', label: 'Categories' },
    { to: '/super-admin/users', label: 'Users' },
    { to: '/super-admin/orders', label: 'Orders' },
  ],
};

function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
      <div className="container">
        <Link className="navbar-brand" to="/">
          <i className="bi bi-box-seam me-2"></i>
          Product Management
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNavbar"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="mainNavbar">
          {user ? (
            <>
              <ul className="navbar-nav me-auto">
                <li className="nav-item">
                  <NavLink className="nav-link" to={getDashboardPath(user.role)}>Dashboard</NavLink>
                </li>
                {linksByRole[user.role].map((link) => (
                  <li className="nav-item" key={link.to}>
                    <NavLink className="nav-link" to={link.to}>{link.label}</NavLink>
                  </li>
                ))}
              </ul>

              <span className="navbar-text me-3">
                <i className="bi bi-person-circle me-1"></i>
                {user.email}
                <span className="badge bg-secondary ms-2">{user.role}</span>
              </span>
              <button className="btn btn-outline-light btn-sm" onClick={handleLogout}>
                <i className="bi bi-box-arrow-right me-1"></i>
                Logout
              </button>
            </>
          ) : (
            <ul className="navbar-nav ms-auto">
              <li className="nav-item">
                <NavLink className="nav-link" to="/login">Login</NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link" to="/register">Register</NavLink>
              </li>
            </ul>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
