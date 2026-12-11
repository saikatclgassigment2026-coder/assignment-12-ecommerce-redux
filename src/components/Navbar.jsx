import { Activity, LogIn, LogOut, Package, ShoppingBag, ShoppingCart, ShieldCheck } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, NavLink } from 'react-router-dom'
import { logout, selectCurrentUser, selectIsAuthenticated } from '../store/slices/authSlice'
import { selectCartItemCount } from '../store/slices/cartSlice'
import { selectOrdersSummary } from '../store/slices/ordersSlice'

export default function Navbar({ onOpenCart, onOpenInspector }) {
  const dispatch = useDispatch()
  const cartCount = useSelector(selectCartItemCount)
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const user = useSelector(selectCurrentUser)
  const { totalOrders } = useSelector(selectOrdersSummary)

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          <div className="brand-icon">
            <ShoppingBag size={20} />
          </div>
          <div>
            <span className="brand-title">ShopRedux</span>
            <span className="brand-badge">RTK Store</span>
          </div>
        </Link>

        <nav className="nav-links">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Catalog
          </NavLink>
          <NavLink to="/orders" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Package size={16} />
            Orders
            {totalOrders > 0 && <span className="pill-count">{totalOrders}</span>}
          </NavLink>
          <NavLink to="/checkout" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <ShieldCheck size={16} />
            Checkout
          </NavLink>
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="btn-outline btn-sm"
            onClick={onOpenInspector}
            title="Open Custom Middleware & Redux State Inspector"
          >
            <Activity size={16} />
            <span className="hide-sm">Redux Logs</span>
          </button>

          <button type="button" className="btn-cart" onClick={onOpenCart} aria-label="Open Cart">
            <ShoppingCart size={18} />
            <span>Cart</span>
            <span className="cart-badge">{cartCount}</span>
          </button>

          {isAuthenticated ? (
            <div className="user-chip">
              <span className="user-avatar">{user?.name?.[0]?.toUpperCase() || 'U'}</span>
              <span className="user-name hide-sm">{user?.name}</span>
              <button
                type="button"
                className="icon-action"
                onClick={() => dispatch(logout())}
                title="Sign Out"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn-primary btn-sm">
              <LogIn size={16} />
              <span>Sign In</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}
