import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '', email: '', password: '', confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [serverError, setServerError] = useState('');

  const getPasswordStrength = (pw) => {
    if (!pw) return { score: 0, label: '', color: '' };
    let score = 0;
    if (pw.length >= 6) score++;
    if (pw.length >= 10) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    const labels = ['', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];
    const colors = ['', 'danger', 'warning', 'info', 'success', 'success'];
    return { score, label: labels[score], color: colors[score] };
  };

  const strength = getPasswordStrength(formData.password);

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    else if (formData.name.trim().length < 2) newErrors.name = 'Name must be at least 2 characters';

    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(formData.email))
      newErrors.email = 'Enter a valid email address';

    if (!formData.password) newErrors.password = 'Password is required';
    else if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters';

    if (!formData.confirmPassword) newErrors.confirmPassword = 'Please confirm your password';
    else if (formData.password !== formData.confirmPassword)
      newErrors.confirmPassword = 'Passwords do not match';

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
      await register(formData.name, formData.email, formData.password, formData.confirmPassword);
      navigate('/');
    } catch (err) {
      setServerError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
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
          <h3 className="auth-left-title">Join ShopEZ today!</h3>
          <p className="auth-left-text">
            Create your free account and start shopping thousands of products at great prices.
          </p>
          <div className="auth-features">
            <div className="auth-feature">
              <i className="bi bi-gift-fill"></i>
              <span>Exclusive Deals</span>
            </div>
            <div className="auth-feature">
              <i className="bi bi-clock-history"></i>
              <span>Order Tracking</span>
            </div>
            <div className="auth-feature">
              <i className="bi bi-person-heart"></i>
              <span>Personalized Experience</span>
            </div>
          </div>
        </div>

        {/* Right Panel */}
        <div className="auth-right">
          <div className="auth-form-wrapper">
            <h2 className="auth-title">Create Account</h2>
            <p className="auth-subtitle">
              Already have an account?{' '}
              <Link to="/login" className="auth-link">Sign in</Link>
            </p>

            {serverError && (
              <div className="alert alert-danger d-flex align-items-center gap-2" role="alert">
                <i className="bi bi-exclamation-triangle-fill"></i>
                {serverError}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              {/* Name */}
              <div className="mb-3">
                <label htmlFor="regName" className="form-label auth-label">Full Name</label>
                <div className="input-group auth-input-group">
                  <span className="input-group-text auth-input-icon">
                    <i className="bi bi-person-fill"></i>
                  </span>
                  <input
                    id="regName"
                    type="text"
                    name="name"
                    className={`form-control auth-input ${errors.name ? 'is-invalid' : ''}`}
                    placeholder="John Doe"
                    value={formData.name}
                    onChange={handleChange}
                    autoComplete="name"
                  />
                  {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                </div>
              </div>

              {/* Email */}
              <div className="mb-3">
                <label htmlFor="regEmail" className="form-label auth-label">Email Address</label>
                <div className="input-group auth-input-group">
                  <span className="input-group-text auth-input-icon">
                    <i className="bi bi-envelope-fill"></i>
                  </span>
                  <input
                    id="regEmail"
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

              {/* Password */}
              <div className="mb-3">
                <label htmlFor="regPassword" className="form-label auth-label">Password</label>
                <div className="input-group auth-input-group">
                  <span className="input-group-text auth-input-icon">
                    <i className="bi bi-lock-fill"></i>
                  </span>
                  <input
                    id="regPassword"
                    type={showPw ? 'text' : 'password'}
                    name="password"
                    className={`form-control auth-input ${errors.password ? 'is-invalid' : ''}`}
                    placeholder="Min 6 characters"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="input-group-text auth-input-icon btn-toggle-pw"
                    onClick={() => setShowPw(!showPw)}
                  >
                    <i className={`bi ${showPw ? 'bi-eye-slash-fill' : 'bi-eye-fill'}`}></i>
                  </button>
                  {errors.password && <div className="invalid-feedback">{errors.password}</div>}
                </div>
                {/* Password Strength */}
                {formData.password && (
                  <div className="password-strength mt-2">
                    <div className="strength-bar">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <div
                          key={i}
                          className={`strength-segment ${i <= strength.score ? `bg-${strength.color}` : ''}`}
                        ></div>
                      ))}
                    </div>
                    <small className={`text-${strength.color}`}>{strength.label}</small>
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div className="mb-4">
                <label htmlFor="regConfirmPw" className="form-label auth-label">Confirm Password</label>
                <div className="input-group auth-input-group">
                  <span className="input-group-text auth-input-icon">
                    <i className="bi bi-lock-fill"></i>
                  </span>
                  <input
                    id="regConfirmPw"
                    type={showConfirmPw ? 'text' : 'password'}
                    name="confirmPassword"
                    className={`form-control auth-input ${errors.confirmPassword ? 'is-invalid' : formData.confirmPassword && formData.password === formData.confirmPassword ? 'is-valid' : ''}`}
                    placeholder="Re-enter your password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    className="input-group-text auth-input-icon btn-toggle-pw"
                    onClick={() => setShowConfirmPw(!showConfirmPw)}
                  >
                    <i className={`bi ${showConfirmPw ? 'bi-eye-slash-fill' : 'bi-eye-fill'}`}></i>
                  </button>
                  {errors.confirmPassword && <div className="invalid-feedback">{errors.confirmPassword}</div>}
                  {formData.confirmPassword && formData.password === formData.confirmPassword && (
                    <div className="valid-feedback">Passwords match!</div>
                  )}
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-auth-submit w-100"
                disabled={loading}
                id="registerSubmitBtn"
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    Creating account...
                  </>
                ) : (
                  <>
                    <i className="bi bi-person-plus-fill me-2"></i>Create Account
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

export default Register;
