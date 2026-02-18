import { useState, useEffect } from 'react'
import axiosAdmin from '../../api/axiosAdmin'

function getRentalStatus(rental) {
  if (rental.isCancelled) return 'Cancelled'
  if (!rental.isAvailable) return 'Returned'
  return 'Active'
}

function StatusBadge({ status }) {
  const styles = {
    Active: 'bg-green-900/40 text-green-400 border-green-700',
    Returned: 'bg-gray-800 text-gray-400 border-gray-700',
    Cancelled: 'bg-red-900/40 text-red-400 border-red-700',
  }
  return (
    <span className={`text-xs px-2.5 py-1 rounded-full border ${styles[status]}`}>
      {status}
    </span>
  )
}

export default function AdminRentalsPage() {
  const [rentals, setRentals] = useState([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(null)
  const [message, setMessage] = useState(null)
  const [filter, setFilter] = useState('all')

  function showMessage(text, type = 'success') {
    setMessage({ text, type })
    setTimeout(() => setMessage(null), 4000)
  }

  async function fetchRentals() {
    try {
      const { data } = await axiosAdmin.get('/rentals')
      setRentals(data)
    } catch {
      // handled by interceptor
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchRentals() }, [])

  async function handleCancel(id) {
    setActionLoading(id + '-cancel')
    try {
      await axiosAdmin.put(`/rentals/${id}/cancel`)
      showMessage('Rental cancelled')
      fetchRentals()
    } catch (err) {
      showMessage(err.response?.data?.message || 'Cancel failed', 'error')
    } finally {
      setActionLoading(null)
    }
  }

  async function handleReturn(id) {
    setActionLoading(id + '-return')
    try {
      await axiosAdmin.put(`/rentals/${id}/return`)
      showMessage('Car marked as returned')
      fetchRentals()
    } catch (err) {
      showMessage(err.response?.data?.message || 'Return failed', 'error')
    } finally {
      setActionLoading(null)
    }
  }

  const filtered = rentals.filter((r) => {
    if (filter === 'all') return true
    return getRentalStatus(r).toLowerCase() === filter
  })

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white mb-1">Rentals</h1>
        <p className="text-gray-400 text-sm">View and manage all rentals</p>
      </div>

      {message && (
        <div className={`mb-6 p-4 rounded-lg border text-sm ${
          message.type === 'error'
            ? 'bg-red-900/40 border-red-700 text-red-400'
            : 'bg-green-900/40 border-green-700 text-green-400'
        }`}>
          {message.text}
        </div>
      )}

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6">
        {['all', 'active', 'returned', 'cancelled'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`text-sm px-4 py-2 rounded-lg transition-colors capitalize ${
              filter === f
                ? 'bg-yellow-400 text-gray-900 font-semibold'
                : 'bg-gray-800 text-gray-400 hover:text-white'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-gray-400">Loading rentals...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center text-gray-500 py-20">No rentals found</div>
      ) : (
        <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left text-gray-400 text-xs uppercase tracking-wide px-6 py-4">Car</th>
                <th className="text-left text-gray-400 text-xs uppercase tracking-wide px-6 py-4">Customer</th>
                <th className="text-left text-gray-400 text-xs uppercase tracking-wide px-6 py-4">Dates</th>
                <th className="text-left text-gray-400 text-xs uppercase tracking-wide px-6 py-4">Total</th>
                <th className="text-left text-gray-400 text-xs uppercase tracking-wide px-6 py-4">Status</th>
                <th className="text-right text-gray-400 text-xs uppercase tracking-wide px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((rental) => {
                const status = getRentalStatus(rental)
                const car = rental.car
                const customer = rental.customer
                return (
                  <tr key={rental.id} className="border-b border-gray-800 last:border-0 hover:bg-gray-800/30 transition-colors">
                    <td className="px-6 py-4">
                      <p className="text-white font-medium">{car?.brand} {car?.model}</p>
                      <p className="text-gray-500 text-xs">{car?.year}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-gray-300 text-sm">{customer?.firstName} {customer?.lastName}</p>
                      <p className="text-gray-500 text-xs">{customer?.email}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-gray-300 text-sm">
                        {new Date(rental.startDate).toLocaleDateString()} –{' '}
                        {new Date(rental.endDate).toLocaleDateString()}
                      </p>
                      {rental.returnDate && (
                        <p className="text-gray-500 text-xs">
                          Returned: {new Date(rental.returnDate).toLocaleDateString()}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-yellow-400 font-semibold">${rental.totalPrice?.toFixed(2)}</span>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={status} />
                    </td>
                    <td className="px-6 py-4">
                      {status === 'Active' && (
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleCancel(rental.id)}
                            disabled={actionLoading === rental.id + '-cancel'}
                            className="text-xs bg-gray-800 hover:bg-gray-700 disabled:opacity-50 text-gray-300 px-3 py-1.5 rounded-lg transition-colors"
                          >
                            {actionLoading === rental.id + '-cancel' ? '...' : 'Cancel'}
                          </button>
                          <button
                            onClick={() => handleReturn(rental.id)}
                            disabled={actionLoading === rental.id + '-return'}
                            className="text-xs bg-yellow-400 hover:bg-yellow-500 disabled:opacity-50 text-gray-900 font-semibold px-3 py-1.5 rounded-lg transition-colors"
                          >
                            {actionLoading === rental.id + '-return' ? '...' : 'Return'}
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
