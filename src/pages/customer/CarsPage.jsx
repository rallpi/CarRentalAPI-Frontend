import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import axiosCustomer from '../../api/axiosCustomer'

function BookModal({ car, onClose, onBooked }) {
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const today = new Date().toISOString().split('T')[0]

  async function handleBook() {
    if (!startDate || !endDate) {
      setError('Please select both dates')
      return
    }
    if (endDate <= startDate) {
      setError('End date must be after start date')
      return
    }
    setError('')
    setLoading(true)
    try {
      await axiosCustomer.post('/rentals/book', {
        carID: car.id,
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
      })
      onBooked()
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data || 'Booking failed')
    } finally {
      setLoading(false)
    }
  }

  const days =
    startDate && endDate && endDate > startDate
      ? Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24))
      : 0
  const total = days * (car.dailyPrice || 0)

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-4">
      <div className="bg-gray-900 rounded-2xl p-6 w-full max-w-md border border-gray-800 shadow-2xl">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-white">Book {car.brand} {car.model}</h2>
            <p className="text-yellow-400 text-sm mt-1">${car.dailyPrice}/day</p>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-300 text-2xl leading-none">&times;</button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-900/40 border border-red-700 rounded-lg text-red-400 text-sm">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="block text-gray-400 text-xs mb-1.5 uppercase tracking-wide">Start Date</label>
            <input
              type="date"
              min={today}
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-yellow-400 transition-colors"
            />
          </div>
          <div>
            <label className="block text-gray-400 text-xs mb-1.5 uppercase tracking-wide">End Date</label>
            <input
              type="date"
              min={startDate || today}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-yellow-400 transition-colors"
            />
          </div>

          {days > 0 && (
            <div className="bg-gray-800 rounded-lg p-4 text-sm">
              <div className="flex justify-between text-gray-400 mb-1">
                <span>{days} day{days !== 1 ? 's' : ''} × ${car.dailyPrice}/day</span>
              </div>
              <div className="flex justify-between text-white font-semibold border-t border-gray-700 pt-2 mt-2">
                <span>Total</span>
                <span className="text-yellow-400">${total.toFixed(2)}</span>
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 bg-gray-800 hover:bg-gray-700 text-gray-300 py-2.5 rounded-lg transition-colors text-sm"
          >
            Cancel
          </button>
          <button
            onClick={handleBook}
            disabled={loading}
            className="flex-1 bg-yellow-400 hover:bg-yellow-500 disabled:opacity-50 text-gray-900 font-semibold py-2.5 rounded-lg transition-colors text-sm"
          >
            {loading ? 'Booking...' : 'Confirm Booking'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function CarsPage() {
  const { customer } = useAuth()
  const navigate = useNavigate()
  const [cars, setCars] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedCar, setSelectedCar] = useState(null)
  const [bookedMessage, setBookedMessage] = useState('')

  useEffect(() => {
    axiosCustomer.get('/cars').then(({ data }) => {
      setCars(data)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  function handleBookClick(car) {
    if (!customer) {
      navigate('/login')
      return
    }
    setSelectedCar(car)
  }

  function handleBooked() {
    setSelectedCar(null)
    setBookedMessage('Booking confirmed! Check your rentals.')
    setTimeout(() => setBookedMessage(''), 4000)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-65px)]">
        <div className="text-gray-400">Loading cars...</div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Available Cars</h1>
        <p className="text-gray-400">Find the perfect car for your trip</p>
      </div>

      {bookedMessage && (
        <div className="mb-6 p-4 bg-green-900/40 border border-green-700 rounded-lg text-green-400">
          {bookedMessage}
        </div>
      )}

      {cars.length === 0 ? (
        <div className="text-center text-gray-500 py-20">No cars available at the moment</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {cars.map((car) => (
            <div key={car.id} className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden hover:border-gray-700 transition-colors">
              <div className="bg-gray-800 h-40 flex items-center justify-center">
                <span className="text-5xl">🚗</span>
              </div>
              <div className="p-5">
                <h3 className="text-white font-semibold text-lg">{car.brand} {car.model}</h3>
                <p className="text-gray-400 text-sm mt-1">{car.year}</p>
                <div className="mt-4 flex items-center justify-between">
                  <div>
                    <span className="text-yellow-400 font-bold text-xl">${car.dailyPrice}</span>
                    <span className="text-gray-500 text-sm">/day</span>
                  </div>
                  <button
                    onClick={() => handleBookClick(car)}
                    className={`text-sm font-semibold px-4 py-2 rounded-lg transition-colors ${
                      car.available
                        ? 'bg-yellow-400 hover:bg-yellow-500 text-gray-900'
                        : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                    }`}
                    disabled={!car.available}
                  >
                    {car.available ? 'Book' : 'Unavailable'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedCar && (
        <BookModal
          car={selectedCar}
          onClose={() => setSelectedCar(null)}
          onBooked={handleBooked}
        />
      )}
    </div>
  )
}
