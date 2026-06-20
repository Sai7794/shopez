import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { productsAPI, cartAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { StarRating } from '../../components/ProductCard';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, fetchCartCount } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [cartError, setCartError] = useState('');

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await productsAPI.getById(id);
        setProduct(res.data.product);
      } catch (err) {
        setError('Product not found');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const formatPrice = (price) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price);

  const handleAddToCart = async () => {
    if (!isAuthenticated) { navigate('/login'); return; }
    setAdding(true);
    setCartError('');
    try {
      await cartAPI.add(product._id, quantity);
      setAdded(true);
      await fetchCartCount();
      setTimeout(() => setAdded(false), 3000);
    } catch (err) {
      setCartError(err.message || 'Failed to add to cart');
    } finally {
      setAdding(false);
    }
  };

  const handleBuyNow = async () => {
    if (!isAuthenticated) { navigate('/login'); return; }
    try {
      await cartAPI.add(product._id, quantity);
      await fetchCartCount();
    } catch {}
    navigate('/checkout');
  };

  if (loading) return (
    <div className="container py-5">
      <div className="row g-4">
        <div className="col-md-5"><div className="skeleton-img" style={{ height: 400, borderRadius: 16 }}></div></div>
        <div className="col-md-7">
          {[...Array(6)].map((_, i) => <div key={i} className="skeleton-line mb-3" style={{ height: 24 - i }}></div>)}
        </div>
      </div>
    </div>
  );

  if (error || !product) return (
    <div className="container py-5 text-center">
      <div className="empty-state">
        <i className="bi bi-exclamation-triangle-fill text-warning" style={{ fontSize: '4rem' }}></i>
        <h4 className="mt-3">{error || 'Product not found'}</h4>
        <button className="btn btn-primary mt-3" onClick={() => navigate('/')}>Back to Home</button>
      </div>
    </div>
  );

  return (
    <div className="product-detail-page">
      <div className="container">
        {/* Breadcrumb */}
        <nav aria-label="breadcrumb" className="mb-4">
          <ol className="breadcrumb shopez-breadcrumb">
            <li className="breadcrumb-item"><a href="/">Home</a></li>
            <li className="breadcrumb-item"><a href={`/?category=${product.category}`}>{product.category}</a></li>
            <li className="breadcrumb-item active">{product.name}</li>
          </ol>
        </nav>

        <div className="product-detail-grid">
          {/* Image */}
          <div className="product-detail-image-wrapper">
            <img
              src={product.image}
              alt={product.name}
              className="product-detail-image"
              onError={(e) => { e.target.src = 'https://via.placeholder.com/600x500'; }}
            />
            {product.isFeatured && (
              <div className="detail-featured-badge">
                <i className="bi bi-star-fill me-1"></i>Featured
              </div>
            )}
          </div>

          {/* Info */}
          <div className="product-detail-info">
            <div className="detail-category">{product.category}</div>
            <h1 className="detail-name">{product.name}</h1>
            <StarRating rating={product.rating || 0} />

            <div className="detail-price">{formatPrice(product.price)}</div>

            {/* Stock Status */}
            <div className="detail-stock">
              {product.stock === 0 ? (
                <span className="badge bg-danger fs-6"><i className="bi bi-x-circle-fill me-1"></i>Out of Stock</span>
              ) : product.stock <= 10 ? (
                <span className="badge bg-warning text-dark fs-6"><i className="bi bi-exclamation-triangle-fill me-1"></i>Only {product.stock} left!</span>
              ) : (
                <span className="badge bg-success fs-6"><i className="bi bi-check-circle-fill me-1"></i>In Stock ({product.stock} available)</span>
              )}
            </div>

            <hr className="detail-divider" />

            {/* Description */}
            <div className="detail-description">
              <h5>Description</h5>
              <p>{product.description}</p>
            </div>

            {/* Quantity */}
            {product.stock > 0 && (
              <div className="detail-quantity">
                <label className="detail-qty-label">Quantity:</label>
                <div className="detail-qty-controls">
                  <button
                    className="qty-btn"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                  >
                    <i className="bi bi-dash"></i>
                  </button>
                  <span className="qty-display">{quantity}</span>
                  <button
                    className="qty-btn"
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    disabled={quantity >= product.stock}
                  >
                    <i className="bi bi-plus"></i>
                  </button>
                </div>
                <span className="detail-qty-total">
                  Total: {formatPrice(product.price * quantity)}
                </span>
              </div>
            )}

            {cartError && (
              <div className="alert alert-danger py-2">{cartError}</div>
            )}

            {added && (
              <div className="alert alert-success py-2">
                <i className="bi bi-check-circle-fill me-2"></i>Added to cart successfully!
              </div>
            )}

            {/* Action Buttons */}
            <div className="detail-actions">
              <button
                className={`btn btn-detail-cart ${added ? 'btn-success' : ''}`}
                onClick={handleAddToCart}
                disabled={adding || product.stock === 0}
                id="addToCartBtn"
              >
                {adding ? (
                  <span className="spinner-border spinner-border-sm me-2"></span>
                ) : (
                  <i className={`bi ${added ? 'bi-check2' : 'bi-cart-plus'} me-2`}></i>
                )}
                {added ? 'Added to Cart!' : 'Add to Cart'}
              </button>

              <button
                className="btn btn-detail-buy"
                onClick={handleBuyNow}
                disabled={product.stock === 0}
                id="buyNowBtn"
              >
                <i className="bi bi-lightning-fill me-2"></i>Buy Now
              </button>
            </div>

            {/* Product Meta */}
            <div className="detail-meta">
              <div className="meta-item">
                <i className="bi bi-shield-fill-check text-success"></i>
                <span>Secure Payment</span>
              </div>
              <div className="meta-item">
                <i className="bi bi-truck text-primary"></i>
                <span>Free Delivery</span>
              </div>
              <div className="meta-item">
                <i className="bi bi-arrow-counterclockwise text-warning"></i>
                <span>Easy Returns</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
