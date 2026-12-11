import { describe, expect, it } from 'vitest'
import { getActionLogs } from '../store/middleware/loggerMiddleware'
import { createAppStore } from '../store'
import { loginUser, logout } from '../store/slices/authSlice'
import {
  addToCart,
  applyCoupon,
  decrementQuantity,
  incrementQuantity,
  removeFromCart,
  selectCartItemCount,
  selectCartTotals,
} from '../store/slices/cartSlice'
import { placeOrder, selectOrders } from '../store/slices/ordersSlice'
import {
  FALLBACK_PRODUCTS,
  fetchProducts,
  selectFilteredAndSortedProducts,
  setSearchQuery,
  setSelectedCategory,
  setSortBy,
} from '../store/slices/productsSlice'

describe('Assignment 12 Redux Toolkit E-Commerce Store', () => {
  it('normalizes fetched products using createEntityAdapter and filters/sorts with createSelector', async () => {
    const originalFetch = globalThis.fetch
    globalThis.fetch = async () => ({
      ok: true,
      json: async () => FALLBACK_PRODUCTS,
    })

    try {
      const store = createAppStore(null)
      await store.dispatch(fetchProducts({ simulateError: false }))

      let state = store.getState()
      expect(state.products.status).toBe('succeeded')
      expect(state.products.ids.length).toBe(FALLBACK_PRODUCTS.length)

      store.dispatch(setSelectedCategory('electronics'))
      store.dispatch(setSortBy('price-desc'))
      state = store.getState()
      const filtered = selectFilteredAndSortedProducts(state)
      expect(filtered).toHaveLength(2)
      expect(filtered[0].price).toBeGreaterThanOrEqual(filtered[1].price)

      store.dispatch(setSearchQuery('SanDisk'))
      state = store.getState()
      expect(selectFilteredAndSortedProducts(state)).toHaveLength(1)
    } finally {
      globalThis.fetch = originalFetch
    }
  })

  it('handles rejected fetchProducts async thunk error state', async () => {
    const store = createAppStore(null)
    await store.dispatch(fetchProducts({ simulateError: true }))
    const state = store.getState()
    expect(state.products.status).toBe('failed')
    expect(state.products.error).toContain('Simulated')
  })

  it('calculates subtotal, bulk/coupon discounts, tax, shipping, and final price via memoized selectors', () => {
    const store = createAppStore(null)
    const itemA = { id: 1, title: 'Laptop Bag', price: 100, category: 'bags', image: '' }
    const itemB = { id: 2, title: 'Headphones', price: 50, category: 'electronics', image: '' }

    store.dispatch(addToCart({ product: itemA, quantity: 2 }))
    store.dispatch(addToCart({ product: itemB, quantity: 1 }))
    store.dispatch(incrementQuantity(2))
    store.dispatch(decrementQuantity(2))
    expect(selectCartItemCount(store.getState())).toBe(3)

    store.dispatch(applyCoupon('SAVE10'))
    const totals = selectCartTotals(store.getState())
    // Subtotal = 250; auto bulk 5% (12.5) + SAVE10 10% (25) = 37.5 discount -> 212.5
    // Tax 18% of 212.5 = 38.25; shipping = 0 (>=100); final = 250.75
    expect(totals.subtotal).toBe(250)
    expect(totals.totalDiscount).toBe(37.5)
    expect(totals.taxAmount).toBe(38.25)
    expect(totals.shippingFee).toBe(0)
    expect(totals.finalTotal).toBe(250.75)

    store.dispatch(removeFromCart(1))
    expect(selectCartItemCount(store.getState())).toBe(1)
  })

  it('manages authentication state, checkout async thunk, and custom logger middleware', async () => {
    const store = createAppStore(null)
    await store.dispatch(loginUser({ email: 'saikat@technoindia.edu.in', password: 'secret' }))
    expect(store.getState().auth.isAuthenticated).toBe(true)

    const product = FALLBACK_PRODUCTS[0]
    store.dispatch(addToCart({ product, quantity: 1 }))

    const totals = selectCartTotals(store.getState())
    await store.dispatch(
      placeOrder({
        shippingDetails: {
          fullName: 'Saikat Mondal',
          email: 'saikat@technoindia.edu.in',
          address: 'Salt Lake',
          city: 'Kolkata',
          postalCode: '700091',
        },
        paymentMethod: 'UPI / Card Simulation',
        items: store.getState().cart.items,
        totals,
        user: store.getState().auth.user,
      }),
    )

    expect(selectOrders(store.getState())).toHaveLength(1)
    expect(getActionLogs().length).toBeGreaterThan(0)

    store.dispatch(logout())
    expect(store.getState().auth.isAuthenticated).toBe(false)
  })
})
