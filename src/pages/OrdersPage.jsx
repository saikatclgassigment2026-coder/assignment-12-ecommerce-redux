import { CheckCircle2, Package, ShoppingBag, Truck } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import {
  clearLastConfirmedOrder,
  selectLastConfirmedOrder,
  selectOrders,
  selectOrdersSummary,
} from '../store/slices/ordersSlice'

export default function OrdersPage() {
  const dispatch = useDispatch()
  const orders = useSelector(selectOrders)
  const lastConfirmed = useSelector(selectLastConfirmedOrder)
  const summary = useSelector(selectOrdersSummary)

  return (
    <div className="page-container">
      <div className="page-header-row">
        <div>
          <h1>Order History & Confirmations</h1>
          <p className="muted-note">
            {summary.totalOrders} order(s) placed • Total Spent: ${summary.totalSpent.toFixed(2)}
          </p>
        </div>
        <Link to="/" className="btn-primary">
          <ShoppingBag size={16} />
          Shop More
        </Link>
      </div>

      {lastConfirmed && (
        <div className="order-confirmation-banner">
          <div className="confirm-left">
            <CheckCircle2 size={32} />
            <div>
              <h3>Order Confirmed! #{lastConfirmed.id}</h3>
              <p>
                Thank you, {lastConfirmed.customer?.name}. Your payment of{' '}
                <strong>${lastConfirmed.totals?.finalTotal?.toFixed(2)}</strong> via{' '}
                {lastConfirmed.paymentMethod} has been processed.
              </p>
            </div>
          </div>
          <button
            type="button"
            className="btn-outline btn-sm"
            onClick={() => dispatch(clearLastConfirmedOrder())}
          >
            Dismiss
          </button>
        </div>
      )}

      {orders.length === 0 ? (
        <div className="empty-state">
          <Package size={44} />
          <h3>No Orders Yet</h3>
          <p>Complete a checkout to see your order confirmation and order history here.</p>
          <Link to="/" className="btn-primary">
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <article key={order.id} className="order-card">
              <div className="order-card-header">
                <div>
                  <span className="order-id">{order.id}</span>
                  <span className="order-date">
                    Placed on {new Date(order.createdAt).toLocaleString()}
                  </span>
                </div>
                <div className="order-header-right">
                  <span className="order-status-pill">
                    <Truck size={14} /> {order.status}
                  </span>
                  <strong className="order-total">${order.totals.finalTotal.toFixed(2)}</strong>
                </div>
              </div>

              <div className="order-meta-grid">
                <div>
                  <span className="meta-label">Ship To</span>
                  <p>
                    {order.shippingDetails.fullName}, {order.shippingDetails.address},{' '}
                    {order.shippingDetails.city} - {order.shippingDetails.postalCode}
                  </p>
                </div>
                <div>
                  <span className="meta-label">Payment</span>
                  <p>{order.paymentMethod}</p>
                </div>
                <div>
                  <span className="meta-label">Pricing Breakdown</span>
                  <p>
                    Subtotal ${order.totals.subtotal.toFixed(2)} • Discount -$
                    {order.totals.totalDiscount.toFixed(2)} • Tax $
                    {order.totals.taxAmount.toFixed(2)}
                  </p>
                </div>
              </div>

              <div className="order-items-strip">
                {order.items.map((item) => (
                  <div key={item.id} className="order-line-item">
                    <img src={item.image} alt={item.title} />
                    <div>
                      <p>{item.title}</p>
                      <span>
                        Qty {item.quantity} × ${item.price.toFixed(2)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
