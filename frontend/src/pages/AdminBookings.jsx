import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'

const API = 'http://localhost:5000/api/admin'

const badge = {
  pending: 'bg-amber-100 text-amber-800',
  approved: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
  cancelled: 'bg-gray-200 text-gray-700',
}

export default function AdminBookings() {
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  const token = localStorage.getItem('token')
  const [bookings, setBookings] = useState([])
  const [error, setError] = useState('')

  const load = () => {
    fetch(`${API}/bookings`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((d) => setBookings(Array.isArray(d) ? d : []))
  }

  useEffect(() => {
    if (token && user?.role === 'admin') load()
  }, [token])

  if (!user) return <Navigate to="/login" />
  if (user.role !== 'admin') return <Navigate to="/dashboard" />

  const update = async (id, status) => {
    setError('')
    const res = await fetch(`${API}/bookings/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status }),
    })
    const data = await res.json()
    if (!res.ok) setError(data.error)
    load()
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-teal-700 text-white px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">CampusConnect Admin</h1>
        <Link to="/dashboard" className="bg-white text-teal-700 px-4 py-1 rounded">Resources</Link>
      </div>
      <div className="p-6 max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold mb-4">All Bookings</h2>
        {error && <p className="text-red-600 mb-3">{error}</p>}
        {bookings.length === 0 && <p className="text-gray-500">No bookings yet.</p>}
        <div className="space-y-3">
          {bookings.map((b) => (
            <div key={b.id} className="bg-white rounded-lg shadow p-4 flex justify-between items-center">
              <div>
                <h3 className="font-bold">{b.resource}</h3>
                <p className="text-sm text-gray-600">
                  {b.student} {b.student_id && `(${b.student_id})`}
                </p>
                <p className="text-sm text-gray-600">{b.booking_date}, {b.start_time} to {b.end_time}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-xs px-2 py-1 rounded ${badge[b.status]}`}>{b.status}</span>
                {b.status === 'pending' && (
                  <>
                    <button onClick={() => update(b.id, 'approved')} className="bg-teal-600 text-white px-3 py-1 rounded text-sm hover:bg-teal-700">Approve</button>
                    <button onClick={() => update(b.id, 'rejected')} className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700">Reject</button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}