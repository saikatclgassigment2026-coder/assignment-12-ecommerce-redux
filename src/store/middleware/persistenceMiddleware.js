const STORAGE_KEY = 'assignment12_ecommerce_redux_v1'

export function loadPersistedState() {
  if (typeof window === 'undefined' || !window.localStorage) return undefined
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return undefined
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return undefined

    return {
      ...(parsed.cart ? { cart: parsed.cart } : {}),
      ...(parsed.auth ? { auth: parsed.auth } : {}),
      ...(parsed.orders ? { orders: parsed.orders } : {}),
      ...(parsed.preferences
        ? {
            productsPreferences: parsed.preferences,
          }
        : {}),
    }
  } catch {
    return undefined
  }
}

export function clearPersistedState() {
  if (typeof window === 'undefined' || !window.localStorage) return
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // ignore storage errors
  }
}

/**
 * Custom Redux middleware that persists cart, auth session, orders, and user
 * catalog preferences to localStorage whenever relevant slices change.
 */
export const persistenceMiddleware = (store) => (next) => (action) => {
  const result = next(action)

  if (typeof window !== 'undefined' && window.localStorage) {
    const state = store.getState()
    try {
      const snapshot = {
        cart: state.cart,
        auth: {
          user: state.auth.user,
          isAuthenticated: state.auth.isAuthenticated,
          token: state.auth.token,
          status: 'idle',
          error: null,
          loginHistory: state.auth.loginHistory,
        },
        orders: {
          items: state.orders.items,
          lastConfirmedOrder: state.orders.lastConfirmedOrder,
          checkoutStatus: 'idle',
          checkoutError: null,
        },
        preferences: {
          selectedCategory: state.products.selectedCategory,
          sortBy: state.products.sortBy,
          minRating: state.products.minRating,
        },
      }
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot))
    } catch {
      // ignore quota/private mode errors
    }
  }

  return result
}
