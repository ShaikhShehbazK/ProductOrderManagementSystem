import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const dashboardCards = [
  { to: '/user/products', icon: 'bi-shop', title: 'Products', text: 'Browse available products' },
  { to: '/user/cart', icon: 'bi-cart3', title: 'My Cart', text: 'View and update your cart' },
  { to: '/user/addresses', icon: 'bi-geo-alt', title: 'Addresses', text: 'Manage delivery addresses' },
  { to: '/user/orders', icon: 'bi-bag-check', title: 'My Orders', text: 'Place orders and view history' },
];

function UserDashboard() {
  const { user } = useAuth();

  return (
    <>
      <h3>Welcome!</h3>
      <p className="text-muted mb-4">Logged in as {user.email}</p>

      <div className="row g-3">
        {dashboardCards.map((card) => (
          <div className="col-sm-6 col-lg-3" key={card.to}>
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

export default UserDashboard;
