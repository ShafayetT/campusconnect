import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

export default function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', student_id: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const validate = () => {
    const e = {}
    if (form.name.trim().length < 2) e.name = 'Name must be at least 2 characters'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email address'
    if (form.password.length < 6) e.password = 'Password must be at least 6 characters'
    return e
  }

  const handleSubmit = async (ev) => {
    ev.preventDefault()
    setServerError('')
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setSubmitting(true)
    try {
      const res = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) return setServerError(data.error)
      alert('Registration successful! Please login.')
      navigate('/login')
    } catch {
      setServerError('Cannot connect to server')
    } finally {
      setSubmitting(false)
    }
  }

  const inputClass = 'w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-teal-600'
  const errorClass = 'text-red-600 text-sm mt-1'

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <form onSubmit={handleSubmit} noValidate className="bg-white p-8 rounded-lg shadow w-96">
        <h1 className="text-2xl font-bold text-teal-700 mb-1">CampusConnect</h1>
        <p className="text-gray-500 mb-5">Create your student account</p>
        {serverError && <p className="text-red-600 mb-3">{serverError}</p>}

        <div className="mb-3">
          <input className={inputClass} name="name" placeholder="Full name" value={form.name} onChange={handleChange} />
          {errors.name && <p className={errorClass}>{errors.name}</p>}
        </div>
        <div className="mb-3">
          <input className={inputClass} name="student_id" placeholder="Student ID" value={form.student_id} onChange={handleChange} />
        </div>
        <div className="mb-3">
          <input className={inputClass} name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} />
          {errors.email && <p className={errorClass}>{errors.email}</p>}
        </div>
        <div className="mb-4">
          <input className={inputClass} name="password" type="password" placeholder="Password (min 6 characters)" value={form.password} onChange={handleChange} />
          {errors.password && <p className={errorClass}>{errors.password}</p>}
        </div>

        <button disabled={submitting} className="w-full bg-teal-600 text-white py-2 rounded hover:bg-teal-700 disabled:opacity-60">
          {submitting ? 'Registering...' : 'Register'}
        </button>
        <p className="mt-4 text-sm text-gray-600">
          Already have an account? <Link to="/login" className="text-teal-700 underline">Login</Link>
        </p>
      </form>
    </div>
  )
}