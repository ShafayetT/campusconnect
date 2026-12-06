import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'

const API = 'http://localhost:5000/api/requests/admin'

export default function AdminRequests() {
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  const token = localStorage.getItem('token')
  const [requests, setRequests] = useState([])

  const load = () => {
    fetch(`${API}/all`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((d) => setRequests(Array.isArray(d) ? d : []))
  }

  useEffect(() => {
    if (token && user?.role === 'admin') load()
  }, [token])

  if (!user) return <Navigate to="/login" />
  if (user.role !== 'admin') return <Navigate to="/dashboard" />

  const update = async (id, status) => {
    await fetch(`${API}/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status }),
    })
    load()
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-teal-700 text-white px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">CampusConnect Admin</h1>
        <div className="flex gap-4">
          <Link to="/admin" className="underline">Bookings</Link>
          <Link to="/dashboard" className="bg-white text-teal-700 px-4 py-1 rounded">Resources</Link>
        </div>
      </div>
      <div className="p-6 max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold mb-4">All Requests</h2>
        {requests.length === 0 && <p className="text-gray-500">No requests yet.</p>}
        <div className="space-y-3">
          {requests.map((q) => (
            <div key={q.id} className="bg-white rounded-lg shadow p-4 flex justify-between items-start gap-4">
              <div>
                <h3 className="font-bold">{q.title}</h3>
                {q.description && <p className="text-sm text-gray-600 mt-1">{q.description}</p>}
                <p className="text-sm text-gray-500 mt-1">
                  {q.student} {q.student_id && `(${q.student_id})`} - {q.created_at}
                </p>
              </div>
              <select
                className="border border-gray-300 rounded px-3 py-1 bg-white"
                value={q.status}
                onChange={(e) => update(q.id, e.target.value)}
              >
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}