/**
 * Custom Redux middleware that logs dispatched actions, measures reducer execution
 * duration, tracks async thunk lifecycle events, and notifies UI subscribers.
 */
const MAX_LOGS = 60
const actionLogs = []
const listeners = new Set()

const analyticsSummary = {
  totalActions: 0,
  asyncPending: 0,
  asyncFulfilled: 0,
  asyncRejected: 0,
  cartActions: 0,
  authActions: 0,
  orderActions: 0,
}

function summarizePayload(payload) {
  if (payload === undefined) return 'none'
  if (Array.isArray(payload)) return `Array(${payload.length})`
  if (typeof payload === 'object' && payload !== null) {
    const keys = Object.keys(payload)
    return `{ ${keys.slice(0, 4).join(', ')}${keys.length > 4 ? ', ...' : ''} }`
  }
  return String(payload)
}

export function getActionLogs() {
  return [...actionLogs]
}

export function getAnalyticsSummary() {
  return { ...analyticsSummary }
}

export function clearActionLogs() {
  actionLogs.length = 0
  listeners.forEach((cb) => cb())
}

export function subscribeToActionLogs(callback) {
  listeners.add(callback)
  return () => listeners.delete(callback)
}

export const loggerMiddleware = () => (next) => (action) => {
  const start = typeof performance !== 'undefined' ? performance.now() : Date.now()
  const result = next(action)
  const end = typeof performance !== 'undefined' ? performance.now() : Date.now()
  const durationMs = Number((end - start).toFixed(2))

  const type = typeof action?.type === 'string' ? action.type : 'UNKNOWN'

  analyticsSummary.totalActions += 1
  if (type.endsWith('/pending')) analyticsSummary.asyncPending += 1
  if (type.endsWith('/fulfilled')) analyticsSummary.asyncFulfilled += 1
  if (type.endsWith('/rejected')) analyticsSummary.asyncRejected += 1
  if (type.startsWith('cart/')) analyticsSummary.cartActions += 1
  if (type.startsWith('auth/')) analyticsSummary.authActions += 1
  if (type.startsWith('orders/')) analyticsSummary.orderActions += 1

  const entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toLocaleTimeString(),
    type,
    payloadSummary: summarizePayload(action?.payload),
    durationMs,
    status: type.endsWith('/rejected')
      ? 'error'
      : type.endsWith('/fulfilled')
        ? 'success'
        : type.endsWith('/pending')
          ? 'pending'
          : 'sync',
  }

  actionLogs.unshift(entry)
  if (actionLogs.length > MAX_LOGS) {
    actionLogs.pop()
  }

  if (typeof console !== 'undefined' && import.meta?.env?.DEV) {
    console.info(`[Redux Logger] ${type} (${durationMs}ms)`, action?.payload ?? '')
  }

  listeners.forEach((cb) => cb())
  return result
}
