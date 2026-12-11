import { ArrowLeft, CreditCard, Lock, MapPin, ShoppingBag } from 'lucide-react'
import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { selectCurrentUser } from '../store/slices/authSlice'
import { clearCart, selectCartItems, selectCartTotals } from '../store/slices/cartSlice'
import {
  placeOrder,
  selectCheckoutError,
  selectCheckoutStatus,
} from '../store/slices/ordersSlice'

export default function CheckoutPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const user = useSelector(selectCurrentUser)
  const items = useSelector(selectCartItems)
  const totals = useSelector(selectCartTotals)
  const checkoutStatus = useSelector(selectCheckoutStatus)
  const checkoutError = useSelector(selectCheckoutError)

  const [shipping, setShipping] = useState({
    fullName: user?.name || 'Saikat Mondal',
    email: user?.email || 'saikat@technoindia.edu.in',
    phone: '9474749898',
    address: 'Sector V, Salt Lake',
    city: 'Kolkata',
    postalCode: '700091',
  })
  const [paymentMethod, setPaymentMethod] = useState('UPI / Card Simulation')

  if (items.length === 0) {
    return (
      <div className="page-container narrow">
        <div className="empty-state">
          <ShoppingBag size={44} />
          <h3>Your cart is empty</h3>
          <p>Add products to your cart before starting checkout.</p>
          <Link to="/" className="btn-primary">
            <ArrowLeft size={16} />
            Back to Catalog
          </Link>
        </div>
      </div>
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const result = await dispatch(
      placeOrder({
        shippingDetails: shipping,
        paymentMethod,
        items,
        totals,
        user,
      }),
    )

    if (placeOrder.fulfilled.match(result)) {
      dispatch(clearCart())
      navigate('/orders')
    }
  }

  return (
    <div className="page-container">
      <div className="page-header-row">
        <div>
          <h1>Secure Checkout</h1>
          <p className="muted-note">
            Protected Route • Simulated payment & async <code>placeOrder</code> thunk
          </p>
        </div>
        <Link to="/" className="btn-outline">
          <ArrowLeft size={16} />
          Continue Shopping
        </Link>
      </div>

      <div className="checkout-grid">
        <form id="checkout-form" onSubmit={handleSubmit} className="checkout-card">
          <h3>
            <MapPin size={18} /> Shipping Information
          </h3>

          <div className="form-grid-2">
            <div className="form-field">
              <label>Full Name</label>
              <input
                type="text"
                value={shipping.fullName}
                onChange={(e) => setShipping({ ...shipping, fullName: e.target.value })}
                required
              />
            </div>
            <div className="form-field">
              <label>Email</label>
              <input
                type="email"
                value={shipping.email}
                onChange={(e) => setShipping({ ...shipping, email: e.target.value })}
                required
              />
            </div>
            <div className="form-field">
              <label>Phone</label>
              <input
                type="tel"
                value={shipping.phone}
                onChange={(e) => setShipping({ ...shipping, phone: e.target.value })}
                required
              />
            </div>
            <div className="form-field">
              <label>Postal Code</label>
              <input
                type="text"
                value={shipping.postalCode}
                onChange={(e) => setShipping({ ...shipping, postalCode: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-field">
            <label>Street Address</label>
            <input
              type="text"
              value={shipping.address}
              onChange={(e) => setShipping({ ...shipping, address: e.target.value })}
              required
            />
          </div>

          <div className="form-field">
            <label>City</label>
            <input
              type="text"
              value={shipping.city}
              onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
              required
            />
          </div>

          <h3 className="mt-section">
            <CreditCard size={18} /> Payment Method (Simulated)
          </h3>
          <div className="payment-options">
            {['UPI / Card Simulation', 'NetBanking Demo', 'Cash on Delivery'].map((method) => (
              <label
                key={method}
                className={`payment-option ${paymentMethod === method ? 'active' : ''}`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value={method}
                  checked={paymentMethod === method}
                  onChange={() => setPaymentMethod(method)}
                />
                <span>{method}</span>
              </label>
            ))}
          </div>

          {checkoutError && <p className="field-error">{checkoutError}</p>}

          <button
            type="submit"
            className="btn-primary full lg"
            disabled={checkoutStatus === 'loading'}
          >
            <Lock size={17} />
            {checkoutStatus === 'loading'
              ? 'Processing Order...'
              : `Confirm & Pay $${totals.finalTotal.toFixed(2)}`}
          </button>
        </form>

        <aside className="checkout-summary-card">
          <h3>Order Summary ({items.reduce((s, i) => s + i.quantity, 0)} items)</h3>
          <div className="summary-items">
            {items.map((item) => (
              <div key={item.id} className="summary-item">
                <img src={item.image} alt={item.title} />
                <div className="summary-item-info">
                  <p>{item.title}</p>
                  <span>
                    Qty {item.quantity} × ${item.price.toFixed(2)}
                  </span>
                </div>
                <strong>${(item.price * item.quantity).toFixed(2)}</strong>
              </div>
            ))}
          </div>

          <div className="totals-breakdown">
            <div className="total-row">
              <span>Subtotal</span>
              <span>${totals.subtotal.toFixed(2)}</span>
            </div>
            {totals.totalDiscount > 0 && (
              <div className="total-row discount">
                <span>Total Savings</span>
                <span>-${totals.totalDiscount.toFixed(2)}</span>
              </div>
            )}
            <div className="total-row">
              <span>Tax (18% GST)</span>
              <span>${totals.taxAmount.toFixed(2)}</span>
            </div>
            <div className="total-row">
              <span>Shipping</span>
              <span>{totals.shippingFee === 0 ? 'FREE' : `$${totals.shippingFee.toFixed(2)}`}</span>
            </div>
            <div className="total-row grand-total">
              <span>Total Payable</span>
              <span>${totals.finalTotal.toFixed(2)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
