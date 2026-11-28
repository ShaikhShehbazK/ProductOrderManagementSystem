import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../../services/api';

function formatAddress(address) {
  return `${address.street}, ${address.city}, ${address.state} - ${address.pincode}`;
}

function AllOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadOrders() {
      try {
        const response = await api.get('/super-admin/orders');
        setOrders(response.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }
    loadOrders();
  }, []);

  const sortedOrders = [...orders].sort((a, b) => b.id - a.id);
  const totalSales = orders.reduce((sum, order) => sum + order.totalAmount, 0);

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <h3 className="mb-0">
          <i className="bi bi-receipt me-2"></i>
          All Orders
        </h3>
        {!loading && orders.length > 0 && (
          <span className="text-muted">
            {orders.length} orders · Total sales <strong>₹{totalSales.toFixed(2)}</strong>
          </span>
        )}
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading && (
        <div className="text-center my-5">
          <div className="spinner-border text-primary"></div>
        </div>
      )}

      {!loading && !error && orders.length === 0 && (
        <div className="text-center text-muted py-5">
          <i className="bi bi-receipt fs-1"></i>
          <p className="mt-2">No orders have been placed yet.</p>
        </div>
      )}

      {!loading && orders.length > 0 && (
        <div className="card shadow-sm">
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Products</th>
                  <th>Delivery Address</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {sortedOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="text-nowrap">
                      <div className="fw-semibold">#{order.id}</div>
                      <small className="text-muted">{new Date(order.orderDate).toLocaleString()}</small>
                    </td>
                    <td>
                      <div>{order.user.name}</div>
                      <small className="text-muted">{order.user.email}</small>
                    </td>
                    <td>
                      {order.items.map((item) => (
                        <div className="small" key={item.id}>
                          {item.productName} × {item.quantity}
                          <span className="text-muted"> (₹{item.unitPrice.toFixed(2)} each)</span>
                        </div>
                      ))}
                    </td>
                    <td>
                      <small>{formatAddress(order.address)}</small>
                    </td>
                    <td className="fw-semibold text-nowrap">₹{order.totalAmount.toFixed(2)}</td>
                    <td>
                      <span className="badge bg-primary">{order.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}

export default AllOrders;
