import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'

export const DEMO_USERS = [
  {
    id: 'USR-231001102027',
    name: 'Saikat Mondal',
    email: 'saikat@technoindia.edu.in',
    role: 'BCA(H) Student',
    studentId: '231001102027',
  },
  {
    id: 'USR-GUEST-01',
    name: 'Demo Shopper',
    email: 'demo@shopredux.app',
    role: 'Customer',
    studentId: 'GUEST-101',
  },
]

export const loginUser = createAsyncThunk(
  'auth/loginUser',
  async ({ email, password }, { rejectWithValue }) => {
    await new Promise((resolve) => setTimeout(resolve, 450))

    const trimmedEmail = String(email || '').trim().toLowerCase()
    const trimmedPassword = String(password || '').trim()

    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      return rejectWithValue('Please enter a valid email address.')
    }
    if (trimmedPassword.length < 4) {
      return rejectWithValue('Password must be at least 4 characters.')
    }

    const matched = DEMO_USERS.find((u) => u.email.toLowerCase() === trimmedEmail)
    const user = matched || {
      id: `USR-${Date.now()}`,
      name: trimmedEmail.split('@')[0].replace(/[._]/g, ' '),
      email: trimmedEmail,
      role: 'Verified Member',
      studentId: 'MEMBER',
    }

    return {
      user,
      token: `rtk-jwt-${btoa(trimmedEmail).slice(0, 12)}-${Date.now()}`,
      loggedInAt: new Date().toISOString(),
    }
  },
)

const initialState = {
  user: null,
  isAuthenticated: false,
  token: null,
  status: 'idle',
  error: null,
  loginHistory: [],
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.user = null
      state.isAuthenticated = false
      state.token = null
      state.status = 'idle'
      state.error = null
    },
    clearAuthError(state) {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.user = action.payload.user
        state.token = action.payload.token
        state.isAuthenticated = true
        state.error = null
        state.loginHistory.unshift({
          email: action.payload.user.email,
          at: action.payload.loggedInAt,
        })
        state.loginHistory = state.loginHistory.slice(0, 5)
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload || 'Authentication failed.'
      })
  },
})

export const { logout, clearAuthError } = authSlice.actions

export const selectAuth = (state) => state.auth
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated
export const selectCurrentUser = (state) => state.auth.user

export default authSlice.reducer
