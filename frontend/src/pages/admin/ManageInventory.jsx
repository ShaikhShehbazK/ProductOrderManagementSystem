import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../../services/api';

function ManageInventory() {
  const [inventory, setInventory] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [newProductId, setNewProductId] = useState('');
  const [newQuantity, setNewQuantity] = useState('');
  const [adding, setAdding] = useState(false);

  const [editingProductId, setEditingProductId] = useState(null);
  const [editQuantity, setEditQuantity] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const inventoryResponse = await api.get('/admin/inventory');
        setInventory(inventoryResponse.data);

        const productsResponse = await api.get('/admin/products');
        setProducts(productsResponse.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const productsWithoutInventory = products.filter(
    (product) => !inventory.some((item) => item.product.id === product.id)
  );

  function clearMessages() {
    setError('');
    setSuccess('');
  }

  async function handleAdd(event) {
    event.preventDefault();
    clearMessages();
    setAdding(true);

    try {
      const response = await api.post('/admin/inventory', {
        productId: Number(newProductId),
        quantity: Number(newQuantity),
      });
      setInventory([...inventory, response.data]);
      setNewProductId('');
      setNewQuantity('');
      setSuccess(`Inventory added for ${response.data.product.name}.`);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setAdding(false);
    }
  }

  function startEdit(item) {
    clearMessages();
    setEditingProductId(item.product.id);
    setEditQuantity(item.quantity);
  }

  async function handleUpdate(event, productId) {
    event.preventDefault();
    clearMessages();
    setUpdating(true);

    try {
      const response = await api.put(`/admin/inventory/${productId}?quantity=${editQuantity}`);
      setInventory(inventory.map((item) => (item.product.id === productId ? response.data : item)));
      setEditingProductId(null);
      setSuccess(`Stock updated for ${response.data.product.name}.`);
    } catch (err) {
      setError(getErrorMessage(err));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setUpdating(false);
    }
  }

  return (
    <>
      <h3 className="mb-4">
        <i className="bi bi-clipboard-data me-2"></i>
        Manage Inventory
      </h3>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="row g-4">
        <div className="col-lg-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5 className="card-title mb-3">Add Inventory</h5>
              <form onSubmit={handleAdd}>
                <div className="mb-3">
                  <label htmlFor="productId" className="form-label">Product</label>
                  <select
                    id="productId"
                    className="form-select"
                    value={newProductId}
                    onChange={(e) => setNewProductId(e.target.value)}
                    required
                  >
                    <option value="">Select product</option>
                    {productsWithoutInventory.map((product) => (
                      <option key={product.id} value={product.id}>{product.name}</option>
                    ))}
                  </select>
                  {!loading && productsWithoutInventory.length === 0 && (
                    <div className="form-text">Every product already has an inventory record.</div>
                  )}
                </div>

                <div className="mb-3">
                  <label htmlFor="quantity" className="form-label">Quantity</label>
                  <input
                    type="number"
                    id="quantity"
                    className="form-control"
                    value={newQuantity}
                    onChange={(e) => setNewQuantity(e.target.value)}
                    min="0"
                    max="2147483647"
                    step="1"
                    required
                  />
                </div>

                <button type="submit" className="btn btn-primary w-100" disabled={adding}>
                  {adding ? 'Adding...' : 'Add Inventory'}
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-lg-8">
          {loading && (
            <div className="text-center my-5">
              <div className="spinner-border text-primary"></div>
            </div>
          )}

          {!loading && inventory.length === 0 && (
            <div className="text-center text-muted py-5">
              <i className="bi bi-clipboard-x fs-1"></i>
              <p className="mt-2">No inventory records yet.</p>
            </div>
          )}

          {!loading && inventory.length > 0 && (
            <div className="card shadow-sm">
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Product</th>
                      <th>Category</th>
                      <th>Stock</th>
                      <th>Quantity</th>
                      <th className="text-end">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inventory.map((item) => (
                      <tr key={item.id}>
                        <td>
                          {item.product.name}
                          {!item.product.enabled && <span className="badge bg-secondary ms-2">Disabled</span>}
                        </td>
                        <td>{item.product.category.name}</td>
                        <td>
                          {item.quantity === 0 ? (
                            <span className="badge bg-danger">Out of stock</span>
                          ) : (
                            <span className="badge bg-success">In stock</span>
                          )}
                        </td>
                        <td>
                          {editingProductId === item.product.id ? (
                            <form className="d-flex gap-1" onSubmit={(e) => handleUpdate(e, item.product.id)}>
                              <input
                                type="number"
                                className="form-control form-control-sm"
                                style={{ width: '90px' }}
                                value={editQuantity}
                                onChange={(e) => setEditQuantity(e.target.value)}
                                min="0"
                                max="2147483647"
                                step="1"
                                required
                              />
                              <button type="submit" className="btn btn-sm btn-success" disabled={updating} title="Save">
                                <i className="bi bi-check-lg"></i>
                              </button>
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-secondary"
                                onClick={() => setEditingProductId(null)}
                                title="Cancel"
                              >
                                <i className="bi bi-x-lg"></i>
                              </button>
                            </form>
                          ) : (
                            <span className="fw-semibold">{item.quantity}</span>
                          )}
                        </td>
                        <td className="text-end">
                          {editingProductId !== item.product.id && (
                            <button className="btn btn-sm btn-outline-primary" onClick={() => startEdit(item)}>
                              <i className="bi bi-pencil me-1"></i>
                              Update
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default ManageInventory;
