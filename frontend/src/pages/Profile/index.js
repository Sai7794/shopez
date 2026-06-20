import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { authAPI, transactionAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const Profile = () => {
  const { user } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [profileRes, txRes] = await Promise.all([
          authAPI.getMe(),
          transactionAPI.getAll(),
        ]);
        setProfileData(profileRes.data.user);
        setTransactions(txRes.data.transactions);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const formatPrice = (price) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price);

  const formatDate = (date) =>
    new Date(date).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });

  const totalSpent = transactions.reduce((sum, tx) => sum + tx.total, 0);

  if (loading) return (
    <div className="container py-5 text-center">
      <div className="spinner-border text-primary" style={{ width: '3rem', height: '3rem' }}></div>
    </div>
  );

  return (
    <div className="profile-page">
      <div className="container">
        {/* Profile Header */}
        <div className="profile-header-card">
          <div className="profile-avatar-large">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="profile-info">
            <h2 className="profile-name">{user?.name}</h2>
            <p className="profile-email"><i className="bi bi-envelope-fill me-2"></i>{user?.email}</p>
            <span className={`badge ${user?.role === 'admin' ? 'bg-danger' : 'bg-primary'} fs-6`}>
              <i className={`bi ${user?.role === 'admin' ? 'bi-shield-fill' : 'bi-person-fill'} me-1`}></i>
              {user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1)}
            </span>
          </div>
          <div className="profile-stats">
            <div className="profile-stat">
              <span className="stat-value">{transactions.length}</span>
              <span className="stat-key">Orders</span>
            </div>
            <div className="profile-stat">
              <span className="stat-value">{profileData?.ownedProducts?.length || 0}</span>
              <span className="stat-key">Products</span>
            </div>
            <div className="profile-stat">
              <span className="stat-value">{formatPrice(totalSpent)}</span>
              <span className="stat-key">Total Spent</span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="profile-tabs">
          <button
            className={`profile-tab ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <i className="bi bi-person-fill me-2"></i>Overview
          </button>
          <button
            className={`profile-tab ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            <i className="bi bi-receipt me-2"></i>Orders ({transactions.length})
          </button>
          <button
            className={`profile-tab ${activeTab === 'products' ? 'active' : ''}`}
            onClick={() => setActiveTab('products')}
          >
            <i className="bi bi-bag-fill me-2"></i>My Products ({profileData?.ownedProducts?.length || 0})
          </button>
        </div>

        {/* Tab Content */}
        <div className="profile-tab-content">
          {/* Overview */}
          {activeTab === 'overview' && (
            <div className="overview-grid">
              <div className="overview-card">
                <div className="overview-card-icon bg-primary">
                  <i className="bi bi-cart-check-fill"></i>
                </div>
                <div>
                  <div className="overview-card-value">{transactions.length}</div>
                  <div className="overview-card-label">Total Orders</div>
                </div>
              </div>
              <div className="overview-card">
                <div className="overview-card-icon bg-success">
                  <i className="bi bi-currency-rupee"></i>
                </div>
                <div>
                  <div className="overview-card-value">{formatPrice(totalSpent)}</div>
                  <div className="overview-card-label">Total Spent</div>
                </div>
              </div>
              <div className="overview-card">
                <div className="overview-card-icon bg-warning">
                  <i className="bi bi-bag-fill"></i>
                </div>
                <div>
                  <div className="overview-card-value">{profileData?.ownedProducts?.length || 0}</div>
                  <div className="overview-card-label">Products Owned</div>
                </div>
              </div>
              <div className="overview-card">
                <div className="overview-card-icon bg-info">
                  <i className="bi bi-calendar-fill"></i>
                </div>
                <div>
                  <div className="overview-card-value">{formatDate(user?.createdAt)}</div>
                  <div className="overview-card-label">Member Since</div>
                </div>
              </div>
            </div>
          )}

          {/* Orders */}
          {activeTab === 'orders' && (
            <div>
              {transactions.length === 0 ? (
                <div className="empty-state">
                  <i className="bi bi-receipt"></i>
                  <h5>No orders yet</h5>
                  <Link to="/" className="btn btn-primary">Start Shopping</Link>
                </div>
              ) : (
                <div className="orders-list">
                  {transactions.map((tx) => (
                    <div key={tx._id} className="order-card">
                      <div className="order-card-header">
                        <div>
                          <div className="order-id">Order #{tx._id.slice(-8).toUpperCase()}</div>
                          <div className="order-date">{formatDate(tx.createdAt)}</div>
                        </div>
                        <div className="text-end">
                          <span className={`badge bg-${tx.status === 'completed' ? 'success' : tx.status === 'cancelled' ? 'danger' : 'warning'}`}>
                            {tx.status}
                          </span>
                          <div className="order-total mt-1">{formatPrice(tx.total)}</div>
                        </div>
                      </div>
                      <div className="order-products">
                        {tx.products.map((p, i) => (
                          <div key={i} className="order-product-item">
                            <img
                              src={p.image}
                              alt={p.name}
                              onError={(e) => { e.target.src = 'https://via.placeholder.com/40'; }}
                            />
                            <span>{p.name}</span>
                            <span className="ms-auto">×{p.quantity}</span>
                            <span>{formatPrice(p.price * p.quantity)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Owned Products */}
          {activeTab === 'products' && (
            <div>
              {!profileData?.ownedProducts?.length ? (
                <div className="empty-state">
                  <i className="bi bi-bag"></i>
                  <h5>No products purchased yet</h5>
                  <Link to="/" className="btn btn-primary">Browse Products</Link>
                </div>
              ) : (
                <div className="products-grid">
                  {profileData.ownedProducts.map((product) => (
                    <Link key={product._id || product} to={`/product/${product._id || product}`} className="text-decoration-none">
                      <div className="owned-product-card">
                        {product.image && (
                          <img src={product.image} alt={product.name} onError={(e) => { e.target.src = 'https://via.placeholder.com/100'; }} />
                        )}
                        <div className="owned-product-name">{product.name || 'Product'}</div>
                        {product.price && <div className="owned-product-price">{formatPrice(product.price)}</div>}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
