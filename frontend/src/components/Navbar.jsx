import { Link, useNavigate } from 'react-router-dom'

export default function Navbar() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || 'null')

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  if (!user) return null

  return (
    <div className="bg-teal-700 text-white px-6 py-4 flex flex-wrap justify-between items-center gap-3">
      <h1 className="text-xl font-bold">CampusConnect</h1>
      <div className="flex flex-wrap items-center gap-4">
        <Link to="/dashboard" className="underline">Resources</Link>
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
  )
}