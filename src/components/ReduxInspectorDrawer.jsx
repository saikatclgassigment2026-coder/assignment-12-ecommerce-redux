import { Activity, Trash2, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import {
  clearActionLogs,
  getActionLogs,
  getAnalyticsSummary,
  subscribeToActionLogs,
} from '../store/middleware/loggerMiddleware'
import { selectTotalProductCount } from '../store/slices/productsSlice'

export default function ReduxInspectorDrawer({ isOpen, onClose }) {
  const [logs, setLogs] = useState(getActionLogs)
  const [analytics, setAnalytics] = useState(getAnalyticsSummary)
  const entityCount = useSelector(selectTotalProductCount)
  const productStatus = useSelector((state) => state.products.status)

  useEffect(() => {
    if (!isOpen) return
    setLogs(getActionLogs())
    setAnalytics(getAnalyticsSummary())
    return subscribeToActionLogs(() => {
      setLogs(getActionLogs())
      setAnalytics(getAnalyticsSummary())
    })
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside className="drawer-panel wide" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div className="drawer-title">
            <Activity size={20} />
            <h3>Redux Middleware & Analytics Inspector</h3>
          </div>
          <div className="header-actions-inline">
            <button
              type="button"
              className="btn-outline btn-sm"
              onClick={() => clearActionLogs()}
            >
              <Trash2 size={14} />
              Clear Logs
            </button>
            <button type="button" className="icon-action" onClick={onClose} aria-label="Close">
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="drawer-body">
          <div className="inspector-metrics">
            <div className="metric-box">
              <span>Total Actions</span>
              <strong>{analytics.totalActions}</strong>
            </div>
            <div className="metric-box">
              <span>EntityAdapter Items</span>
              <strong>{entityCount}</strong>
            </div>
            <div className="metric-box">
              <span>Async Fulfilled</span>
              <strong>{analytics.asyncFulfilled}</strong>
            </div>
            <div className="metric-box">
              <span>Async Rejected</span>
              <strong>{analytics.asyncRejected}</strong>
            </div>
            <div className="metric-box">
              <span>Cart Actions</span>
              <strong>{analytics.cartActions}</strong>
            </div>
            <div className="metric-box">
              <span>Products Status</span>
              <strong className={`status-text ${productStatus}`}>{productStatus}</strong>
            </div>
          </div>

          <h4 className="inspector-subtitle">Dispatched Action Stream (Custom Middleware)</h4>
          <div className="action-log-list">
            {logs.length === 0 ? (
              <p className="muted-note">No actions captured yet. Interact with the store!</p>
            ) : (
              logs.map((entry) => (
                <div key={entry.id} className={`log-item ${entry.status}`}>
                  <div className="log-top">
                    <span className="log-type">{entry.type}</span>
                    <span className="log-meta">
                      {entry.durationMs}ms • {entry.timestamp}
                    </span>
                  </div>
                  <div className="log-payload">Payload: {entry.payloadSummary}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </aside>
    </div>
  )
}
