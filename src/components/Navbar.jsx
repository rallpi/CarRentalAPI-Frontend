import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { customer, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/cars')
  }

  return (
    <nav className="bg-gray-900 border-b border-gray-800 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/cars" className="text-yellow-400 font-bold text-xl tracking-tight">
          CarRental
        </Link>
        <div className="flex items-center gap-6">
          <Link to="/cars" className="text-gray-300 hover:text-yellow-400 transition-colors text-sm">
            Browse Cars
          </Link>
          {customer ? (
            <>
              <Link to="/my-rentals" className="text-gray-300 hover:text-yellow-400 transition-colors text-sm">
                My Rentals
              </Link>
              <span className="text-gray-400 text-sm">{customer.firstName} {customer.lastName}</span>
              <button
                onClick={handleLogout}
                className="text-sm bg-gray-800 hover:bg-gray-700 text-gray-300 px-4 py-2 rounded-lg transition-colors"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-gray-300 hover:text-yellow-400 transition-colors text-sm">
                Login
              </Link>
              <Link
                to="/register"
                className="text-sm bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-semibold px-4 py-2 rounded-lg transition-colors"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
