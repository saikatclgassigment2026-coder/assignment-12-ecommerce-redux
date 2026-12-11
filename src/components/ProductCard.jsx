import { Eye, Minus, Plus, ShoppingCart, Star } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import {
  addToCart,
  decrementQuantity,
  incrementQuantity,
  selectCartItems,
} from '../store/slices/cartSlice'

export default function ProductCard({ product, onViewDetails }) {
  const dispatch = useDispatch()
  const cartItems = useSelector(selectCartItems)
  const cartItem = cartItems.find((item) => item.id === product.id)

  return (
    <article className="product-card">
      <div className="product-img-wrap" onClick={() => onViewDetails(product)}>
        <img src={product.image} alt={product.title} loading="lazy" />
        <span className="category-tag">{product.category}</span>
      </div>

      <div className="product-body">
        <div className="rating-row">
          <span className="rating-badge">
            <Star size={13} fill="currentColor" />
            {product.rating?.rate?.toFixed(1) || '4.0'}
          </span>
          <span className="rating-count">({product.rating?.count || 0} reviews)</span>
        </div>

        <h3 className="product-title" title={product.title} onClick={() => onViewDetails(product)}>
          {product.title}
        </h3>

        <p className="product-desc">{product.description}</p>

        <div className="product-footer">
          <div className="product-price">${Number(product.price).toFixed(2)}</div>

          <div className="product-actions">
            <button
              type="button"
              className="btn-icon-outline"
              onClick={() => onViewDetails(product)}
              title="Product Details"
            >
              <Eye size={16} />
            </button>

            {cartItem ? (
              <div className="qty-stepper">
                <button
                  type="button"
                  onClick={() => dispatch(decrementQuantity(product.id))}
                  aria-label="Decrease quantity"
                >
                  <Minus size={14} />
                </button>
                <span>{cartItem.quantity}</span>
                <button
                  type="button"
                  onClick={() => dispatch(incrementQuantity(product.id))}
                  aria-label="Increase quantity"
                >
                  <Plus size={14} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="btn-primary btn-sm"
                onClick={() => dispatch(addToCart({ product, quantity: 1 }))}
              >
                <ShoppingCart size={15} />
                Add
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}
