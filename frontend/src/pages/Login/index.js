import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');

  const validate = () => {
    const newErrors = {};
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(formData.email))
      newErrors.email = 'Enter a valid email address';
    if (!formData.password) newErrors.password = 'Password is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
    setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setServerError('');
    try {
      const user = await login(formData.email, formData.password);
      navigate(user.role === 'admin' ? '/admin' : from, { replace: true });
    } catch (err) {
      setServerError(err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Demo credentials
  const fillDemo = (role) => {
    if (role === 'admin') {
      setFormData({ email: 'admin@shopez.com', password: 'Admin@123' });
    } else {
      setFormData({ email: 'user@shopez.com', password: 'User@123' });
    }
    setErrors({});
    setServerError('');
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        {/* Left Panel */}
        <div className="auth-left">
          <div className="auth-brand">
            <i className="bi bi-bag-heart-fill"></i>
            <h2>ShopEZ</h2>
          </div>
          <h3 className="auth-left-title">Welcome back!</h3>
          <p className="auth-left-text">
            Sign in to access your cart, orders, and personalized shopping experience.
          </p>
          <div className="auth-features">
            <div className="auth-feature">
              <i className="bi bi-shield-fill-check"></i>
              <span>Secure & Encrypted</span>
            </div>
            <div className="auth-feature">
              <i className="bi bi-truck"></i>
              <span>Fast Delivery</span>
            </div>
            <div className="auth-feature">
              <i className="bi bi-headset"></i>
              <span>24/7 Support</span>
            </div>
          </div>
        </div>

        {/* Right Panel - Form */}
        <div className="auth-right">
          <div className="auth-form-wrapper">
            <h2 className="auth-title">Sign In</h2>
            <p className="auth-subtitle">
              Don't have an account?{' '}
              <Link to="/register" className="auth-link">Create one free</Link>
            </p>

            {/* Demo Credentials */}
            <div className="demo-creds">
              <p className="demo-label">Quick Demo Login:</p>
              <div className="demo-buttons">
                <button className="btn btn-demo" onClick={() => fillDemo('user')}>
                  <i className="bi bi-person-fill me-1"></i>User Demo
                </button>
                <button className="btn btn-demo-admin" onClick={() => fillDemo('admin')}>
                  <i className="bi bi-shield-fill me-1"></i>Admin Demo
                </button>
              </div>
            </div>

            {serverError && (
              <div className="alert alert-danger d-flex align-items-center gap-2" role="alert">
                <i className="bi bi-exclamation-triangle-fill"></i>
                {serverError}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="mb-3">
                <label htmlFor="loginEmail" className="form-label auth-label">Email Address</label>
                <div className="input-group auth-input-group">
                  <span className="input-group-text auth-input-icon">
                    <i className="bi bi-envelope-fill"></i>
                  </span>
                  <input
                    id="loginEmail"
                    type="email"
                    name="email"
                    className={`form-control auth-input ${errors.email ? 'is-invalid' : ''}`}
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    autoComplete="email"
                  />
                  {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                </div>
              </div>

              <div className="mb-4">
                <label htmlFor="loginPassword" className="form-label auth-label">Password</label>
                <div className="input-group auth-input-group">
                  <span className="input-group-text auth-input-icon">
                    <i className="bi bi-lock-fill"></i>
                  </span>
                  <input
                    id="loginPassword"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    className={`form-control auth-input ${errors.password ? 'is-invalid' : ''}`}
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className="input-group-text auth-input-icon btn-toggle-pw"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    <i className={`bi ${showPassword ? 'bi-eye-slash-fill' : 'bi-eye-fill'}`}></i>
                  </button>
                  {errors.password && <div className="invalid-feedback">{errors.password}</div>}
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-auth-submit w-100"
                disabled={loading}
                id="loginSubmitBtn"
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    Signing in...
                  </>
                ) : (
                  <>
                    <i className="bi bi-box-arrow-in-right me-2"></i>Sign In
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
