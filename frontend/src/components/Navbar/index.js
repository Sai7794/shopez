import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const { isAuthenticated, isAdmin, user, logout, cartCount } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [isNavOpen, setIsNavOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar navbar-expand-lg navbar-dark sticky-top shopez-navbar">
      <div className="container">
        {/* Brand */}
        <Link className="navbar-brand d-flex align-items-center gap-2" to="/">
          <div className="brand-icon">
            <i className="bi bi-bag-heart-fill"></i>
          </div>
          <span className="brand-text">ShopEZ</span>
        </Link>

        {/* Mobile Toggle */}
        <button
          className="navbar-toggler border-0"
          type="button"
          onClick={() => setIsNavOpen(!isNavOpen)}
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className={`collapse navbar-collapse ${isNavOpen ? 'show' : ''}`}>
          {/* Search Bar */}
          <form className="d-flex mx-auto navbar-search" onSubmit={handleSearch}>
            <div className="input-group">
              <input
                type="search"
                className="form-control search-input"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search products"
              />
              <button className="btn btn-search" type="submit" aria-label="Search">
                <i className="bi bi-search"></i>
              </button>
            </div>
          </form>

          {/* Nav Links */}
          <ul className="navbar-nav ms-auto align-items-lg-center gap-1">
            <li className="nav-item">
              <Link
                className={`nav-link nav-pill ${isActive('/') ? 'active' : ''}`}
                to="/"
                onClick={() => setIsNavOpen(false)}
              >
                <i className="bi bi-house-fill me-1"></i>Home
              </Link>
            </li>

            {isAuthenticated && (
              <>
                <li className="nav-item">
                  <Link
                    className={`nav-link nav-pill ${isActive('/dashboard') ? 'active' : ''}`}
                    to="/dashboard"
                    onClick={() => setIsNavOpen(false)}
                  >
                    <i className="bi bi-grid-fill me-1"></i>Dashboard
                  </Link>
                </li>
                <li className="nav-item">
                  <Link
                    className={`nav-link nav-pill position-relative ${isActive('/cart') ? 'active' : ''}`}
                    to="/cart"
                    onClick={() => setIsNavOpen(false)}
                  >
                    <i className="bi bi-cart3 me-1"></i>Cart
                    {cartCount > 0 && (
                      <span className="cart-badge">{cartCount > 99 ? '99+' : cartCount}</span>
                    )}
                  </Link>
                </li>
              </>
            )}

            {isAdmin && (
              <li className="nav-item">
                <Link
                  className={`nav-link nav-pill admin-link ${isActive('/admin') ? 'active' : ''}`}
                  to="/admin"
                  onClick={() => setIsNavOpen(false)}
                >
                  <i className="bi bi-shield-fill-check me-1"></i>Admin
                </Link>
              </li>
            )}

            {isAuthenticated ? (
              <li className="nav-item dropdown">
                <button
                  className="nav-link nav-pill dropdown-toggle d-flex align-items-center gap-2"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                  id="userDropdown"
                >
                  <div className="user-avatar">
                    {user?.name?.charAt(0).toUpperCase()}
                  </div>
                  <span className="d-none d-lg-inline">{user?.name?.split(' ')[0]}</span>
                </button>
                <ul className="dropdown-menu dropdown-menu-end shopez-dropdown" aria-labelledby="userDropdown">
                  <li>
                    <div className="dropdown-header">
                      <div className="fw-bold">{user?.name}</div>
                      <div className="text-muted small">{user?.email}</div>
                      <span className={`badge mt-1 ${user?.role === 'admin' ? 'bg-danger' : 'bg-primary'}`}>
                        {user?.role}
                      </span>
                    </div>
                  </li>
                  <li><hr className="dropdown-divider" /></li>
                  <li>
                    <Link className="dropdown-item" to="/profile" onClick={() => setIsNavOpen(false)}>
                      <i className="bi bi-person-fill me-2"></i>My Profile
                    </Link>
                  </li>
                  <li>
                    <Link className="dropdown-item" to="/cart" onClick={() => setIsNavOpen(false)}>
                      <i className="bi bi-cart3 me-2"></i>My Cart
                    </Link>
                  </li>
                  <li><hr className="dropdown-divider" /></li>
                  <li>
                    <button className="dropdown-item text-danger" onClick={handleLogout}>
                      <i className="bi bi-box-arrow-right me-2"></i>Logout
                    </button>
                  </li>
                </ul>
              </li>
            ) : (
              <li className="nav-item">
                <Link className="btn btn-login ms-2" to="/login" onClick={() => setIsNavOpen(false)}>
                  <i className="bi bi-person-fill me-1"></i>Login
                </Link>
              </li>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
