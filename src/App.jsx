import { useState } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import CartDrawer from './components/CartDrawer'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import ReduxInspectorDrawer from './components/ReduxInspectorDrawer'
import CatalogPage from './pages/CatalogPage'
import CheckoutPage from './pages/CheckoutPage'
import LoginPage from './pages/LoginPage'
import OrdersPage from './pages/OrdersPage'

export default function App() {
  const [cartOpen, setCartOpen] = useState(false)
  const [inspectorOpen, setInspectorOpen] = useState(false)

  return (
    <BrowserRouter>
      <div className="app-shell">
        <Navbar
          onOpenCart={() => setCartOpen(true)}
          onOpenInspector={() => setInspectorOpen(true)}
        />

        <main className="main-content">
          <Routes>
            <Route path="/" element={<CatalogPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route
              path="/checkout"
              element={
                <ProtectedRoute>
                  <CheckoutPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/orders"
              element={
                <ProtectedRoute>
                  <OrdersPage />
                </ProtectedRoute>
              }
            />
          </Routes>
        </main>

        <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />
        <ReduxInspectorDrawer isOpen={inspectorOpen} onClose={() => setInspectorOpen(false)} />
      </div>
    </BrowserRouter>
  )
}
