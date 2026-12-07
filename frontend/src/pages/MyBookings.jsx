import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import Navbar from '../components/Navbar'

const API = 'http://localhost:5000/api/bookings'

const badge = {
  pending: 'bg-amber-100 text-amber-800',
  approved: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
  cancelled: 'bg-gray-200 text-gray-700',
}

export default function MyBookings() {
  const token = localStorage.getItem('token')
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)

  const load = () => {
    fetch(`${API}/my`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((d) => setBookings(Array.isArray(d) ? d : []))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    if (token) load()
  }, [token])

  if (!token) return <Navigate to="/login" />

  const cancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return
    await fetch(`${API}/${id}/cancel`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
    })
    load()
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <div className="p-6 max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold mb-4">My Bookings</h2>
        {loading && <p className="text-gray-500">Loading...</p>}
        {!loading && bookings.length === 0 && <p className="text-gray-500">No bookings yet.</p>}
        <div className="space-y-3">
          {bookings.map((b) => (
            <div key={b.id} className="bg-white rounded-lg shadow p-4 flex justify-between items-center">
              <div>
                <h3 className="font-bold">{b.resource}</h3>
                <p className="text-sm text-gray-600">{b.booking_date}, {b.start_time} to {b.end_time}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`text-xs px-2 py-1 rounded ${badge[b.status]}`}>{b.status}</span>
                {(b.status === 'pending' || b.status === 'approved') && (
                  <button onClick={() => cancel(b.id)} className="text-sm text-red-600 underline">Cancel</button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}