import {
  AlertTriangle,
  Database,
  RefreshCw,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import ProductCard from '../components/ProductCard'
import ProductModal from '../components/ProductModal'
import {
  fetchProducts,
  loadFallbackCatalog,
  resetFilters,
  selectCategories,
  selectFilteredAndSortedProducts,
  selectMaxCatalogPrice,
  selectProductFilters,
  selectTotalProductCount,
  setMaxPrice,
  setMinRating,
  setSearchQuery,
  setSelectedCategory,
  setSimulateApiError,
  setSortBy,
} from '../store/slices/productsSlice'

export default function CatalogPage() {
  const dispatch = useDispatch()
  const products = useSelector(selectFilteredAndSortedProducts)
  const totalCount = useSelector(selectTotalProductCount)
  const categories = useSelector(selectCategories)
  const maxCatalogPrice = useSelector(selectMaxCatalogPrice)
  const filters = useSelector(selectProductFilters)
  const status = useSelector((state) => state.products.status)
  const error = useSelector((state) => state.products.error)
  const simulateApiError = useSelector((state) => state.products.simulateApiError)
  const usingFallback = useSelector((state) => state.products.usingFallback)

  const [selectedProduct, setSelectedProduct] = useState(null)

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchProducts({ simulateError: simulateApiError }))
    }
  }, [dispatch, status, simulateApiError])

  const handleRefresh = (forceError = simulateApiError) => {
    dispatch(fetchProducts({ simulateError: forceError }))
  }

  return (
    <div className="page-container">
      <section className="hero-banner">
        <div>
          <span className="hero-eyebrow">
            <Sparkles size={14} /> Redux Toolkit • Fake Store REST API
          </span>
          <h1>Curated Tech, Fashion & Lifestyle</h1>
          <p>
            Powered by <code>createEntityAdapter</code>, <code>createAsyncThunk</code>, memoized{' '}
            <code>createSelector</code> filtering, custom logging middleware, and persisted cart
            state.
          </p>
        </div>

        <div className="hero-controls">
          <label className="toggle-pill" title="Simulate API failure to test rejected thunk state">
            <input
              type="checkbox"
              checked={simulateApiError}
              onChange={(e) => dispatch(setSimulateApiError(e.target.checked))}
            />
            <span>Simulate API Failure</span>
          </label>
          <button
            type="button"
            className="btn-outline"
            onClick={() => handleRefresh(simulateApiError)}
            disabled={status === 'loading'}
          >
            <RefreshCw size={16} className={status === 'loading' ? 'spin' : ''} />
            Refetch API
          </button>
        </div>
      </section>

      {usingFallback && (
        <div className="info-banner">
          <Database size={16} />
          <span>
            Showing offline backup catalog because live Fake Store API was unavailable. Click
            &ldquo;Refetch API&rdquo; anytime to retry live fetch.
          </span>
        </div>
      )}

      <section className="filter-toolbar">
        <div className="search-box">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search products by title, category, or description..."
            value={filters.searchQuery}
            onChange={(e) => dispatch(setSearchQuery(e.target.value))}
          />
        </div>

        <div className="filter-selects">
          <div className="filter-group">
            <SlidersHorizontal size={15} />
            <select
              value={filters.sortBy}
              onChange={(e) => dispatch(setSortBy(e.target.value))}
              aria-label="Sort products"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating-desc">Highest Rated</option>
              <option value="name-asc">Title: A to Z</option>
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="rating-filter">Min Rating:</label>
            <select
              id="rating-filter"
              value={filters.minRating}
              onChange={(e) => dispatch(setMinRating(e.target.value))}
            >
              <option value="0">All Ratings</option>
              <option value="3">3.0+ Stars</option>
              <option value="4">4.0+ Stars</option>
              <option value="4.5">4.5+ Stars</option>
            </select>
          </div>

          <div className="filter-group range-group">
            <label htmlFor="price-range">Max: ${filters.maxPrice}</label>
            <input
              id="price-range"
              type="range"
              min="25"
              max={Math.max(1000, maxCatalogPrice)}
              step="25"
              value={filters.maxPrice}
              onChange={(e) => dispatch(setMaxPrice(e.target.value))}
            />
          </div>
        </div>
      </section>

      <div className="category-pills-row">
        <div className="category-pills">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`cat-pill ${filters.selectedCategory === cat ? 'active' : ''}`}
              onClick={() => dispatch(setSelectedCategory(cat))}
            >
              {cat}
            </button>
          ))}
        </div>

        <span className="results-counter">
          Showing <strong>{products.length}</strong> of {totalCount} products
        </span>
      </div>

      {status === 'loading' && (
        <div className="products-grid">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className="skeleton-card">
              <div className="skeleton-img" />
              <div className="skeleton-line short" />
              <div className="skeleton-line" />
              <div className="skeleton-line medium" />
            </div>
          ))}
        </div>
      )}

      {status === 'failed' && (
        <div className="error-state">
          <AlertTriangle size={40} />
          <h3>Unable to Load Products</h3>
          <p>{error}</p>
          <div className="error-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                dispatch(setSimulateApiError(false))
                dispatch(fetchProducts({ simulateError: false }))
              }}
            >
              <RefreshCw size={16} />
              Retry Live API
            </button>
            <button
              type="button"
              className="btn-outline"
              onClick={() => dispatch(loadFallbackCatalog())}
            >
              <Database size={16} />
              Load Backup Catalog
            </button>
          </div>
        </div>
      )}

      {status === 'succeeded' && products.length === 0 && (
        <div className="empty-state">
          <Search size={42} />
          <h3>No Matching Products</h3>
          <p>Try clearing your search query, selecting another category, or raising max price.</p>
          <button type="button" className="btn-primary" onClick={() => dispatch(resetFilters())}>
            <RotateCcw size={16} />
            Reset All Filters
          </button>
        </div>
      )}

      {status === 'succeeded' && products.length > 0 && (
        <div className="products-grid">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onViewDetails={(item) => setSelectedProduct(item)}
            />
          ))}
        </div>
      )}

      <ProductModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </div>
  )
}
