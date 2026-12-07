import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'

const API = 'http://localhost:5000/api/resources'

export default function Dashboard() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  const token = localStorage.getItem('token')
  const [resources, setResources] = useState([])
  const [categories, setCategories] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!token) return
    fetch(`${API}/categories`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((d) => setCategories(Array.isArray(d) ? d : []))
  }, [token])

useEffect(() => {
  if (!token) return
  setLoading(true)
  const params = new URLSearchParams({ search, category })
  fetch(`${API}?${params}`, { headers: { Authorization: `Bearer ${token}` } })
    .then((r) => r.json())
    .then((d) => setResources(Array.isArray(d) ? d : []))
    .finally(() => setLoading(false))
}, [search, category, token])

  if (!user) return <Navigate to="/login" />

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-teal-700 text-white px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">CampusConnect</h1>
        <div className="flex items-center gap-4">
          <Link to="/my-bookings" className="underline">My Bookings</Link>
          <Link to="/my-requests" className="underline">My Requests</Link>
{user.role === 'admin' && (
  <>
    <Link to="/admin" className="underline">Admin Bookings</Link>
    <Link to="/admin/requests" className="underline">Admin Requests</Link>
    <Link to="/admin/resources" className="underline">Admin Resources</Link>
  </>
)}
          <span>{user.name} ({user.role})</span>
          <button onClick={logout} className="bg-white text-teal-700 px-4 py-1 rounded">Logout</button>
        </div>
      </div>

      <div className="p-6 max-w-5xl mx-auto">
        <h2 className="text-2xl font-bold mb-4">Campus Resources</h2>

        <div className="flex gap-3 mb-6">
          <input
            className="flex-1 border border-gray-300 rounded px-3 py-2 bg-white"
            placeholder="Search by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="border border-gray-300 rounded px-3 py-2 bg-white"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
{loading && <p className="text-gray-500">Loading...</p>}
{!loading && resources.length === 0 && <p className="text-gray-500">No resources found.</p>}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {resources.map((r) => (
            <div key={r.id} className="bg-white rounded-lg shadow p-4">
              <span className="text-xs bg-teal-100 text-teal-800 px-2 py-1 rounded">{r.category}</span>
              <h3 className="text-lg font-bold mt-2">{r.name}</h3>
              <p className="text-gray-600 text-sm mt-1">Location: {r.location}</p>
              {r.capacity && <p className="text-gray-600 text-sm">Capacity: {r.capacity}</p>}
              <p className="text-sm mt-2">
                Status: <span className="font-semibold">{r.status}</span>
              </p>
              {r.status === 'available' && (
                <Link
                  to="/book"
                  state={{ resource: r }}
                  className="inline-block mt-3 bg-teal-600 text-white px-4 py-1 rounded hover:bg-teal-700"
                >
                  Book
                </Link>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}