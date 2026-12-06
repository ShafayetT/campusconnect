import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'

export default function Book() {
  const navigate = useNavigate()
  const location = useLocation()
  const resource = location.state?.resource
  const token = localStorage.getItem('token')
  const [form, setForm] = useState({ booking_date: '', start_time: '', end_time: '' })
  const [error, setError] = useState('')

  if (!token) return <Navigate to="/login" />
  if (!resource) return <Navigate to="/dashboard" />

  const t = new Date()
  const minDate = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const res = await fetch('http://localhost:5000/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ resource_id: resource.id, ...form }),
      })
      const data = await res.json()
      if (!res.ok) return setError(data.error)
      alert('Booking request sent! Waiting for admin approval.')
      navigate('/my-bookings')
    } catch {
      setError('Cannot connect to server')
    }
  }

  const inputClass = 'w-full border border-gray-300 rounded px-3 py-2 mb-3 focus:outline-none focus:border-teal-600'

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-lg shadow w-96">
        <h1 className="text-2xl font-bold text-teal-700 mb-1">Book: {resource.name}</h1>
        <p className="text-gray-500 mb-5">{resource.location}</p>
        {error && <p className="text-red-600 mb-3">{error}</p>}
        <label className="text-sm text-gray-600">Date</label>
        <input className={inputClass} type="date" name="booking_date" min={minDate} value={form.booking_date} onChange={handleChange} required />
        <label className="text-sm text-gray-600">Start time</label>
        <input className={inputClass} type="time" name="start_time" value={form.start_time} onChange={handleChange} required />
        <label className="text-sm text-gray-600">End time</label>
        <input className={inputClass} type="time" name="end_time" value={form.end_time} onChange={handleChange} required />
        <button className="w-full bg-teal-600 text-white py-2 rounded hover:bg-teal-700">Send request</button>
        <Link to="/dashboard" className="block text-center mt-4 text-sm text-teal-700 underline">Back to resources</Link>
      </form>
    </div>
  )
}