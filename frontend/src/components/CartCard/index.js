import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { cartAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const CartCard = ({ item, onUpdate, onRemove }) => {
  const { fetchCartCount } = useAuth();
  const [updating, setUpdating] = useState(false);
  const [removing, setRemoving] = useState(false);

  const product = item.product;

  const formatPrice = (price) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price);

  const handleQuantityChange = async (newQty) => {
    if (newQty < 1) return;
    if (newQty > product.stock) return;
    setUpdating(true);
    try {
      await cartAPI.update(product._id, newQty);
      await fetchCartCount();
      if (onUpdate) onUpdate();
    } catch (err) {
      console.error('Update error:', err);
    } finally {
      setUpdating(false);
    }
  };

  const handleRemove = async () => {
    setRemoving(true);
    try {
      await cartAPI.remove(product._id);
      await fetchCartCount();
      if (onRemove) onRemove();
    } catch (err) {
      console.error('Remove error:', err);
    } finally {
      setRemoving(false);
    }
  };

  if (!product) return null;

  return (
    <div className="cart-card">
      <div className="cart-product-image">
        <img
          src={product.image}
          alt={product.name}
          onError={(e) => { e.target.src = 'https://via.placeholder.com/80x80'; }}
        />
      </div>

      <div className="cart-product-info">
        <Link to={`/product/${product._id}`} className="cart-product-name">
          {product.name}
        </Link>
        <div className="cart-product-category">{product.category}</div>
        <div className="cart-product-price">{formatPrice(product.price)}</div>
      </div>

      <div className="cart-quantity-controls">
        <button
          className="qty-btn"
          onClick={() => handleQuantityChange(item.quantity - 1)}
          disabled={updating || item.quantity <= 1}
          aria-label="Decrease quantity"
        >
          <i className="bi bi-dash"></i>
        </button>
        <span className="qty-display">
          {updating ? <span className="spinner-border spinner-border-sm"></span> : item.quantity}
        </span>
        <button
          className="qty-btn"
          onClick={() => handleQuantityChange(item.quantity + 1)}
          disabled={updating || item.quantity >= product.stock}
          aria-label="Increase quantity"
        >
          <i className="bi bi-plus"></i>
        </button>
      </div>

      <div className="cart-item-total">
        {formatPrice(product.price * item.quantity)}
      </div>

      <button
        className="cart-remove-btn"
        onClick={handleRemove}
        disabled={removing}
        aria-label="Remove item"
      >
        {removing ? (
          <span className="spinner-border spinner-border-sm"></span>
        ) : (
          <i className="bi bi-trash3-fill"></i>
        )}
      </button>
    </div>
  );
};

export default CartCard;
