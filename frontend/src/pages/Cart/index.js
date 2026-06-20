import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import CartCard from '../../components/CartCard';
import { cartAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const Cart = () => {
  const { updateCartCount } = useAuth();
  const navigate = useNavigate();
  const [cartData, setCartData] = useState({ items: [], total: 0, itemCount: 0 });
  const [loading, setLoading] = useState(true);
  const [clearing, setClearing] = useState(false);

  const fetchCart = useCallback(async () => {
    try {
      const res = await cartAPI.get();
      setCartData(res.data);
      updateCartCount(res.data.itemCount || 0);
    } catch (err) {
      console.error('Cart fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [updateCartCount]);

  useEffect(() => { fetchCart(); }, [fetchCart]);

  const handleClearCart = async () => {
    if (!window.confirm('Clear all items from your cart?')) return;
    setClearing(true);
    try {
      await cartAPI.clear();
      setCartData({ items: [], total: 0, itemCount: 0 });
      updateCartCount(0);
    } catch (err) {
      console.error(err);
    } finally {
      setClearing(false);
    }
  };

  const formatPrice = (price) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price);

  if (loading) return (
    <div className="container py-5 text-center">
      <div className="spinner-border text-primary" style={{ width: '3rem', height: '3rem' }}></div>
      <p className="mt-3 text-muted">Loading your cart...</p>
    </div>
  );

  return (
    <div className="cart-page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">
            <i className="bi bi-cart3 me-2"></i>My Cart
          </h1>
          <span className="page-subtitle">{cartData.itemCount} item{cartData.itemCount !== 1 ? 's' : ''}</span>
        </div>

        {cartData.items.length === 0 ? (
          <div className="empty-state">
            <i className="bi bi-cart-x"></i>
            <h4>Your cart is empty</h4>
            <p className="text-muted">Add items from the store to get started</p>
            <Link to="/" className="btn btn-primary">
              <i className="bi bi-bag-fill me-2"></i>Browse Products
            </Link>
          </div>
        ) : (
          <div className="cart-layout">
            {/* Cart Items */}
            <div className="cart-items-panel">
              <div className="cart-items-header">
                <span className="fw-semibold">{cartData.itemCount} Items in Cart</span>
                <button
                  className="btn btn-link text-danger p-0"
                  onClick={handleClearCart}
                  disabled={clearing}
                >
                  {clearing ? <span className="spinner-border spinner-border-sm"></span> : (
                    <><i className="bi bi-trash3 me-1"></i>Clear All</>
                  )}
                </button>
              </div>

              <div className="cart-items-list">
                {cartData.items.map((item) => (
                  <CartCard
                    key={item._id || item.product?._id}
                    item={item}
                    onUpdate={fetchCart}
                    onRemove={fetchCart}
                  />
                ))}
              </div>
            </div>

            {/* Order Summary */}
            <div className="cart-summary-panel">
              <div className="cart-summary-card">
                <h5 className="summary-title">Order Summary</h5>

                <div className="summary-row">
                  <span>Subtotal ({cartData.itemCount} items)</span>
                  <span>{formatPrice(cartData.total)}</span>
                </div>
                <div className="summary-row">
                  <span>Shipping</span>
                  <span className="text-success fw-semibold">FREE</span>
                </div>
                <div className="summary-row">
                  <span>Tax (GST 18%)</span>
                  <span>{formatPrice(cartData.total * 0.18)}</span>
                </div>
                <hr />
                <div className="summary-row summary-total">
                  <span>Total Amount</span>
                  <span>{formatPrice(cartData.total * 1.18)}</span>
                </div>

                <button
                  className="btn btn-checkout w-100 mt-3"
                  onClick={() => navigate('/checkout')}
                  id="proceedToCheckoutBtn"
                >
                  <i className="bi bi-bag-check-fill me-2"></i>
                  Proceed to Checkout
                </button>

                <Link to="/" className="btn btn-continue w-100 mt-2">
                  <i className="bi bi-arrow-left me-2"></i>
                  Continue Shopping
                </Link>

                {/* Security badges */}
                <div className="security-badges mt-3">
                  <div className="security-badge">
                    <i className="bi bi-shield-fill-check text-success"></i>
                    <span>Secure Checkout</span>
                  </div>
                  <div className="security-badge">
                    <i className="bi bi-lock-fill text-primary"></i>
                    <span>SSL Encrypted</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
