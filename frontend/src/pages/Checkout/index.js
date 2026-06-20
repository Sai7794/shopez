import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { cartAPI, transactionAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const Checkout = () => {
  const { updateCartCount } = useAuth();
  const navigate = useNavigate();
  const [cartData, setCartData] = useState({ items: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [shippingAddress, setShippingAddress] = useState({
    street: '', city: '', state: '', zipCode: '', country: 'India',
  });
  const [paymentMethod, setPaymentMethod] = useState('Card');
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const res = await cartAPI.get();
        if (res.data.items.length === 0) { navigate('/cart'); return; }
        setCartData(res.data);
      } catch { navigate('/cart'); }
      finally { setLoading(false); }
    };
    fetchCart();
  }, [navigate]);

  const formatPrice = (price) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price);

  const validate = () => {
    const errs = {};
    if (!shippingAddress.street.trim()) errs.street = 'Street address is required';
    if (!shippingAddress.city.trim()) errs.city = 'City is required';
    if (!shippingAddress.state.trim()) errs.state = 'State is required';
    if (!shippingAddress.zipCode.trim()) errs.zipCode = 'ZIP code is required';
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setShippingAddress((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) setFormErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handlePlaceOrder = async () => {
    if (!validate()) return;
    setPlacing(true);
    setError('');
    try {
      await transactionAPI.create({ shippingAddress, paymentMethod });
      updateCartCount(0);
      setSuccess(true);
    } catch (err) {
      setError(err.message || 'Failed to place order. Please try again.');
    } finally {
      setPlacing(false);
    }
  };

  if (loading) return (
    <div className="container py-5 text-center">
      <div className="spinner-border text-primary" style={{ width: '3rem', height: '3rem' }}></div>
    </div>
  );

  if (success) return (
    <div className="checkout-success">
      <div className="success-card">
        <div className="success-animation">
          <div className="success-circle">
            <i className="bi bi-check-lg"></i>
          </div>
        </div>
        <h2>Order Placed Successfully! 🎉</h2>
        <p className="text-muted">Thank you for shopping with ShopEZ. Your order is confirmed!</p>
        <div className="success-actions">
          <button className="btn btn-primary" onClick={() => navigate('/')}>
            <i className="bi bi-bag-fill me-2"></i>Continue Shopping
          </button>
          <button className="btn btn-outline-primary" onClick={() => navigate('/profile')}>
            <i className="bi bi-receipt me-2"></i>View Orders
          </button>
        </div>
      </div>
    </div>
  );

  const tax = cartData.total * 0.18;
  const grandTotal = cartData.total + tax;

  return (
    <div className="checkout-page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title"><i className="bi bi-bag-check-fill me-2"></i>Checkout</h1>
        </div>

        <div className="checkout-layout">
          {/* Left — Shipping & Payment */}
          <div className="checkout-form-panel">
            {/* Shipping Address */}
            <div className="checkout-section">
              <h5 className="checkout-section-title">
                <i className="bi bi-geo-alt-fill me-2 text-primary"></i>Shipping Address
              </h5>
              <div className="row g-3">
                <div className="col-12">
                  <label className="form-label">Street Address *</label>
                  <input
                    type="text"
                    name="street"
                    className={`form-control shopez-input ${formErrors.street ? 'is-invalid' : ''}`}
                    placeholder="123 Main Street, Apartment 4B"
                    value={shippingAddress.street}
                    onChange={handleChange}
                  />
                  {formErrors.street && <div className="invalid-feedback">{formErrors.street}</div>}
                </div>
                <div className="col-md-6">
                  <label className="form-label">City *</label>
                  <input
                    type="text"
                    name="city"
                    className={`form-control shopez-input ${formErrors.city ? 'is-invalid' : ''}`}
                    placeholder="Mumbai"
                    value={shippingAddress.city}
                    onChange={handleChange}
                  />
                  {formErrors.city && <div className="invalid-feedback">{formErrors.city}</div>}
                </div>
                <div className="col-md-6">
                  <label className="form-label">State *</label>
                  <input
                    type="text"
                    name="state"
                    className={`form-control shopez-input ${formErrors.state ? 'is-invalid' : ''}`}
                    placeholder="Maharashtra"
                    value={shippingAddress.state}
                    onChange={handleChange}
                  />
                  {formErrors.state && <div className="invalid-feedback">{formErrors.state}</div>}
                </div>
                <div className="col-md-6">
                  <label className="form-label">ZIP Code *</label>
                  <input
                    type="text"
                    name="zipCode"
                    className={`form-control shopez-input ${formErrors.zipCode ? 'is-invalid' : ''}`}
                    placeholder="400001"
                    value={shippingAddress.zipCode}
                    onChange={handleChange}
                  />
                  {formErrors.zipCode && <div className="invalid-feedback">{formErrors.zipCode}</div>}
                </div>
                <div className="col-md-6">
                  <label className="form-label">Country</label>
                  <input
                    type="text"
                    name="country"
                    className="form-control shopez-input"
                    value={shippingAddress.country}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="checkout-section">
              <h5 className="checkout-section-title">
                <i className="bi bi-credit-card-fill me-2 text-primary"></i>Payment Method
              </h5>
              <div className="payment-methods">
                {['Card', 'UPI', 'Net Banking', 'Cash on Delivery'].map((method) => (
                  <label key={method} className={`payment-option ${paymentMethod === method ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method}
                      checked={paymentMethod === method}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                    />
                    <i className={`bi ${method === 'Card' ? 'bi-credit-card' : method === 'UPI' ? 'bi-phone' : method === 'Net Banking' ? 'bi-bank' : 'bi-cash-coin'} me-2`}></i>
                    {method}
                  </label>
                ))}
              </div>
            </div>

            {error && (
              <div className="alert alert-danger"><i className="bi bi-exclamation-triangle-fill me-2"></i>{error}</div>
            )}
          </div>

          {/* Right — Order Summary */}
          <div className="checkout-summary-panel">
            <div className="cart-summary-card">
              <h5 className="summary-title">Order Summary</h5>

              <div className="checkout-items-list">
                {cartData.items.map((item) => (
                  <div key={item._id} className="checkout-item">
                    <img
                      src={item.product?.image}
                      alt={item.product?.name}
                      className="checkout-item-img"
                      onError={(e) => { e.target.src = 'https://via.placeholder.com/50'; }}
                    />
                    <div className="checkout-item-info">
                      <div className="checkout-item-name">{item.product?.name}</div>
                      <div className="checkout-item-qty">Qty: {item.quantity}</div>
                    </div>
                    <div className="checkout-item-price">
                      {formatPrice(item.product?.price * item.quantity)}
                    </div>
                  </div>
                ))}
              </div>

              <hr />
              <div className="summary-row"><span>Subtotal</span><span>{formatPrice(cartData.total)}</span></div>
              <div className="summary-row"><span>Shipping</span><span className="text-success">FREE</span></div>
              <div className="summary-row"><span>GST (18%)</span><span>{formatPrice(tax)}</span></div>
              <hr />
              <div className="summary-row summary-total">
                <span>Grand Total</span>
                <span>{formatPrice(grandTotal)}</span>
              </div>

              <button
                className="btn btn-checkout w-100 mt-3"
                onClick={handlePlaceOrder}
                disabled={placing}
                id="placeOrderBtn"
              >
                {placing ? (
                  <><span className="spinner-border spinner-border-sm me-2"></span>Placing Order...</>
                ) : (
                  <><i className="bi bi-bag-check-fill me-2"></i>Place Order — {formatPrice(grandTotal)}</>
                )}
              </button>

              <div className="security-badges mt-3">
                <div className="security-badge"><i className="bi bi-shield-fill-check text-success"></i><span>Secure Checkout</span></div>
                <div className="security-badge"><i className="bi bi-lock-fill text-primary"></i><span>SSL Protected</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
