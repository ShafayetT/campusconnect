import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Book from './pages/Book'
import MyBookings from './pages/MyBookings'
import AdminBookings from './pages/AdminBookings'
import MyRequests from './pages/MyRequests'
import AdminRequests from './pages/AdminRequests'
import AdminResources from './pages/AdminResources'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/book" element={<Book />} />
        <Route path="/my-bookings" element={<MyBookings />} />
        <Route path="/admin" element={<AdminBookings />} />
        <Route path="/my-requests" element={<MyRequests />} />
        <Route path="/admin/requests" element={<AdminRequests />} />
        <Route path="/admin/resources" element={<AdminResources />} />
      </Routes>
    </BrowserRouter>
  )
}