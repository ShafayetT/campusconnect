import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

export default function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', student_id: '', email: '', password: '' })
  const [error, setError] = useState('')

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const res = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) return setError(data.error)
      alert('Registration successful! Please login.')
      navigate('/login')
    } catch {
      setError('Cannot connect to server')
    }
  }

  const inputClass = 'w-full border border-gray-300 rounded px-3 py-2 mb-3 focus:outline-none focus:border-teal-600'

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-lg shadow w-96">
        <h1 className="text-2xl font-bold text-teal-700 mb-1">CampusConnect</h1>
        <p className="text-gray-500 mb-5">Create your student account</p>
        {error && <p className="text-red-600 mb-3">{error}</p>}
        <input className={inputClass} name="name" placeholder="Full name" value={form.name} onChange={handleChange} />
        <input className={inputClass} name="student_id" placeholder="Student ID" value={form.student_id} onChange={handleChange} />
        <input className={inputClass} name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} />
        <input className={inputClass} name="password" type="password" placeholder="Password" value={form.password} onChange={handleChange} />
        <button className="w-full bg-teal-600 text-white py-2 rounded hover:bg-teal-700">Register</button>
        <p className="mt-4 text-sm text-gray-600">
          Already have an account? <Link to="/login" className="text-teal-700 underline">Login</Link>
        </p>
      </form>
    </div>
  )
}
