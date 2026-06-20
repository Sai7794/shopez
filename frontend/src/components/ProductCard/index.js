import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { cartAPI } from '../../services/api';

const StarRating = ({ rating }) => {
  return (
    <div className="star-rating">
      {[1, 2, 3, 4, 5].map((star) => (
        <i
          key={star}
          className={`bi ${star <= Math.round(rating) ? 'bi-star-fill' : star - 0.5 <= rating ? 'bi-star-half' : 'bi-star'}`}
        ></i>
      ))}
      <span className="ms-1 rating-value">({rating.toFixed(1)})</span>
    </div>
  );
};

const ProductCard = ({ product, onCartUpdate }) => {
  const { isAuthenticated, fetchCartCount } = useAuth();
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState('');

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    setAdding(true);
    setError('');
    try {
      await cartAPI.add(product._id, 1);
      setAdded(true);
      await fetchCartCount();
      if (onCartUpdate) onCartUpdate();
      setTimeout(() => setAdded(false), 2000);
    } catch (err) {
      setError(err.message || 'Failed to add to cart');
      setTimeout(() => setError(''), 3000);
    } finally {
      setAdding(false);
    }
  };

  const handleBuyNow = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      await cartAPI.add(product._id, 1);
      await fetchCartCount();
      navigate('/checkout');
    } catch (err) {
      navigate('/checkout');
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div className="product-card">
      <Link to={`/product/${product._id}`} className="text-decoration-none">
        <div className="product-image-wrapper">
          <img
            src={product.image}
            alt={product.name}
            className="product-image"
            onError={(e) => {
              e.target.src = `https://via.placeholder.com/400x300/1a1a2e/6c63ff?text=${encodeURIComponent(product.name.slice(0, 10))}`;
            }}
            loading="lazy"
          />
          {product.stock === 0 && (
            <div className="out-of-stock-overlay">
              <span>Out of Stock</span>
            </div>
          )}
          {product.isFeatured && (
            <span className="featured-badge">
              <i className="bi bi-star-fill me-1"></i>Featured
            </span>
          )}
          {product.stock > 0 && product.stock <= 10 && (
            <span className="low-stock-badge">Only {product.stock} left!</span>
          )}
        </div>
      </Link>

      <div className="product-card-body">
        <div className="product-category">{product.category}</div>
        <Link to={`/product/${product._id}`} className="text-decoration-none">
          <h6 className="product-name">{product.name}</h6>
        </Link>
        <StarRating rating={product.rating || 0} />

        <div className="product-price-row">
          <span className="product-price">{formatPrice(product.price)}</span>
          {product.originalPrice && (
            <span className="product-original-price">{formatPrice(product.originalPrice)}</span>
          )}
        </div>

        {error && <div className="alert alert-danger py-1 px-2 small mb-2">{error}</div>}

        <div className="product-actions">
          <button
            className={`btn btn-cart ${added ? 'btn-success' : ''}`}
            onClick={handleAddToCart}
            disabled={adding || product.stock === 0}
          >
            {adding ? (
              <span className="spinner-border spinner-border-sm me-1"></span>
            ) : added ? (
              <i className="bi bi-check2 me-1"></i>
            ) : (
              <i className="bi bi-cart-plus me-1"></i>
            )}
            {added ? 'Added!' : 'Add to Cart'}
          </button>

          <button
            className="btn btn-buy"
            onClick={handleBuyNow}
            disabled={product.stock === 0}
          >
            <i className="bi bi-lightning-fill me-1"></i>Buy Now
          </button>
        </div>
      </div>
    </div>
  );
};

export { StarRating };
export default ProductCard;
