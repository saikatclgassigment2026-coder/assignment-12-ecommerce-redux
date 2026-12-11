import { createAsyncThunk, createEntityAdapter, createSelector, createSlice } from '@reduxjs/toolkit'

export const FALLBACK_PRODUCTS = [
  {
    id: 101,
    title: 'Fjallraven - Foldsack No. 1 Backpack, Fits 15 Laptops',
    price: 109.95,
    description:
      'Your perfect pack for everyday use and walks in the forest. Stash your laptop (up to 15 inches) in the padded sleeve.',
    category: "men's clothing",
    image: 'https://fakestoreapi.com/img/81fPKd-2AYL._AC_SL1500_t.png',
    rating: { rate: 3.9, count: 120 },
  },
  {
    id: 102,
    title: 'Mens Casual Premium Slim Fit T-Shirts',
    price: 22.3,
    description:
      'Slim-fitting style, contrast raglan long sleeve, three-button henley placket, light weight & soft fabric.',
    category: "men's clothing",
    image: 'https://fakestoreapi.com/img/71-3HjGNDUL._AC_SY879._SX._UX._SY._UY_t.png',
    rating: { rate: 4.1, count: 259 },
  },
  {
    id: 103,
    title: 'John Hardy Women Legends Naga Gold & Silver Dragon Bracelet',
    price: 695.0,
    description:
      'From our Legends Collection, the Naga was inspired by the mythical water dragon that protects the ocean pearl.',
    category: 'jewelery',
    image: 'https://fakestoreapi.com/img/71pWzhdJNwL._AC_UL640_QL65_ML3_t.png',
    rating: { rate: 4.6, count: 400 },
  },
  {
    id: 104,
    title: 'WD 2TB Elements Portable External Hard Drive - USB 3.0',
    price: 64.0,
    description:
      'USB 3.0 and USB 2.0 Compatibility. Fast data transfers and high capacity storage for PC and Mac.',
    category: 'electronics',
    image: 'https://fakestoreapi.com/img/61IBBVJvSDL._AC_SY879_t.png',
    rating: { rate: 3.3, count: 203 },
  },
  {
    id: 105,
    title: 'SanDisk SSD PLUS 1TB Internal SSD - SATA III 6 Gb/s',
    price: 109.0,
    description:
      'Easy upgrade for faster boot up, shutdown, application load and response.',
    category: 'electronics',
    image: 'https://fakestoreapi.com/img/61U7T1koQqL._AC_SX679_t.png',
    rating: { rate: 4.4, count: 470 },
  },
  {
    id: 106,
    title: 'BIYLACLESEN Women 3-in-1 Snowboard Jacket Winter Coats',
    price: 56.99,
    description:
      'Detachable liner fabric, adjustable hood, and windproof waterproof outer shell for winter adventures.',
    category: "women's clothing",
    image: 'https://fakestoreapi.com/img/51Y5NI-I5jL._AC_UX679_t.png',
    rating: { rate: 4.2, count: 235 },
  },
]

const productsAdapter = createEntityAdapter({
  selectId: (product) => product.id,
})

export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (options = {}, { rejectWithValue }) => {
    const { simulateError = false } = options
    if (simulateError) {
      await new Promise((r) => setTimeout(r, 450))
      return rejectWithValue('Simulated Fake Store API failure (503 Service Unavailable).')
    }

    try {
      const response = await fetch('https://fakestoreapi.com/products')
      if (!response.ok) {
        return rejectWithValue(`Fake Store API returned HTTP ${response.status}`)
      }
      const data = await response.json()
      if (!Array.isArray(data)) {
        return rejectWithValue('Unexpected API payload format.')
      }
      return data
    } catch (error) {
      return rejectWithValue(error?.message || 'Network error while fetching Fake Store API.')
    }
  },
)

export function createProductsInitialState(preferences = {}) {
  return productsAdapter.getInitialState({
    status: 'idle',
    error: null,
    lastFetched: null,
    searchQuery: '',
    selectedCategory: preferences.selectedCategory || 'all',
    sortBy: preferences.sortBy || 'featured',
    maxPrice: 1500,
    minRating: preferences.minRating ?? 0,
    simulateApiError: false,
    usingFallback: false,
  })
}

