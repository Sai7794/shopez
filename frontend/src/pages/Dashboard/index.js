import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { transactionAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const Dashboard = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await transactionAPI.getAll();
        setTransactions(res.data.transactions);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  const totalSpent = transactions.reduce((s, t) => s + t.total, 0);
  const totalItems = transactions.reduce((s, t) => s + t.products.reduce((a, p) => a + p.quantity, 0), 0);

  const formatPrice = (price) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price);
  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });

  if (loading) return (
    <div className="container py-5 text-center">
      <div className="spinner-border text-primary" style={{ width: '3rem', height: '3rem' }}></div>
    </div>
  );

  return (
    <div className="dashboard-page">
      <div className="container">
        <div className="page-header">
          <div>
            <h1 className="page-title">My Dashboard</h1>
            <p className="text-muted">Welcome back, {user?.name}!</p>
          </div>
          <Link to="/" className="btn btn-primary">
            <i className="bi bi-bag-fill me-2"></i>Shop Now
          </Link>
        </div>

        {/* Stats */}
        <div className="dashboard-stats">
          <div className="stat-card stat-orders">
            <div className="stat-icon"><i className="bi bi-receipt-cutoff"></i></div>
            <div className="stat-details">
              <div className="stat-value">{transactions.length}</div>
              <div className="stat-label">Total Orders</div>
            </div>
          </div>
          <div className="stat-card stat-spent">
            <div className="stat-icon"><i className="bi bi-currency-rupee"></i></div>
            <div className="stat-details">
              <div className="stat-value">{formatPrice(totalSpent)}</div>
              <div className="stat-label">Total Spent</div>
            </div>
          </div>
          <div className="stat-card stat-items">
            <div className="stat-icon"><i className="bi bi-box-seam-fill"></i></div>
            <div className="stat-details">
              <div className="stat-value">{totalItems}</div>
              <div className="stat-label">Items Purchased</div>
            </div>
          </div>
          <div className="stat-card stat-avg">
            <div className="stat-icon"><i className="bi bi-graph-up-arrow"></i></div>
            <div className="stat-details">
              <div className="stat-value">{transactions.length > 0 ? formatPrice(totalSpent / transactions.length) : '₹0'}</div>
              <div className="stat-label">Avg Order Value</div>
            </div>
          </div>
        </div>

        {/* Recent Orders */}
        <div className="dashboard-section">
          <div className="section-header-row">
            <h4><i className="bi bi-clock-history me-2"></i>Recent Orders</h4>
            <Link to="/profile" className="btn btn-link">View All</Link>
          </div>

          {transactions.length === 0 ? (
            <div className="empty-state compact">
              <i className="bi bi-bag-x"></i>
              <p>No orders yet. <Link to="/">Start shopping!</Link></p>
            </div>
          ) : (
            <div className="recent-orders-table">
              <table className="table shopez-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Date</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.slice(0, 5).map((tx) => (
                    <tr key={tx._id}>
                      <td><code>#{tx._id.slice(-8).toUpperCase()}</code></td>
                      <td>{formatDate(tx.createdAt)}</td>
                      <td>{tx.products.reduce((a, p) => a + p.quantity, 0)} items</td>
                      <td className="fw-semibold">{formatPrice(tx.total)}</td>
                      <td>
                        <span className={`badge bg-${tx.status === 'completed' ? 'success' : 'warning'}`}>
                          {tx.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Quick Links */}
        <div className="quick-links">
          <Link to="/" className="quick-link-card">
            <i className="bi bi-house-fill"></i>
            <span>Browse Products</span>
          </Link>
          <Link to="/cart" className="quick-link-card">
            <i className="bi bi-cart3"></i>
            <span>My Cart</span>
          </Link>
          <Link to="/profile" className="quick-link-card">
            <i className="bi bi-person-fill"></i>
            <span>My Profile</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
