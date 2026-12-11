import { configureStore } from '@reduxjs/toolkit'
import { loggerMiddleware } from './middleware/loggerMiddleware'
import { loadPersistedState, persistenceMiddleware } from './middleware/persistenceMiddleware'
import authReducer from './slices/authSlice'
import cartReducer from './slices/cartSlice'
import ordersReducer from './slices/ordersSlice'
import productsReducer, { createProductsInitialState } from './slices/productsSlice'

export function createAppStore(customPreloadedState) {
  const persisted = customPreloadedState === undefined ? loadPersistedState() : customPreloadedState

  const preloadedState = persisted
    ? {
        ...(persisted.cart ? { cart: persisted.cart } : {}),
        ...(persisted.auth ? { auth: persisted.auth } : {}),
        ...(persisted.orders ? { orders: persisted.orders } : {}),
        ...(persisted.productsPreferences
          ? { products: createProductsInitialState(persisted.productsPreferences) }
          : {}),
        ...(persisted.products ? { products: persisted.products } : {}),
      }
    : undefined

  return configureStore({
    reducer: {
      products: productsReducer,
      cart: cartReducer,
      auth: authReducer,
      orders: ordersReducer,
    },
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(loggerMiddleware, persistenceMiddleware),
  })
}

export const store = createAppStore()
