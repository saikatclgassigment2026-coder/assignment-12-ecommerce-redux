import { Check, Minus, Plus, ShoppingCart, Star, X } from 'lucide-react'
import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { addToCart } from '../store/slices/cartSlice'

export default function ProductModal({ product, onClose }) {
  const dispatch = useDispatch()
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)

  if (!product) return null

  const handleAdd = () => {
    dispatch(addToCart({ product, quantity }))
    setAdded(true)
    setTimeout(() => setAdded(false), 1200)
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close modal">
          <X size={20} />
        </button>

        <div className="modal-grid">
          <div className="modal-image-box">
            <img src={product.image} alt={product.title} />
          </div>

          <div className="modal-info">
            <span className="category-pill">{product.category}</span>
            <h2>{product.title}</h2>

            <div className="rating-row">
              <span className="rating-badge">
                <Star size={14} fill="currentColor" />
                {product.rating?.rate?.toFixed(1) || '4.0'}
              </span>
              <span className="rating-count">{product.rating?.count || 0} verified ratings</span>
            </div>

            <div className="modal-price">${Number(product.price).toFixed(2)}</div>

            <p className="modal-desc">{product.description}</p>

            <div className="modal-controls">
              <div className="qty-stepper lg">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease"
                >
                  <Minus size={15} />
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase"
                >
                  <Plus size={15} />
                </button>
              </div>

              <button type="button" className="btn-primary" onClick={handleAdd}>
                {added ? <Check size={17} /> : <ShoppingCart size={17} />}
                {added ? 'Added to Cart' : `Add ${quantity} to Cart`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
