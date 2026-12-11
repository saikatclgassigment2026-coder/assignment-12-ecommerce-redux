import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2, Truck, X } from 'lucide-react'
import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import {
  applyCoupon,
  clearCart,
  decrementQuantity,
  incrementQuantity,
  removeCoupon,
  removeFromCart,
  selectAppliedCoupon,
  selectCartItems,
  selectCartTotals,
  selectCouponError,
  selectShippingMethod,
  setShippingMethod,
} from '../store/slices/cartSlice'

export default function CartDrawer({ isOpen, onClose }) {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const items = useSelector(selectCartItems)
  const totals = useSelector(selectCartTotals)
  const appliedCoupon = useSelector(selectAppliedCoupon)
  const couponError = useSelector(selectCouponError)
  const shippingMethod = useSelector(selectShippingMethod)
  const [couponInput, setCouponInput] = useState('')

  if (!isOpen) return null

  const handleApplyCoupon = (e) => {
    e.preventDefault()
    dispatch(applyCoupon(couponInput))
  }

  const handleProceedCheckout = () => {
    onClose()
    navigate('/checkout')
  }

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div className="drawer-title">
            <ShoppingBag size={20} />
            <h3>Shopping Cart ({items.reduce((s, i) => s + i.quantity, 0)})</h3>
          </div>
          <button type="button" className="icon-action" onClick={onClose} aria-label="Close Cart">
            <X size={20} />
          </button>
        </div>

        <div className="drawer-body">
          {items.length === 0 ? (
            <div className="empty-state compact">
              <ShoppingBag size={42} />
              <h4>Your cart is empty</h4>
              <p>Add items from the catalog. Cart state persists across page refreshes.</p>
            </div>
          ) : (
            <>
              <div className="shipping-banner">
                <Truck size={16} />
                {totals.freeShippingRemaining > 0 ? (
                  <span>
                    Add <strong>${totals.freeShippingRemaining.toFixed(2)}</strong> more for free
                    standard shipping!
                  </span>
                ) : (
                  <span>You unlocked FREE standard shipping!</span>
                )}
              </div>

              <div className="cart-items-list">
                {items.map((item) => (
                  <div key={item.id} className="cart-item">
                    <img src={item.image} alt={item.title} />
                    <div className="cart-item-info">
                      <h4>{item.title}</h4>
                      <span className="cart-item-price">${item.price.toFixed(2)} each</span>
                      <div className="cart-item-controls">
                        <div className="qty-stepper sm">
                          <button
                            type="button"
                            onClick={() => dispatch(decrementQuantity(item.id))}
                            aria-label="Decrease"
                          >
                            <Minus size={12} />
                          </button>
                          <span>{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => dispatch(incrementQuantity(item.id))}
                            aria-label="Increase"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                        <span className="line-total">
                          ${(item.price * item.quantity).toFixed(2)}
                        </span>
                        <button
                          type="button"
                          className="btn-delete"
                          onClick={() => dispatch(removeFromCart(item.id))}
                          aria-label="Remove item"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="coupon-box">
                <form onSubmit={handleApplyCoupon} className="coupon-form">
                  <div className="input-with-icon">
                    <Tag size={15} />
                    <input
                      type="text"
                      placeholder="Promo code (SAVE10, STUDENT15, REDUX20)"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="btn-outline btn-sm">
                    Apply
                  </button>
                </form>
                {couponError && <p className="field-error">{couponError}</p>}
                {appliedCoupon && (
                  <div className="applied-coupon">
                    <span>
                      Applied: <strong>{appliedCoupon.code}</strong> ({appliedCoupon.label})
                    </span>
                    <button type="button" onClick={() => dispatch(removeCoupon())}>
                      Remove
                    </button>
                  </div>
                )}
              </div>

              <div className="shipping-select">
                <label>Shipping Method</label>
                <div className="radio-pills">
                  <button
                    type="button"
                    className={shippingMethod === 'standard' ? 'active' : ''}
                    onClick={() => dispatch(setShippingMethod('standard'))}
                  >
                    Standard ({totals.discountedSubtotal >= 100 ? 'Free' : '$8.99'})
                  </button>
                  <button
                    type="button"
                    className={shippingMethod === 'express' ? 'active' : ''}
                    onClick={() => dispatch(setShippingMethod('express'))}
                  >
                    Express ($19.99)
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {items.length > 0 && (
          <div className="drawer-footer">
            <div className="totals-breakdown">
              <div className="total-row">
                <span>Subtotal</span>
                <span>${totals.subtotal.toFixed(2)}</span>
              </div>
              {totals.bulkDiscount > 0 && (
                <div className="total-row discount">
                  <span>Auto Bulk Discount (5% on $200+)</span>
                  <span>-${totals.bulkDiscount.toFixed(2)}</span>
                </div>
              )}
              {totals.couponDiscount > 0 && (
                <div className="total-row discount">
                  <span>Coupon ({appliedCoupon?.code})</span>
                  <span>-${totals.couponDiscount.toFixed(2)}</span>
                </div>
              )}
              <div className="total-row">
                <span>Estimated Tax (18% GST)</span>
                <span>${totals.taxAmount.toFixed(2)}</span>
              </div>
              <div className="total-row">
                <span>Shipping</span>
                <span>{totals.shippingFee === 0 ? 'FREE' : `$${totals.shippingFee.toFixed(2)}`}</span>
              </div>
              <div className="total-row grand-total">
                <span>Final Total</span>
                <span>${totals.finalTotal.toFixed(2)}</span>
              </div>
            </div>

            <div className="drawer-cta">
              <button type="button" className="btn-outline" onClick={() => dispatch(clearCart())}>
                Clear
              </button>
              <button type="button" className="btn-primary flex-1" onClick={handleProceedCheckout}>
                Proceed to Checkout
                <ArrowRight size={17} />
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  )
}
