import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import AdminProtectedRoute from './components/AdminProtectedRoute'
import Navbar from './components/Navbar'

import RegisterPage from './pages/customer/RegisterPage'
import LoginPage from './pages/customer/LoginPage'
import CarsPage from './pages/customer/CarsPage'
import MyRentalsPage from './pages/customer/MyRentalsPage'

import AdminLoginPage from './pages/admin/AdminLoginPage'
import AdminLayout from './pages/admin/AdminLayout'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminCarsPage from './pages/admin/AdminCarsPage'
import AdminRentalsPage from './pages/admin/AdminRentalsPage'

function CustomerLayout({ children }) {
  return (
    <div className="min-h-screen bg-gray-950">
      <Navbar />
      <main>{children}</main>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/cars" replace />} />

          <Route path="/register" element={
            <CustomerLayout><RegisterPage /></CustomerLayout>
          } />
          <Route path="/login" element={
            <CustomerLayout><LoginPage /></CustomerLayout>
          } />
          <Route path="/cars" element={
            <CustomerLayout><CarsPage /></CustomerLayout>
          } />
          <Route path="/my-rentals" element={
            <CustomerLayout>
              <ProtectedRoute><MyRentalsPage /></ProtectedRoute>
            </CustomerLayout>
          } />

          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={
            <AdminProtectedRoute>
              <AdminLayout />
            </AdminProtectedRoute>
          }>
            <Route index element={<AdminDashboard />} />
            <Route path="cars" element={<AdminCarsPage />} />
            <Route path="rentals" element={<AdminRentalsPage />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
