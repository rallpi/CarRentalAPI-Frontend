import { useState, useEffect } from 'react'
import axiosCustomer from '../../api/axiosCustomer'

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

export default function MyRentalsPage() {
  const [rentals, setRentals] = useState([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(null)
  const [message, setMessage] = useState(null)

  function showMessage(text, type = 'success') {
    setMessage({ text, type })
    setTimeout(() => setMessage(null), 4000)
  }

  async function fetchRentals() {
    try {
      const { data } = await axiosCustomer.get('/rentals/my-rentals')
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
      await axiosCustomer.put(`/rentals/${id}/cancel`)
      showMessage('Rental cancelled successfully')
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
      await axiosCustomer.put(`/rentals/${id}/return`)
      showMessage('Car returned successfully')
      fetchRentals()
    } catch (err) {
      showMessage(err.response?.data?.message || 'Return failed', 'error')
    } finally {
      setActionLoading(null)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-65px)]">
        <div className="text-gray-400">Loading rentals...</div>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">My Rentals</h1>
        <p className="text-gray-400">Manage your car rentals</p>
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

      {rentals.length === 0 ? (
        <div className="text-center text-gray-500 py-20">
          <p className="text-lg">No rentals yet</p>
          <p className="text-sm mt-2">Browse cars and book your first rental</p>
        </div>
      ) : (
        <div className="space-y-4">
          {rentals.map((rental) => {
            const status = getRentalStatus(rental)
            const car = rental.car
            return (
              <div key={rental.id} className="bg-gray-900 rounded-2xl border border-gray-800 p-6">
                <div className="flex items-start justify-between flex-wrap gap-4">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="text-white font-semibold text-lg">
                        {car?.brand} {car?.model}
                      </h3>
                      <StatusBadge status={status} />
                    </div>
                    <p className="text-gray-400 text-sm">{car?.year}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-yellow-400 font-bold text-xl">${rental.totalPrice?.toFixed(2)}</p>
                    <p className="text-gray-500 text-xs">Total price</p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-gray-500 text-xs uppercase tracking-wide mb-1">Start Date</p>
                    <p className="text-gray-300">{new Date(rental.startDate).toLocaleDateString()}</p>
                  </div>
                  {rental.returnDate && (
                    <div>
                      <p className="text-gray-500 text-xs uppercase tracking-wide mb-1">Returned</p>
                      <p className="text-gray-300">{new Date(rental.returnDate).toLocaleDateString()}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-gray-500 text-xs uppercase tracking-wide mb-1">$/day</p>
                    <p className="text-gray-300">${car?.dailyPrice}</p>
                  </div>
                </div>

                {status === 'Active' && (
                  <div className="mt-5 flex gap-3">
                    <button
                      onClick={() => handleCancel(rental.id)}
                      disabled={actionLoading === rental.id + '-cancel'}
                      className="text-sm bg-gray-800 hover:bg-gray-700 disabled:opacity-50 text-gray-300 px-4 py-2 rounded-lg transition-colors"
                    >
                      {actionLoading === rental.id + '-cancel' ? 'Cancelling...' : 'Cancel'}
                    </button>
                    <button
                      onClick={() => handleReturn(rental.id)}
                      disabled={actionLoading === rental.id + '-return'}
                      className="text-sm bg-yellow-400 hover:bg-yellow-500 disabled:opacity-50 text-gray-900 font-semibold px-4 py-2 rounded-lg transition-colors"
                    >
                      {actionLoading === rental.id + '-return' ? 'Processing...' : 'Return Car'}
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