const productsSlice = createSlice({
  name: 'products',
  initialState: createProductsInitialState(),
  reducers: {
    setSearchQuery(state, action) {
      state.searchQuery = action.payload
    },
    setSelectedCategory(state, action) {
      state.selectedCategory = action.payload
    },
    setSortBy(state, action) {
      state.sortBy = action.payload
    },
    setMaxPrice(state, action) {
      state.maxPrice = Number(action.payload)
    },
    setMinRating(state, action) {
      state.minRating = Number(action.payload)
    },
    setSimulateApiError(state, action) {
      state.simulateApiError = Boolean(action.payload)
    },
    resetFilters(state) {
      state.searchQuery = ''
      state.selectedCategory = 'all'
      state.sortBy = 'featured'
      state.maxPrice = 1500
      state.minRating = 0
    },
    loadFallbackCatalog(state) {
      productsAdapter.setAll(state, FALLBACK_PRODUCTS)
      state.status = 'succeeded'
      state.error = null
      state.usingFallback = true
      state.lastFetched = new Date().toISOString()
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading'
        state.error = null
        state.usingFallback = false
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        productsAdapter.setAll(state, action.payload)
        state.status = 'succeeded'
        state.error = null
        state.usingFallback = false
        state.lastFetched = new Date().toISOString()
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload || action.error?.message || 'Failed to load products.'
      })
  },
})

export const {
  setSearchQuery,
  setSelectedCategory,
  setSortBy,
  setMaxPrice,
  setMinRating,
  setSimulateApiError,
  resetFilters,
  loadFallbackCatalog,
} = productsSlice.actions

export const {
  selectAll: selectAllProducts,
  selectById: selectProductById,
  selectTotal: selectTotalProductCount,
} = productsAdapter.getSelectors((state) => state.products)

export const selectProductFilters = (state) => ({
  searchQuery: state.products.searchQuery,
  selectedCategory: state.products.selectedCategory,
  sortBy: state.products.sortBy,
  maxPrice: state.products.maxPrice,
  minRating: state.products.minRating,
})

export const selectCategories = createSelector([selectAllProducts], (products) => {
  const unique = new Set(products.map((item) => item.category))
  return ['all', ...Array.from(unique)]
})

export const selectMaxCatalogPrice = createSelector([selectAllProducts], (products) => {
  if (products.length === 0) return 1500
  return Math.ceil(Math.max(...products.map((p) => Number(p.price) || 0)) / 50) * 50
})

export const selectFilteredAndSortedProducts = createSelector(
  [
    selectAllProducts,
    (state) => state.products.searchQuery,
    (state) => state.products.selectedCategory,
    (state) => state.products.sortBy,
    (state) => state.products.maxPrice,
    (state) => state.products.minRating,
  ],
  (products, searchQuery, selectedCategory, sortBy, maxPrice, minRating) => {
    const query = searchQuery.trim().toLowerCase()

    const filtered = products.filter((product) => {
      const matchesCategory =
        selectedCategory === 'all' || product.category === selectedCategory
      const matchesQuery =
        !query ||
        product.title.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query)
      const matchesPrice = Number(product.price) <= Number(maxPrice)
      const ratingRate = product.rating?.rate ?? 0
      const matchesRating = ratingRate >= Number(minRating)

      return matchesCategory && matchesQuery && matchesPrice && matchesRating
    })

    const sorted = [...filtered]
    switch (sortBy) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price)
        break
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price)
        break
      case 'rating-desc':
        sorted.sort((a, b) => (b.rating?.rate ?? 0) - (a.rating?.rate ?? 0))
        break
      case 'name-asc':
        sorted.sort((a, b) => a.title.localeCompare(b.title))
        break
      default:
        sorted.sort((a, b) => a.id - b.id)
        break
    }

    return sorted
  },
)

export default productsSlice.reducer
