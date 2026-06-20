import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import ProductCard from '../../components/ProductCard';
import { productsAPI } from '../../services/api';

const CATEGORIES = ['all', 'Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports', 'Beauty', 'Toys', 'Automotive', 'Food', 'Other'];
const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
];

const Home = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [featuredLoading, setFeaturedLoading] = useState(true);
  const [error, setError] = useState('');
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState('newest');
  const [cartRefresh, setCartRefresh] = useState(0);

  const searchQuery = searchParams.get('search') || '';

  const fetchProducts = useCallback(async (page = 1) => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 12, sort };
      if (searchQuery) params.search = searchQuery;
      if (category !== 'all') params.category = category;

      const res = await productsAPI.getAll(params);
      setProducts(res.data.products);
      setPagination({ page: res.data.page, pages: res.data.pages, total: res.data.total });
    } catch (err) {
      setError('Failed to load products. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [searchQuery, category, sort]);

  const fetchFeatured = useCallback(async () => {
    try {
      const res = await productsAPI.getFeatured();
      setFeaturedProducts(res.data.products);
    } catch (err) {
      console.error('Featured fetch error:', err);
    } finally {
      setFeaturedLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts(1);
  }, [fetchProducts]);

  useEffect(() => {
    if (!searchQuery) fetchFeatured();
  }, [fetchFeatured, searchQuery]);

  const handlePageChange = (newPage) => {
    fetchProducts(newPage);
    window.scrollTo({ top: document.getElementById('products-section')?.offsetTop - 80 || 0, behavior: 'smooth' });
  };

  const handleCartUpdate = () => setCartRefresh((r) => r + 1);

  const categoryIcons = useMemo(() => ({
    all: 'bi-grid-3x3-gap-fill', Electronics: 'bi-cpu-fill', Clothing: 'bi-bag-fill',
    Books: 'bi-book-fill', 'Home & Garden': 'bi-house-fill', Sports: 'bi-trophy-fill',
    Beauty: 'bi-flower2', Toys: 'bi-controller', Automotive: 'bi-car-front-fill',
    Food: 'bi-cup-hot-fill', Other: 'bi-three-dots',
  }), []);

  return (
    <div className="home-page">
      {/* Hero Section */}
      {!searchQuery && (
        <section className="hero-section">
          <div className="hero-content">
            <div className="hero-badge">
              <i className="bi bi-lightning-fill me-2"></i>New Arrivals Daily
            </div>
            <h1 className="hero-title">
              Shop Smarter,<br />
              <span className="hero-gradient-text">Live Better</span>
            </h1>
            <p className="hero-subtitle">
              Discover thousands of premium products at unbeatable prices.
              Fast delivery, easy returns, and 24/7 support.
            </p>
            <div className="hero-cta">
              <a href="#products-section" className="btn btn-hero-primary">
                <i className="bi bi-bag-fill me-2"></i>Shop Now
              </a>
              <Link to="/dashboard" className="btn btn-hero-secondary">
                <i className="bi bi-grid-fill me-2"></i>Dashboard
              </Link>
            </div>
            <div className="hero-stats">
              <div className="hero-stat">
                <span className="stat-num">10K+</span>
                <span className="stat-label">Products</span>
              </div>
              <div className="hero-stat">
                <span className="stat-num">50K+</span>
                <span className="stat-label">Customers</span>
              </div>
              <div className="hero-stat">
                <span className="stat-num">99%</span>
                <span className="stat-label">Satisfaction</span>
              </div>
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-orb"></div>
            <div className="hero-float-card card-1">
              <i className="bi bi-shield-fill-check text-success"></i>
              <span>Secure Payments</span>
            </div>
            <div className="hero-float-card card-2">
              <i className="bi bi-truck text-primary"></i>
              <span>Free Delivery</span>
            </div>
            <div className="hero-float-card card-3">
              <i className="bi bi-arrow-counterclockwise text-warning"></i>
              <span>Easy Returns</span>
            </div>
          </div>
        </section>
      )}

      {/* Search Results Banner */}
      {searchQuery && (
        <div className="search-banner">
          <div className="container">
            <div className="d-flex align-items-center justify-content-between">
              <div>
                <h4 className="mb-1">
                  <i className="bi bi-search me-2 text-primary"></i>
                  Results for "{searchQuery}"
                </h4>
                <span className="text-muted">{pagination.total} products found</span>
              </div>
              <button
                className="btn btn-outline-secondary"
                onClick={() => setSearchParams({})}
              >
                <i className="bi bi-x-lg me-1"></i>Clear Search
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Featured Products */}
      {!searchQuery && featuredProducts.length > 0 && (
        <section className="featured-section">
          <div className="container">
            <div className="section-header">
              <div>
                <h2 className="section-title">
                  <i className="bi bi-star-fill text-warning me-2"></i>Featured Products
                </h2>
                <p className="section-subtitle">Handpicked premium selections just for you</p>
              </div>
            </div>
            {featuredLoading ? (
              <div className="text-center py-4">
                <div className="spinner-border text-primary"></div>
              </div>
            ) : (
              <div className="products-grid">
                {featuredProducts.map((p) => (
                  <ProductCard key={p._id} product={p} onCartUpdate={handleCartUpdate} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Categories */}
      {!searchQuery && (
        <section className="categories-section">
          <div className="container">
            <div className="section-header">
              <h2 className="section-title">Shop by Category</h2>
            </div>
            <div className="categories-grid">
              {CATEGORIES.filter(c => c !== 'all').map((cat) => (
                <button
                  key={cat}
                  className={`category-chip ${category === cat ? 'active' : ''}`}
                  onClick={() => setCategory(cat)}
                >
                  <i className={`bi ${categoryIcons[cat]} category-icon`}></i>
                  <span>{cat}</span>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* All Products */}
      <section className="products-section" id="products-section">
        <div className="container">
          <div className="products-header">
            <div>
              <h2 className="section-title">
                {searchQuery ? 'Search Results' : category !== 'all' ? category : 'All Products'}
              </h2>
              <span className="text-muted">{pagination.total} items</span>
            </div>

            <div className="products-filters">
              {/* Category Filter */}
              <select
                className="form-select filter-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label="Filter by category"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c === 'all' ? 'All Categories' : c}</option>
                ))}
              </select>

              {/* Sort */}
              <select
                className="form-select filter-select"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="Sort products"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <div className="products-skeleton">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="skeleton-card">
                  <div className="skeleton-img"></div>
                  <div className="skeleton-body">
                    <div className="skeleton-line"></div>
                    <div className="skeleton-line short"></div>
                    <div className="skeleton-line shorter"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="empty-state">
              <i className="bi bi-exclamation-triangle-fill text-warning"></i>
              <h5>{error}</h5>
              <button className="btn btn-primary" onClick={() => fetchProducts(1)}>Retry</button>
            </div>
          ) : products.length === 0 ? (
            <div className="empty-state">
              <i className="bi bi-search"></i>
              <h5>No products found</h5>
              <p className="text-muted">Try a different search or category</p>
              <button className="btn btn-primary" onClick={() => { setCategory('all'); setSearchParams({}); }}>
                Browse All Products
              </button>
            </div>
          ) : (
            <>
              <div className="products-grid">
                {products.map((p) => (
                  <ProductCard key={p._id} product={p} onCartUpdate={handleCartUpdate} />
                ))}
              </div>

              {/* Pagination */}
              {pagination.pages > 1 && (
                <div className="pagination-wrapper">
                  <nav aria-label="Products pagination">
                    <ul className="pagination shopez-pagination">
                      <li className={`page-item ${pagination.page === 1 ? 'disabled' : ''}`}>
                        <button className="page-link" onClick={() => handlePageChange(pagination.page - 1)}>
                          <i className="bi bi-chevron-left"></i>
                        </button>
                      </li>
                      {[...Array(pagination.pages)].map((_, i) => (
                        <li key={i + 1} className={`page-item ${pagination.page === i + 1 ? 'active' : ''}`}>
                          <button className="page-link" onClick={() => handlePageChange(i + 1)}>{i + 1}</button>
                        </li>
                      ))}
                      <li className={`page-item ${pagination.page === pagination.pages ? 'disabled' : ''}`}>
                        <button className="page-link" onClick={() => handlePageChange(pagination.page + 1)}>
                          <i className="bi bi-chevron-right"></i>
                        </button>
                      </li>
                    </ul>
                  </nav>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;
