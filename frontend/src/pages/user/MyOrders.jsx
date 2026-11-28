import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../../services/api';

function formatAddress(address) {
  return `${address.street}, ${address.city}, ${address.state} - ${address.pincode}`;
}

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [cartItems, setCartItems] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        const ordersResponse = await api.get('/user/orders');
        setOrders(ordersResponse.data);

        const addressesResponse = await api.get('/user/addresses');
        setAddresses(addressesResponse.data);

        const cartResponse = await api.get('/user/cart');
        setCartItems(cartResponse.data.items);
      } catch (err) {
        if (err.response?.status !== 404) {
          setError(getErrorMessage(err));
        }
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  async function handlePlaceOrder() {
    setPlacing(true);
    setError('');
    setSuccess('');

    try {
      const response = await api.post(`/user/orders/${selectedAddressId}`);
      setOrders([...orders, response.data]);
      setCartItems([]);
      setSuccess(`Order #${response.data.id} placed successfully.`);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setPlacing(false);
    }
  }

  const cartTotal = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const sortedOrders = [...orders].sort((a, b) => b.id - a.id);

  if (loading) {
    return (
      <div className="text-center my-5">
        <div className="spinner-border text-primary"></div>
      </div>
    );
  }

  return (
    <>
      <h3 className="mb-4">
        <i className="bi bi-bag-check me-2"></i>
        My Orders
      </h3>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <h5 className="card-title mb-3">
            <i className="bi bi-bag-plus me-2"></i>
            Place Order
          </h5>

          {cartItems.length === 0 && (
            <p className="text-muted mb-0">
              Your cart is empty. <Link to="/user/products">Browse products</Link> to place an order.
            </p>
          )}

          {cartItems.length > 0 && (
            <p>
              {cartItems.length} item(s) in your cart. Total: <strong>₹{cartTotal.toFixed(2)}</strong>
              <Link to="/user/cart" className="ms-2">View cart</Link>
            </p>
          )}

          {cartItems.length > 0 && addresses.length === 0 && (
            <p className="text-muted mb-0">
              Please <Link to="/user/addresses">add a delivery address</Link> before placing an order.
            </p>
          )}

          {cartItems.length > 0 && addresses.length > 0 && (
            <div className="row g-2">
              <div className="col-md-8">
                <select
                  className="form-select"
                  value={selectedAddressId}
                  onChange={(e) => setSelectedAddressId(e.target.value)}
                >
                  <option value="">Select delivery address</option>
                  {addresses.map((address) => (
                    <option key={address.id} value={address.id}>{formatAddress(address)}</option>
                  ))}
                </select>
              </div>
              <div className="col-md-4">
                <button
                  className="btn btn-success w-100"
                  onClick={handlePlaceOrder}
                  disabled={!selectedAddressId || placing}
                >
                  {placing ? 'Placing order...' : 'Place Order'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <h5 className="mb-3">
        <i className="bi bi-clock-history me-2"></i>
        Order History
      </h5>

      {sortedOrders.length === 0 && <p className="text-muted">You have not placed any orders yet.</p>}

      {sortedOrders.map((order) => (
        <div className="card shadow-sm mb-3" key={order.id}>
          <div className="card-header bg-white d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div>
              <strong>Order #{order.id}</strong>
              <span className="text-muted small ms-2">{new Date(order.orderDate).toLocaleString()}</span>
            </div>
            <span className="badge bg-primary">{order.status}</span>
          </div>
          <div className="card-body">
            <div className="table-responsive">
              <table className="table table-sm">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Quantity</th>
                    <th>Unit Price</th>
                    <th className="text-end">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item) => (
                    <tr key={item.id}>
                      <td>{item.productName}</td>
                      <td>{item.quantity}</td>
                      <td>₹{item.unitPrice.toFixed(2)}</td>
                      <td className="text-end">₹{(item.unitPrice * item.quantity).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="d-flex flex-wrap justify-content-between gap-2">
              <small className="text-muted">
                <i className="bi bi-geo-alt me-1"></i>
                {formatAddress(order.address)}
              </small>
              <strong>Total: ₹{order.totalAmount.toFixed(2)}</strong>
            </div>
          </div>
        </div>
      ))}
    </>
  );
}

export default MyOrders;
