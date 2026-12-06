import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'

const API = 'http://localhost:5000/api/resources'
const emptyForm = { name: '', category_id: '', capacity: '', location: '', status: 'available' }

export default function AdminResources() {
  const user = JSON.parse(localStorage.getItem('user') || 'null')
  const token = localStorage.getItem('token')
  const [resources, setResources] = useState([])
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')

  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }

  const load = () => {
    fetch(API, { headers })
      .then((r) => r.json())
      .then((d) => setResources(Array.isArray(d) ? d : []))
  }

  useEffect(() => {
    if (!token || user?.role !== 'admin') return
    load()
    fetch(`${API}/categories`, { headers })
      .then((r) => r.json())
      .then((d) => setCategories(Array.isArray(d) ? d : []))
  }, [token])

  if (!user) return <Navigate to="/login" />
  if (user.role !== 'admin') return <Navigate to="/dashboard" />

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const res = await fetch(editingId ? `${API}/${editingId}` : API, {
      method: editingId ? 'PUT' : 'POST',
      headers,
      body: JSON.stringify(form),
    })
    const data = await res.json()
    if (!res.ok) return setError(data.error)
    setForm(emptyForm)
    setEditingId(null)
    load()
  }

  const startEdit = (r) => {
    setEditingId(r.id)
    setForm({
      name: r.name,
      category_id: r.category_id,
      capacity: r.capacity || '',
      location: r.location || '',
      status: r.status,
    })
    window.scrollTo(0, 0)
  }

  const cancelEdit = () => {
    setEditingId(null)
    setForm(emptyForm)
    setError('')
  }

  const remove = async (id) => {
    if (!window.confirm('Delete this resource?')) return
    setError('')
    const res = await fetch(`${API}/${id}`, { method: 'DELETE', headers })
    const data = await res.json()
    if (!res.ok) setError(data.error)
    load()
  }

  const inputClass = 'w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-teal-600'

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-teal-700 text-white px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">CampusConnect Admin</h1>
        <div className="flex gap-4">
          <Link to="/admin" className="underline">Bookings</Link>
          <Link to="/admin/requests" className="underline">Requests</Link>
          <Link to="/dashboard" className="bg-white text-teal-700 px-4 py-1 rounded">Resources</Link>
        </div>
      </div>

      <div className="p-6 max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold mb-4">Manage Resources</h2>

        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-5 mb-6">
          <h3 className="font-bold mb-3">{editingId ? 'Edit resource' : 'Add new resource'}</h3>
          {error && <p className="text-red-600 mb-3">{error}</p>}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
            <input className={inputClass} name="name" placeholder="Name" value={form.name} onChange={handleChange} />
            <select className={inputClass} name="category_id" value={form.category_id} onChange={handleChange}>
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <input className={inputClass} name="capacity" type="number" min="1" placeholder="Capacity (optional)" value={form.capacity} onChange={handleChange} />
            <input className={inputClass} name="location" placeholder="Location" value={form.location} onChange={handleChange} />
            {editingId && (
              <select className={inputClass} name="status" value={form.status} onChange={handleChange}>
                <option value="available">Available</option>
                <option value="unavailable">Unavailable</option>
              </select>
            )}
          </div>
          <div className="flex gap-3">
            <button className="bg-teal-600 text-white px-5 py-2 rounded hover:bg-teal-700">
              {editingId ? 'Save changes' : 'Add resource'}
            </button>
            {editingId && (
              <button type="button" onClick={cancelEdit} className="border border-gray-300 px-5 py-2 rounded">
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="space-y-3">
          {resources.map((r) => (
            <div key={r.id} className="bg-white rounded-lg shadow p-4 flex justify-between items-center">
              <div>
                <h3 className="font-bold">{r.name}</h3>
                <p className="text-sm text-gray-600">
                  {r.category} - {r.location} {r.capacity && `- Capacity ${r.capacity}`}
                </p>
                <p className="text-sm text-gray-500">Status: {r.status}</p>
              </div>
              <div className="flex gap-3">
                <button onClick={() => startEdit(r)} className="text-teal-700 underline text-sm">Edit</button>
                <button onClick={() => remove(r.id)} className="text-red-600 underline text-sm">Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}