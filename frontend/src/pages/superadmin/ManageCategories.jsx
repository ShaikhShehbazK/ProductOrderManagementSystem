import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../../services/api';

const emptyForm = { name: '', description: '' };

function ManageCategories() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    async function loadCategories() {
      try {
        const response = await api.get('/super-admin/categories');
        setCategories(response.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }
    loadCategories();
  }, []);

  const submitLabel = editingId ? 'Update Category' : 'Add Category';

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  function clearMessages() {
    setError('');
    setSuccess('');
  }

  function handleEdit(category) {
    clearMessages();
    setEditingId(category.id);
    setForm({ name: category.name, description: category.description || '' });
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

    try {
      if (editingId) {
        const response = await api.put(`/super-admin/categories/${editingId}`, form);
        setCategories(categories.map((category) => (category.id === editingId ? response.data : category)));
        setSuccess('Category updated successfully.');
      } else {
        const response = await api.post('/super-admin/categories', form);
        setCategories([...categories, response.data]);
        setSuccess('Category added successfully.');
      }
      handleCancel();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(category) {
    if (!window.confirm(`Delete category "${category.name}"? This cannot be undone.`)) {
      return;
    }

    clearMessages();
    setDeletingId(category.id);

    try {
      await api.delete(`/super-admin/categories/${category.id}`);
      setCategories(categories.filter((c) => c.id !== category.id));
      setSuccess('Category deleted successfully.');
      if (editingId === category.id) {
        handleCancel();
      }
    } catch (err) {
      if (err.response?.status === 403) {
        setError(`"${category.name}" could not be deleted. It may still have products linked to it.`);
      } else {
        setError(getErrorMessage(err));
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <>
      <h3 className="mb-4">
        <i className="bi bi-tags me-2"></i>
        Manage Categories
      </h3>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="row g-4">
        <div className="col-lg-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5 className="card-title mb-3">{editingId ? 'Edit Category' : 'Add Category'}</h5>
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
                    maxLength={50}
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

          {!loading && categories.length === 0 && (
            <div className="text-center text-muted py-5">
              <i className="bi bi-tags fs-1"></i>
              <p className="mt-2">No categories yet. Add your first category.</p>
            </div>
          )}

          {!loading && categories.length > 0 && (
            <div className="card shadow-sm">
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th>Name</th>
                      <th>Description</th>
                      <th className="text-end">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map((category) => (
                      <tr key={category.id} className={editingId === category.id ? 'table-active' : ''}>
                        <td className="fw-semibold">{category.name}</td>
                        <td className="text-muted">{category.description || '-'}</td>
                        <td className="text-end text-nowrap">
                          <button
                            className="btn btn-sm btn-outline-primary me-1"
                            onClick={() => handleEdit(category)}
                            disabled={deletingId === category.id}
                            title="Edit"
                          >
                            <i className="bi bi-pencil"></i>
                          </button>
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => handleDelete(category)}
                            disabled={deletingId === category.id}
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

export default ManageCategories;
