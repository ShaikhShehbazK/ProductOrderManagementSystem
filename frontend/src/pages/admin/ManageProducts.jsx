import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api, { getErrorMessage } from '../../services/api';

const emptyForm = { name: '', description: '', price: '', categoryId: '' };

function getCategoriesFromProducts(products) {
  const categories = [];
  products.forEach((product) => {
    if (!categories.some((category) => category.id === product.category.id)) {
      categories.push(product.category);
    }
  });
  return categories;
}

function ManageProducts() {
  const { user } = useAuth();
  const isSuperAdmin = user.role === 'SUPER_ADMIN';

  const [products, setProducts] = useState([]);
  const [allCategories, setAllCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        const productsResponse = await api.get('/admin/products');
        setProducts(productsResponse.data);

        if (isSuperAdmin) {
          const categoriesResponse = await api.get('/super-admin/categories');
          setAllCategories(categoriesResponse.data);
        }
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [isSuperAdmin]);

  const categories = isSuperAdmin ? allCategories : getCategoriesFromProducts(products);
  const submitLabel = editingId ? 'Update Product' : 'Add Product';

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  function clearMessages() {
    setError('');
    setSuccess('');
  }

  function handleEdit(product) {
    clearMessages();
    setEditingId(product.id);
    setForm({
      name: product.name,
      description: product.description || '',
      price: product.price,
      categoryId: product.category.id,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleCancel() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    clearMessages();
    setSaving(true);

    const productData = {
      name: form.name,
      description: form.description,
      price: Number(form.price),
      categoryId: Number(form.categoryId),
    };

    try {
      if (editingId) {
        const response = await api.put(`/admin/products/${editingId}`, productData);
        setProducts(products.map((product) => (product.id === editingId ? response.data : product)));
        setSuccess('Product updated successfully.');
      } else {
        const response = await api.post('/admin/products', productData);
        setProducts([...products, response.data]);
        setSuccess('Product added successfully.');
      }
      handleCancel();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleStatus(product) {
    clearMessages();
    setBusyId(product.id);

    try {
      const response = await api.put(`/admin/products/${product.id}/status?enabled=${!product.enabled}`);
      setProducts(products.map((p) => (p.id === product.id ? response.data : p)));
      setSuccess(`${product.name} is now ${response.data.enabled ? 'enabled' : 'disabled'}.`);
    } catch (err) {
      setError(getErrorMessage(err));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(product) {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) {
      return;
    }

    clearMessages();
    setBusyId(product.id);

    try {
      await api.delete(`/admin/products/${product.id}`);
      setProducts(products.filter((p) => p.id !== product.id));
      setSuccess('Product deleted successfully.');
      if (editingId === product.id) {
        handleCancel();
      }
    } catch (err) {
      if (err.response?.status === 403) {
        setError(
          `"${product.name}" could not be deleted. It may still have inventory, cart items or orders linked to it. You can disable it instead.`
        );
      } else {
        setError(getErrorMessage(err));
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <h3 className="mb-4">
        <i className="bi bi-box-seam me-2"></i>
        Manage Products
      </h3>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="row g-4">
        <div className="col-lg-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5 className="card-title mb-3">{editingId ? 'Edit Product' : 'Add Product'}</h5>
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="name" className="form-label">Name</label>
                  <input
                    id="name"
                    name="name"
                    className="form-control"
                    value={form.name}
                    onChange={handleChange}
                    minLength={2}
                    maxLength={100}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="description" className="form-label">Description</label>
                  <textarea
                    id="description"
                    name="description"
                    className="form-control"
                    rows="3"
                    value={form.description}
                    onChange={handleChange}
                    maxLength={255}
                  ></textarea>
                </div>

                <div className="mb-3">
                  <label htmlFor="price" className="form-label">Price (₹)</label>
                  <input
                    type="number"
                    id="price"
                    name="price"
                    className="form-control"
                    value={form.price}
                    onChange={handleChange}
                    min="0.01"
                    step="0.01"
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="categoryId" className="form-label">Category</label>
                  <select
                    id="categoryId"
                    name="categoryId"
                    className="form-select"
                    value={form.categoryId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select category</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>{category.name}</option>
                    ))}
                  </select>
                  {!isSuperAdmin && (
                    <div className="form-text">Only categories that already have products are listed.</div>
                  )}
                </div>

                <div className="d-flex gap-2">
                  <button type="submit" className="btn btn-primary flex-grow-1" disabled={saving}>
                    {saving ? 'Saving...' : submitLabel}
                  </button>
                  {editingId && (
                    <button type="button" className="btn btn-outline-secondary" onClick={handleCancel}>
                      Cancel
                    </button>
                  )}
                </div>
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

          {!loading && products.length === 0 && (
            <div className="text-center text-muted py-5">
              <i className="bi bi-box fs-1"></i>
              <p className="mt-2">No products yet. Add your first product.</p>
            </div>
          )}

          {!loading && products.length > 0 && (
            <div className="card shadow-sm">
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Name</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Status</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((product) => (
                      <tr key={product.id} className={editingId === product.id ? 'table-active' : ''}>
                        <td>
                          <div className="fw-semibold">{product.name}</div>
                          {product.description && <small className="text-muted">{product.description}</small>}
                        </td>
                        <td>{product.category.name}</td>
                        <td>₹{product.price.toFixed(2)}</td>
                        <td>
                          <span className={`badge ${product.enabled ? 'bg-success' : 'bg-secondary'}`}>
                            {product.enabled ? 'Enabled' : 'Disabled'}
                          </span>
                        </td>
                        <td className="text-end text-nowrap">
                          <button
                            className="btn btn-sm btn-outline-primary me-1"
                            onClick={() => handleEdit(product)}
                            disabled={busyId === product.id}
                            title="Edit"
                          >
                            <i className="bi bi-pencil"></i>
                          </button>
                          <button
                            className={`btn btn-sm me-1 ${product.enabled ? 'btn-outline-warning' : 'btn-outline-success'}`}
                            onClick={() => handleToggleStatus(product)}
                            disabled={busyId === product.id}
                          >
                            {product.enabled ? 'Disable' : 'Enable'}
                          </button>
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleDelete(product)}
                            disabled={busyId === product.id}
                            title="Delete"
                          >
                            <i className="bi bi-trash"></i>
                          </button>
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

export default ManageProducts;
