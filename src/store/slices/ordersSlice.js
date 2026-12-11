import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit'

export const placeOrder = createAsyncThunk(
  'orders/placeOrder',
  async ({ shippingDetails, paymentMethod, items, totals, user }, { rejectWithValue }) => {
    await new Promise((resolve) => setTimeout(resolve, 650))

    if (!items || items.length === 0) {
      return rejectWithValue('Cannot place an order with an empty cart.')
    }
    if (!shippingDetails?.fullName || !shippingDetails?.address || !shippingDetails?.city) {
      return rejectWithValue('Please complete all required shipping fields.')
    }

    const orderNumber = `ORD-${Math.floor(100000 + Math.random() * 900000)}`
    return {
      id: orderNumber,
      createdAt: new Date().toISOString(),
      status: 'Confirmed',
      customer: {
        name: user?.name || shippingDetails.fullName,
        email: user?.email || shippingDetails.email,
      },
      shippingDetails,
      paymentMethod,
      items,
      totals,
    }
  },
)

const initialState = {
  items: [],
  lastConfirmedOrder: null,
  checkoutStatus: 'idle',
  checkoutError: null,
}

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    clearLastConfirmedOrder(state) {
      state.lastConfirmedOrder = null
    },
    resetCheckoutStatus(state) {
      state.checkoutStatus = 'idle'
      state.checkoutError = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(placeOrder.pending, (state) => {
        state.checkoutStatus = 'loading'
        state.checkoutError = null
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.checkoutStatus = 'succeeded'
        state.checkoutError = null
        state.items.unshift(action.payload)
        state.lastConfirmedOrder = action.payload
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.checkoutStatus = 'failed'
        state.checkoutError = action.payload || 'Order placement failed.'
      })
  },
})

export const { clearLastConfirmedOrder, resetCheckoutStatus } = ordersSlice.actions

export const selectOrders = (state) => state.orders.items
export const selectLastConfirmedOrder = (state) => state.orders.lastConfirmedOrder
export const selectCheckoutStatus = (state) => state.orders.checkoutStatus
export const selectCheckoutError = (state) => state.orders.checkoutError

export const selectOrdersSummary = createSelector([selectOrders], (orders) => ({
  totalOrders: orders.length,
  totalSpent: Number(
    orders.reduce((sum, order) => sum + (order.totals?.finalTotal || 0), 0).toFixed(2),
  ),
}))

export default ordersSlice.reducer
