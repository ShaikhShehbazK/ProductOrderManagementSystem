import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../../services/api';

function Cart() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadCart() {
      try {
        const response = await api.get('/user/cart');
        setItems(response.data.items);
      } catch (err) {
        if (err.response?.status !== 404) {
          setError(getErrorMessage(err));
        }
      } finally {
        setLoading(false);
      }
    }
    loadCart();
  }, []);

  async function updateQuantity(productId, quantity) {
    setUpdating(true);
    setError('');

    try {
      await api.put(`/user/cart/${productId}?quantity=${quantity}`);
      setItems(items.map((item) => (item.product.id === productId ? { ...item, quantity } : item)));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUpdating(false);
    }
  }

  async function removeItem(productId) {
    setUpdating(true);
    setError('');

    try {
      await api.delete(`/user/cart/${productId}`);
      setItems(items.filter((item) => item.product.id !== productId));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUpdating(false);
    }
  }

  const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <>
      <h3 className="mb-4">
        <i className="bi bi-cart3 me-2"></i>
        My Cart
      </h3>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading && (
        <div className="text-center my-5">
          <div className="spinner-border text-primary"></div>
        </div>
      )}

      {!loading && items.length === 0 && (
        <div className="text-center py-5">
          <i className="bi bi-cart-x fs-1 text-muted"></i>
          <p className="text-muted mt-2">Your cart is empty.</p>
          <Link to="/user/products" className="btn btn-primary">Browse Products</Link>
        </div>
      )}

      {!loading && items.length > 0 && (
        <div className="card shadow-sm">
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Quantity</th>
                  <th>Subtotal</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.product.name}</td>
                    <td>₹{item.product.price.toFixed(2)}</td>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <button
                          className="btn btn-sm btn-outline-secondary"
                          onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                          disabled={updating || item.quantity === 1}
                        >
                          <i className="bi bi-dash"></i>
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          className="btn btn-sm btn-outline-secondary"
                          onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                          disabled={updating}
                        >
                          <i className="bi bi-plus"></i>
                        </button>
                      </div>
                    </td>
                    <td>₹{(item.product.price * item.quantity).toFixed(2)}</td>
                    <td className="text-end">
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => removeItem(item.product.id)}
                        disabled={updating}
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="card-footer bg-white d-flex flex-wrap justify-content-between align-items-center gap-2">
            <h5 className="mb-0">Total: ₹{total.toFixed(2)}</h5>
            <div className="d-flex gap-2">
              <Link to="/user/products" className="btn btn-outline-secondary">Continue Shopping</Link>
              <Link to="/user/orders" className="btn btn-success">Proceed to Checkout</Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Cart;
