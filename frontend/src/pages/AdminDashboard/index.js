import React, { useState, useEffect, useCallback } from 'react';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler,
} from 'chart.js';
import { Line, Bar, Pie } from 'react-chartjs-2';
import { transactionAPI, productsAPI, authAPI } from '../../services/api';

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, Title, Tooltip, Legend, Filler
);

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const CHART_COLORS = ['#6c63ff', '#ff6584', '#43e97b', '#f7971e', '#4facfe', '#fa709a', '#a18cd1', '#fda085'];

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  // Product form state
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState({
    name: '', price: '', description: '', category: 'Electronics',
    image: '', stock: '', isFeatured: false,
  });
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  const CATEGORIES = ['Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports', 'Beauty', 'Toys', 'Automotive', 'Food', 'Other'];

  const fetchData = useCallback(async () => {
    try {
      const [analyticsRes, productsRes, usersRes] = await Promise.all([
        transactionAPI.getAnalytics(),
        productsAPI.getAll({ limit: 100 }),
        authAPI.getAllUsers(),
      ]);
      setAnalytics(analyticsRes.data.analytics);
      setProducts(productsRes.data.products);
      setUsers(usersRes.data.users);
    } catch (err) {
      console.error('Admin data fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const formatPrice = (price) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price || 0);

  // ─── Chart Data ───────────────────────────────────────────────────────────
  const lineChartData = {
    labels: analytics?.monthlyRevenue?.map(
      (m) => `${MONTHS[m._id.month - 1]} ${m._id.year}`
    ) || [],
    datasets: [{
      label: 'Revenue (₹)',
      data: analytics?.monthlyRevenue?.map((m) => m.revenue) || [],
      borderColor: '#6c63ff',
      backgroundColor: 'rgba(108,99,255,0.15)',
      tension: 0.4,
      fill: true,
      pointBackgroundColor: '#6c63ff',
      pointRadius: 5,
    }],
  };

  const barChartData = {
    labels: analytics?.monthlyRevenue?.map(
      (m) => MONTHS[m._id.month - 1]
    ) || [],
    datasets: [{
      label: 'Orders Count',
      data: analytics?.monthlyRevenue?.map((m) => m.orders) || [],
      backgroundColor: analytics?.monthlyRevenue?.map((_, i) => CHART_COLORS[i % CHART_COLORS.length]) || [],
      borderRadius: 8,
    }],
  };

  const pieChartData = {
    labels: analytics?.categorySales?.map((c) => c._id) || [],
    datasets: [{
      data: analytics?.categorySales?.map((c) => c.sales) || [],
      backgroundColor: CHART_COLORS,
      borderWidth: 2,
      borderColor: '#1a1a2e',
    }],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: '#a0aec0' } },
      tooltip: { backgroundColor: '#1a1a2e', titleColor: '#fff', bodyColor: '#a0aec0' },
    },
    scales: {
      x: { ticks: { color: '#a0aec0' }, grid: { color: 'rgba(255,255,255,0.05)' } },
      y: { ticks: { color: '#a0aec0' }, grid: { color: 'rgba(255,255,255,0.05)' } },
    },
  };

  // ─── Product CRUD ─────────────────────────────────────────────────────────
  const openAddForm = () => {
    setEditingProduct(null);
    setProductForm({ name: '', price: '', description: '', category: 'Electronics', image: '', stock: '', isFeatured: false });
    setFormError('');
    setFormSuccess('');
    setShowProductForm(true);
  };

  const openEditForm = (product) => {
    setEditingProduct(product);
    setProductForm({
      name: product.name, price: product.price, description: product.description,
      category: product.category, image: product.image, stock: product.stock,
      isFeatured: product.isFeatured || false,
    });
    setFormError('');
    setFormSuccess('');
    setShowProductForm(true);
  };

  const handleProductFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setProductForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError('');
    try {
      if (editingProduct) {
        await productsAPI.update(editingProduct._id, productForm);
        setFormSuccess('Product updated successfully!');
      } else {
        await productsAPI.create(productForm);
        setFormSuccess('Product created successfully!');
      }
      await fetchData();
      setTimeout(() => { setShowProductForm(false); setFormSuccess(''); }, 1500);
    } catch (err) {
      setFormError(err.message || 'Failed to save product');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteProduct = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await productsAPI.delete(id);
      await fetchData();
    } catch (err) {
      alert(err.message || 'Failed to delete product');
    }
  };

  if (loading) return (
    <div className="container py-5 text-center">
      <div className="spinner-border text-primary" style={{ width: '3rem', height: '3rem' }}></div>
      <p className="mt-3 text-muted">Loading admin dashboard...</p>
    </div>
  );

  return (
    <div className="admin-page">
      <div className="container-fluid px-4">
        <div className="page-header">
          <div>
            <h1 className="page-title"><i className="bi bi-shield-fill-check me-2 text-danger"></i>Admin Dashboard</h1>
            <p className="text-muted">Manage your ShopEZ store</p>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="admin-stats">
          <div className="admin-stat-card">
            <div className="admin-stat-icon" style={{ background: 'linear-gradient(135deg,#6c63ff,#a855f7)' }}>
              <i className="bi bi-box-seam-fill"></i>
            </div>
            <div className="admin-stat-info">
              <div className="admin-stat-value">{analytics?.totalProducts || 0}</div>
              <div className="admin-stat-label">Total Products</div>
            </div>
          </div>
          <div className="admin-stat-card">
            <div className="admin-stat-icon" style={{ background: 'linear-gradient(135deg,#43e97b,#38f9d7)' }}>
              <i className="bi bi-currency-rupee"></i>
            </div>
            <div className="admin-stat-info">
              <div className="admin-stat-value">{formatPrice(analytics?.totalRevenue)}</div>
              <div className="admin-stat-label">Total Revenue</div>
            </div>
          </div>
          <div className="admin-stat-card">
            <div className="admin-stat-icon" style={{ background: 'linear-gradient(135deg,#f7971e,#ffd200)' }}>
              <i className="bi bi-receipt-cutoff"></i>
            </div>
            <div className="admin-stat-info">
              <div className="admin-stat-value">{analytics?.totalTransactions || 0}</div>
              <div className="admin-stat-label">Total Orders</div>
            </div>
          </div>
          <div className="admin-stat-card">
            <div className="admin-stat-icon" style={{ background: 'linear-gradient(135deg,#4facfe,#00f2fe)' }}>
              <i className="bi bi-people-fill"></i>
            </div>
            <div className="admin-stat-info">
              <div className="admin-stat-value">{analytics?.totalUsers || 0}</div>
              <div className="admin-stat-label">Registered Users</div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="admin-tabs">
          {['overview', 'products', 'users'].map((tab) => (
            <button
              key={tab}
              className={`admin-tab ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              <i className={`bi ${tab === 'overview' ? 'bi-graph-up' : tab === 'products' ? 'bi-box-seam' : 'bi-people'} me-2`}></i>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Overview — Charts */}
        {activeTab === 'overview' && (
          <div className="charts-grid">
            <div className="chart-card chart-wide">
              <h5 className="chart-title"><i className="bi bi-graph-up me-2"></i>Revenue Trend (Last 6 Months)</h5>
              <div className="chart-container" style={{ height: 300 }}>
                {analytics?.monthlyRevenue?.length > 0 ? (
                  <Line data={lineChartData} options={chartOptions} />
                ) : (
                  <div className="empty-state compact"><p>No data yet</p></div>
                )}
              </div>
            </div>

            <div className="chart-card">
              <h5 className="chart-title"><i className="bi bi-bar-chart-fill me-2"></i>Orders per Month</h5>
              <div className="chart-container" style={{ height: 280 }}>
                {analytics?.monthlyRevenue?.length > 0 ? (
                  <Bar data={barChartData} options={chartOptions} />
                ) : (
                  <div className="empty-state compact"><p>No data yet</p></div>
                )}
              </div>
            </div>

            <div className="chart-card">
              <h5 className="chart-title"><i className="bi bi-pie-chart-fill me-2"></i>Sales by Category</h5>
              <div className="chart-container" style={{ height: 280 }}>
                {analytics?.categorySales?.length > 0 ? (
                  <Pie data={pieChartData} options={{ ...chartOptions, scales: undefined }} />
                ) : (
                  <div className="empty-state compact"><p>No data yet</p></div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Products Tab */}
        {activeTab === 'products' && (
          <div className="admin-section">
            <div className="section-header-row">
              <h4>{products.length} Products</h4>
              <button className="btn btn-primary" onClick={openAddForm} id="addProductBtn">
                <i className="bi bi-plus-lg me-2"></i>Add Product
              </button>
            </div>

            {/* Product Form Modal */}
            {showProductForm && (
              <div className="admin-form-overlay">
                <div className="admin-form-card">
                  <div className="admin-form-header">
                    <h5>{editingProduct ? 'Edit Product' : 'Add New Product'}</h5>
                    <button className="btn-close btn-close-white" onClick={() => setShowProductForm(false)}></button>
                  </div>
                  <form onSubmit={handleProductSubmit}>
                    <div className="row g-3">
                      <div className="col-12">
                        <label className="form-label">Product Name *</label>
                        <input name="name" className="form-control shopez-input" value={productForm.name} onChange={handleProductFormChange} required />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">Price (₹) *</label>
                        <input name="price" type="number" min="0" className="form-control shopez-input" value={productForm.price} onChange={handleProductFormChange} required />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">Stock *</label>
                        <input name="stock" type="number" min="0" className="form-control shopez-input" value={productForm.stock} onChange={handleProductFormChange} required />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">Category *</label>
                        <select name="category" className="form-select shopez-input" value={productForm.category} onChange={handleProductFormChange}>
                          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                        </select>
                      </div>
                      <div className="col-md-6">
                        <label className="form-label">Image URL</label>
                        <input name="image" type="url" className="form-control shopez-input" value={productForm.image} onChange={handleProductFormChange} placeholder="https://..." />
                      </div>
                      <div className="col-12">
                        <label className="form-label">Description *</label>
                        <textarea name="description" rows={3} className="form-control shopez-input" value={productForm.description} onChange={handleProductFormChange} required></textarea>
                      </div>
                      <div className="col-12">
                        <div className="form-check">
                          <input className="form-check-input" type="checkbox" name="isFeatured" id="isFeatured" checked={productForm.isFeatured} onChange={handleProductFormChange} />
                          <label className="form-check-label" htmlFor="isFeatured">Featured Product</label>
                        </div>
                      </div>
                    </div>
                    {formError && <div className="alert alert-danger mt-3">{formError}</div>}
                    {formSuccess && <div className="alert alert-success mt-3">{formSuccess}</div>}
                    <div className="d-flex gap-2 mt-3">
                      <button type="submit" className="btn btn-primary" disabled={formLoading}>
                        {formLoading ? <span className="spinner-border spinner-border-sm me-2"></span> : <i className="bi bi-check-lg me-2"></i>}
                        {editingProduct ? 'Update' : 'Create'} Product
                      </button>
                      <button type="button" className="btn btn-secondary" onClick={() => setShowProductForm(false)}>Cancel</button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            <div className="admin-table-wrapper">
              <table className="table shopez-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Rating</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p._id}>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <img src={p.image} alt={p.name} width={40} height={40} style={{ objectFit: 'cover', borderRadius: 8 }}
                            onError={(e) => { e.target.src = 'https://via.placeholder.com/40'; }} />
                          <div>
                            <div className="fw-semibold">{p.name.slice(0, 30)}{p.name.length > 30 ? '...' : ''}</div>
                            {p.isFeatured && <span className="badge bg-warning text-dark small">Featured</span>}
                          </div>
                        </div>
                      </td>
                      <td><span className="badge bg-secondary">{p.category}</span></td>
                      <td className="fw-semibold">{formatPrice(p.price)}</td>
                      <td>
                        <span className={`badge ${p.stock === 0 ? 'bg-danger' : p.stock <= 10 ? 'bg-warning text-dark' : 'bg-success'}`}>
                          {p.stock}
                        </span>
                      </td>
                      <td><i className="bi bi-star-fill text-warning me-1"></i>{p.rating}</td>
                      <td>
                        <div className="d-flex gap-1">
                          <button className="btn btn-sm btn-outline-primary" onClick={() => openEditForm(p)}>
                            <i className="bi bi-pencil-fill"></i>
                          </button>
                          <button className="btn btn-sm btn-outline-danger" onClick={() => handleDeleteProduct(p._id, p.name)}>
                            <i className="bi bi-trash3-fill"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="admin-section">
            <h4>{users.length} Registered Users</h4>
            <div className="admin-table-wrapper">
              <table className="table shopez-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Products Owned</th>
                    <th>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id}>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <div className="user-avatar-small">{u.name?.charAt(0).toUpperCase()}</div>
                          <span className="fw-semibold">{u.name}</span>
                        </div>
                      </td>
                      <td className="text-muted">{u.email}</td>
                      <td>
                        <span className={`badge ${u.role === 'admin' ? 'bg-danger' : 'bg-primary'}`}>{u.role}</span>
                      </td>
                      <td>{u.ownedProducts?.length || 0}</td>
                      <td className="text-muted">{new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
