import { createSelector, createSlice } from '@reduxjs/toolkit'

export const COUPON_CODES = {
  SAVE10: { code: 'SAVE10', rate: 0.1, label: '10% Off Promo' },
  STUDENT15: { code: 'STUDENT15', rate: 0.15, label: '15% Student Discount' },
  REDUX20: { code: 'REDUX20', rate: 0.2, label: '20% Redux VIP Discount' },
}

export const TAX_RATE = 0.18

const initialState = {
  items: [],
  appliedCoupon: null,
  couponError: null,
  shippingMethod: 'standard',
}

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart(state, action) {
      const { product, quantity = 1 } = action.payload?.product
        ? action.payload
        : { product: action.payload, quantity: 1 }

      if (!product || !product.id) return

      const existing = state.items.find((item) => item.id === product.id)
      if (existing) {
        existing.quantity += Math.max(1, Number(quantity) || 1)
      } else {
        state.items.push({
          id: product.id,
          title: product.title,
          price: Number(product.price),
          image: product.image,
          category: product.category,
          quantity: Math.max(1, Number(quantity) || 1),
        })
      }
    },
    removeFromCart(state, action) {
      const productId = action.payload
      state.items = state.items.filter((item) => item.id !== productId)
    },
    incrementQuantity(state, action) {
      const item = state.items.find((entry) => entry.id === action.payload)
      if (item) {
        item.quantity += 1
      }
    },
    decrementQuantity(state, action) {
      const idx = state.items.findIndex((entry) => entry.id === action.payload)
      if (idx !== -1) {
        if (state.items[idx].quantity > 1) {
          state.items[idx].quantity -= 1
        } else {
          state.items.splice(idx, 1)
        }
      }
    },
    updateQuantity(state, action) {
      const { id, quantity } = action.payload
      const qty = Number(quantity)
      if (!Number.isFinite(qty) || qty <= 0) {
        state.items = state.items.filter((entry) => entry.id !== id)
        return
      }
      const item = state.items.find((entry) => entry.id === id)
      if (item) {
        item.quantity = Math.floor(qty)
      }
    },
    applyCoupon(state, action) {
      const normalized = String(action.payload || '')
        .trim()
        .toUpperCase()
      if (!normalized) {
        state.couponError = 'Please enter a coupon code.'
        return
      }
      const found = COUPON_CODES[normalized]
      if (!found) {
        state.couponError = `Invalid code "${normalized}". Try SAVE10, STUDENT15, or REDUX20.`
        return
      }
      state.appliedCoupon = found
      state.couponError = null
    },
    removeCoupon(state) {
      state.appliedCoupon = null
      state.couponError = null
    },
    setShippingMethod(state, action) {
      state.shippingMethod = action.payload === 'express' ? 'express' : 'standard'
    },
    clearCart(state) {
      state.items = []
      state.appliedCoupon = null
      state.couponError = null
    },
  },
})

export const {
  addToCart,
  removeFromCart,
  incrementQuantity,
  decrementQuantity,
  updateQuantity,
  applyCoupon,
  removeCoupon,
  setShippingMethod,
  clearCart,
} = cartSlice.actions

export const selectCartItems = (state) => state.cart.items
export const selectAppliedCoupon = (state) => state.cart.appliedCoupon
export const selectCouponError = (state) => state.cart.couponError
export const selectShippingMethod = (state) => state.cart.shippingMethod

export const selectCartItemCount = createSelector([selectCartItems], (items) =>
  items.reduce((sum, item) => sum + item.quantity, 0),
)

export const selectCartTotals = createSelector(
  [selectCartItems, selectAppliedCoupon, selectShippingMethod],
  (items, appliedCoupon, shippingMethod) => {
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)

    // Automatic 5% bulk discount on orders >= $200
    const bulkDiscount = subtotal >= 200 ? subtotal * 0.05 : 0
    const couponDiscount = appliedCoupon ? subtotal * appliedCoupon.rate : 0
    const totalDiscount = Math.min(subtotal, bulkDiscount + couponDiscount)
    const discountedSubtotal = Math.max(0, subtotal - totalDiscount)

    const taxAmount = discountedSubtotal * TAX_RATE
    const shippingFee =
      items.length === 0
        ? 0
        : shippingMethod === 'express'
          ? 19.99
          : discountedSubtotal >= 100
            ? 0
            : 8.99

    const finalTotal = discountedSubtotal + taxAmount + shippingFee
    const freeShippingRemaining = Math.max(0, 100 - discountedSubtotal)

    return {
      subtotal: Number(subtotal.toFixed(2)),
      bulkDiscount: Number(bulkDiscount.toFixed(2)),
      couponDiscount: Number(couponDiscount.toFixed(2)),
      totalDiscount: Number(totalDiscount.toFixed(2)),
      discountedSubtotal: Number(discountedSubtotal.toFixed(2)),
      taxRate: TAX_RATE,
      taxAmount: Number(taxAmount.toFixed(2)),
      shippingFee: Number(shippingFee.toFixed(2)),
      finalTotal: Number(finalTotal.toFixed(2)),
      freeShippingRemaining: Number(freeShippingRemaining.toFixed(2)),
    }
  },
)

export default cartSlice.reducer
