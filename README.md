# Assignment 12: E-Commerce Application (Redux Toolkit)

## Overview
A full-featured E-Commerce web application built with React and **Redux Toolkit** demonstrating normalized entity management, async REST API integration (Fake Store API), memoized selectors, custom logging & persistence middleware, simulated authentication with protected routes, checkout workflow, and automated unit testing.

## Redux Toolkit Concepts Implemented
- `configureStore()` — Centralized store with custom middleware and preloaded localStorage hydration.
- `createSlice()` — Dedicated slices for `products`, `cart`, `auth`, and `orders`.
- `createAsyncThunk()` & `extraReducers` — Async product fetching from Fake Store API, simulated auth login, and async order placement handling `pending`, `fulfilled`, and `rejected` states.
- `createEntityAdapter()` — Normalized product entity state with built-in selectors.
- Memoized `createSelector()` — Filtered/sorted product lists and cart totals (subtotal, bulk & promo discounts, 18% GST tax, shipping, final price).
- Custom Middleware — Action logger + analytics inspector drawer and `localStorage` persistence across browser refreshes.
- Testing — Vitest unit tests covering reducers, selectors, async thunks, and middleware.

## Run Locally
```bash
npm install
npm run dev
npm test
npm run build
```
