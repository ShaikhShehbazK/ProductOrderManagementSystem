import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api, { getErrorMessage } from '../../services/api';

const mainLinks = [
  { to: '/super-admin/categories', icon: 'bi-tags', title: 'Manage Categories', text: 'Add, edit and delete categories' },
  { to: '/super-admin/users', icon: 'bi-people', title: 'Manage Users', text: 'View users and change their roles' },
  { to: '/super-admin/orders', icon: 'bi-receipt', title: 'All Orders', text: 'View orders from all customers' },
];

const otherLinks = [
  { to: '/admin/products', icon: 'bi-box-seam', title: 'Manage Products' },
  { to: '/admin/inventory', icon: 'bi-clipboard-data', title: 'Manage Inventory' },
  { to: '/user/dashboard', icon: 'bi-shop', title: 'Customer Area' },
];

function SuperAdminDashboard() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        const usersResponse = await api.get('/super-admin/users');
        setUsers(usersResponse.data);

        const categoriesResponse = await api.get('/super-admin/categories');
        setCategories(categoriesResponse.data);

        const ordersResponse = await api.get('/super-admin/orders');
        setOrders(ordersResponse.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const totalSales = orders.reduce((sum, order) => sum + order.totalAmount, 0);

  const stats = [
    { label: 'Total Users', value: users.length, icon: 'bi-people', color: 'primary' },
    { label: 'Categories', value: categories.length, icon: 'bi-tags', color: 'info' },
    { label: 'Total Orders', value: orders.length, icon: 'bi-receipt', color: 'success' },
    { label: 'Total Sales', value: `₹${totalSales.toFixed(2)}`, icon: 'bi-currency-rupee', color: 'warning' },
  ];

  return (
    <>
      <h3>Super Admin Dashboard</h3>
      <p className="text-muted mb-4">Logged in as {user.email}</p>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading && (
        <div className="text-center my-4">
          <div className="spinner-border text-primary"></div>
        </div>
      )}

      {!loading && !error && (
        <div className="row g-3 mb-4">
          {stats.map((stat) => (
            <div className="col-6 col-lg-3" key={stat.label}>
              <div className="card h-100 shadow-sm">
                <div className="card-body d-flex align-items-center">
                  <i className={`bi ${stat.icon} fs-2 text-${stat.color} me-3`}></i>
                  <div>
                    <div className="fs-4 fw-bold">{stat.value}</div>
                    <div className="text-muted small">{stat.label}</div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="row g-3 mb-4">
        {mainLinks.map((card) => (
          <div className="col-md-4" key={card.to}>
            <Link to={card.to} className="card h-100 shadow-sm text-decoration-none text-dark">
              <div className="card-body text-center py-4">
                <i className={`bi ${card.icon} fs-1 text-primary`}></i>
                <h5 className="mt-3">{card.title}</h5>
                <p className="text-muted small mb-0">{card.text}</p>
              </div>
            </Link>
          </div>
        ))}
      </div>

      <h6 className="text-muted mb-3">Admin and Customer Areas</h6>
      <div className="row g-3">
        {otherLinks.map((link) => (
          <div className="col-md-4" key={link.to}>
            <Link to={link.to} className="card shadow-sm text-decoration-none text-dark">
              <div className="card-body d-flex align-items-center">
                <i className={`bi ${link.icon} fs-4 text-secondary me-3`}></i>
                <span className="fw-semibold">{link.title}</span>
              </div>
            </Link>
          </div>
        ))}
      </div>
    </>
  );
}

export default SuperAdminDashboard;
