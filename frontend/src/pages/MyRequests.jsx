import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'

const API = 'http://localhost:5000/api/requests'

const badge = {
  pending: 'bg-amber-100 text-amber-800',
  in_progress: 'bg-blue-100 text-blue-800',
  resolved: 'bg-green-100 text-green-800',
}
const label = { pending: 'Pending', in_progress: 'In Progress', resolved: 'Resolved' }

export default function MyRequests() {
  const token = localStorage.getItem('token')
  const [requests, setRequests] = useState([])
  const [form, setForm] = useState({ title: '', description: '' })
  const [error, setError] = useState('')

  const load = () => {
    fetch(`${API}/my`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((d) => setRequests(Array.isArray(d) ? d : []))
  }

  useEffect(() => {
    if (token) load()
  }, [token])

  if (!token) return <Navigate to="/login" />

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const res = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(form),
    })
    const data = await res.json()
    if (!res.ok) return setError(data.error)
    setForm({ title: '', description: '' })
    load()
  }

  const inputClass = 'w-full border border-gray-300 rounded px-3 py-2 mb-3 focus:outline-none focus:border-teal-600'

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-teal-700 text-white px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">CampusConnect</h1>
        <Link to="/dashboard" className="bg-white text-teal-700 px-4 py-1 rounded">Resources</Link>
      </div>
      <div className="p-6 max-w-3xl mx-auto">
        <h2 className="text-2xl font-bold mb-4">My Requests</h2>

        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-5 mb-6">
          <h3 className="font-bold mb-3">Report a problem</h3>
          {error && <p className="text-red-600 mb-3">{error}</p>}
          <input
            className={inputClass}
            placeholder="Title (e.g. Broken fan in Room 204)"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <textarea
            className={inputClass}
            rows="3"
            placeholder="Details (optional)"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <button className="bg-teal-600 text-white px-5 py-2 rounded hover:bg-teal-700">Submit request</button>
        </form>

        {requests.length === 0 && <p className="text-gray-500">No requests yet.</p>}
        <div className="space-y-3">
          {requests.map((q) => (
            <div key={q.id} className="bg-white rounded-lg shadow p-4 flex justify-between items-start gap-4">
              <div>
                <h3 className="font-bold">{q.title}</h3>
                {q.description && <p className="text-sm text-gray-600 mt-1">{q.description}</p>}
                <p className="text-xs text-gray-400 mt-1">{q.created_at}</p>
              </div>
              <span className={`text-xs px-2 py-1 rounded whitespace-nowrap ${badge[q.status]}`}>
                {label[q.status]}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}