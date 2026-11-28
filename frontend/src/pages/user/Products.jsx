import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../../services/api';

function getCategories(products) {
  const categories = [];
  products.forEach((product) => {
    if (!categories.some((category) => category.id === product.category.id)) {
      categories.push(product.category);
    }
  });
  return categories;
}

function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState(null);
  const [addingId, setAddingId] = useState(null);

  useEffect(() => {
    async function loadProducts() {
      try {
        const response = await api.get('/user/products');
        setProducts(response.data);
        setCategories(getCategories(response.data));
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }
    loadProducts();
  }, []);

  async function handleCategoryChange(event) {
    const categoryId = event.target.value;
    setSelectedCategory(categoryId);
    setLoading(true);
    setError('');

    try {
      const url = categoryId ? `/user/products/category/${categoryId}` : '/user/products';
      const response = await api.get(url);
      setProducts(response.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleAddToCart(product) {
    setAddingId(product.id);
    setMessage(null);

    try {
      await api.post(`/user/cart/${product.id}?quantity=1`);
      setMessage({ type: 'success', text: `${product.name} added to cart.` });
    } catch (err) {
      setMessage({ type: 'danger', text: getErrorMessage(err) });
    } finally {
      setAddingId(null);
    }
  }

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <h3 className="mb-0">
          <i className="bi bi-shop me-2"></i>
          Products
        </h3>
        <select className="form-select w-auto" value={selectedCategory} onChange={handleCategoryChange}>
          <option value="">All Categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>{category.name}</option>
          ))}
        </select>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      {loading && (
        <div className="text-center my-5">
          <div className="spinner-border text-primary"></div>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div className="text-center text-muted py-5">
          <i className="bi bi-box fs-1"></i>
          <p className="mt-2">No products found.</p>
        </div>
      )}

      {!loading && products.length > 0 && (
        <div className="row g-4">
          {products.map((product) => (
            <div className="col-sm-6 col-lg-4 col-xl-3" key={product.id}>
              <div className="card h-100 shadow-sm">
                <div className="card-body">
                  <span className="badge bg-light text-dark border mb-2">{product.category.name}</span>
                  <h5 className="card-title">{product.name}</h5>
                  <p className="card-text text-muted small">
                    {product.description || 'No description available.'}
                  </p>
                </div>
                <div className="card-footer bg-white d-flex justify-content-between align-items-center">
                  <span className="fw-bold">₹{product.price.toFixed(2)}</span>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => handleAddToCart(product)}
                    disabled={addingId === product.id}
                  >
                    <i className="bi bi-cart-plus me-1"></i>
                    {addingId === product.id ? 'Adding...' : 'Add to Cart'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {message && (
        <div className={`alert alert-${message.type} alert-dismissible position-fixed bottom-0 end-0 m-3 shadow z-3`}>
          {message.text}
          <button type="button" className="btn-close" onClick={() => setMessage(null)}></button>
        </div>
      )}
    </>
  );
}

export default Products;
