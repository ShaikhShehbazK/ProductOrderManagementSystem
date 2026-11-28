import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../../services/api';

const emptyForm = { street: '', city: '', state: '', pincode: '' };

function Addresses() {
  const [addresses, setAddresses] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    async function loadAddresses() {
      try {
        const response = await api.get('/user/addresses');
        setAddresses(response.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }
    loadAddresses();
  }, []);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (Object.values(form).some((value) => value.trim() === '')) {
      setError('All address fields are required.');
      return;
    }

    setSaving(true);
    try {
      const response = await api.post('/user/addresses', form);
      setAddresses([...addresses, response.data]);
      setForm(emptyForm);
      setSuccess('Address added successfully.');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <h3 className="mb-4">
        <i className="bi bi-geo-alt me-2"></i>
        My Addresses
      </h3>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="row g-4">
        <div className="col-lg-4">
          <div className="card shadow-sm">
            <div className="card-body">
              <h5 className="card-title mb-3">Add New Address</h5>
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="street" className="form-label">Street Address</label>
                  <input
                    id="street"
                    name="street"
                    className="form-control"
                    value={form.street}
                    onChange={handleChange}
                    maxLength={255}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label htmlFor="city" className="form-label">City</label>
                  <input id="city" name="city" className="form-control" value={form.city} onChange={handleChange} maxLength={255} required />
                </div>
                <div className="mb-3">
                  <label htmlFor="state" className="form-label">State</label>
                  <input id="state" name="state" className="form-control" value={form.state} onChange={handleChange} maxLength={255} required />
                </div>
                <div className="mb-3">
                  <label htmlFor="pincode" className="form-label">Pincode</label>
                  <input
                    id="pincode"
                    name="pincode"
                    className="form-control"
                    value={form.pincode}
                    onChange={handleChange}
                    maxLength={10}
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary w-100" disabled={saving}>
                  {saving ? 'Saving...' : 'Add Address'}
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

          {!loading && addresses.length === 0 && (
            <div className="text-center text-muted py-5">
              <i className="bi bi-house fs-1"></i>
              <p className="mt-2">You have not added any addresses yet.</p>
            </div>
          )}

          <div className="row g-3">
            {addresses.map((address) => (
              <div className="col-md-6" key={address.id}>
                <div className="card h-100 shadow-sm">
                  <div className="card-body">
                    <i className="bi bi-geo-alt-fill text-primary me-2"></i>
                    <strong>{address.street}</strong>
                    <p className="text-muted mb-0 mt-1">
                      {address.city}, {address.state} - {address.pincode}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

export default Addresses;
