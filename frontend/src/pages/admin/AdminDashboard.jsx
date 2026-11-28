import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api, { getErrorMessage } from '../../services/api';

const adminLinks = [
  { to: '/admin/products', icon: 'bi-box-seam', title: 'Manage Products', text: 'Add, edit, delete and enable products' },
  { to: '/admin/inventory', icon: 'bi-clipboard-data', title: 'Manage Inventory', text: 'Add stock and update quantities' },
  { to: '/user/dashboard', icon: 'bi-shop', title: 'Customer Area', text: 'Shop, manage cart, addresses and orders' },
];

function AdminDashboard() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        const productsResponse = await api.get('/admin/products');
        setProducts(productsResponse.data);

        const inventoryResponse = await api.get('/admin/inventory');
        setInventory(inventoryResponse.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const disabledCount = products.filter((product) => !product.enabled).length;
  const outOfStockCount = inventory.filter((item) => item.quantity === 0).length;
  const withoutInventoryCount = products.filter(
    (product) => !inventory.some((item) => item.product.id === product.id)
  ).length;

  const stats = [
    { label: 'Total Products', value: products.length, icon: 'bi-box-seam', color: 'primary' },
    { label: 'Disabled Products', value: disabledCount, icon: 'bi-eye-slash', color: 'secondary' },
    { label: 'Out of Stock', value: outOfStockCount, icon: 'bi-exclamation-triangle', color: 'danger' },
    { label: 'Without Inventory', value: withoutInventoryCount, icon: 'bi-question-circle', color: 'warning' },
  ];

  return (
    <>
      <h3>Admin Dashboard</h3>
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

      <div className="row g-3">
        {adminLinks.map((card) => (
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
    </>
  );
}

export default AdminDashboard;
