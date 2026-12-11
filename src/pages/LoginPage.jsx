import { CheckCircle2, Lock, LogIn, ShieldCheck, UserCheck } from 'lucide-react'
import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  clearAuthError,
  DEMO_USERS,
  loginUser,
  logout,
  selectAuth,
} from '../store/slices/authSlice'

export default function LoginPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const { user, isAuthenticated, status, error } = useSelector(selectAuth)

  const [email, setEmail] = useState('saikat@technoindia.edu.in')
  const [password, setPassword] = useState('redux2026')

  const redirectTo = location.state?.from || '/'

  const handleSubmit = async (e) => {
    e.preventDefault()
    const res = await dispatch(loginUser({ email, password }))
    if (loginUser.fulfilled.match(res)) {
      navigate(redirectTo, { replace: true })
    }
  }

  const handleDemoLogin = async (demoUser) => {
    setEmail(demoUser.email)
    setPassword('demo1234')
    const res = await dispatch(loginUser({ email: demoUser.email, password: 'demo1234' }))
    if (loginUser.fulfilled.match(res)) {
      navigate(redirectTo, { replace: true })
    }
  }

  if (isAuthenticated && user) {
    return (
      <div className="page-container narrow">
        <div className="auth-card">
          <div className="auth-badge success">
            <CheckCircle2 size={28} />
          </div>
          <h2>Active Redux Session</h2>
          <p className="auth-sub">
            Signed in as <strong>{user.name}</strong> ({user.email})
          </p>
          <div className="session-details">
            <div>
              <span>Role</span>
              <strong>{user.role}</strong>
            </div>
            <div>
              <span>User ID</span>
              <strong>{user.id}</strong>
            </div>
          </div>
          <div className="auth-actions">
            <button type="button" className="btn-primary" onClick={() => navigate('/checkout')}>
              Continue to Checkout
            </button>
            <button type="button" className="btn-outline" onClick={() => dispatch(logout())}>
              Sign Out
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="page-container narrow">
      <div className="auth-card">
        <div className="auth-badge">
          <Lock size={26} />
        </div>
        <h2>Sign In to ShopRedux</h2>
        <p className="auth-sub">
          Protected routes like <code>/checkout</code> and <code>/orders</code> require an
          authenticated Redux session.
        </p>

        {location.state?.from && (
          <div className="info-banner">
            <ShieldCheck size={16} />
            <span>Sign in to access {location.state.from}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-field">
            <label htmlFor="login-email">Email Address</label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => {
                if (error) dispatch(clearAuthError())
                setEmail(e.target.value)
              }}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="login-password">Password (min 4 chars)</label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => {
                if (error) dispatch(clearAuthError())
                setPassword(e.target.value)
              }}
              placeholder="Enter any 4+ character password"
              required
            />
          </div>

          {error && <div className="field-error">{error}</div>}

          <button type="submit" className="btn-primary full" disabled={status === 'loading'}>
            <LogIn size={17} />
            {status === 'loading' ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="demo-divider">
          <span>Quick Demo Accounts</span>
        </div>

        <div className="demo-accounts">
          {DEMO_USERS.map((demo) => (
            <button
              key={demo.id}
              type="button"
              className="btn-outline full"
              onClick={() => handleDemoLogin(demo)}
              disabled={status === 'loading'}
            >
              <UserCheck size={16} />
              Sign in as {demo.name} ({demo.role})
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
