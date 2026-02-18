import { useState, useEffect } from 'react'
import axiosAdmin from '../../api/axiosAdmin'

const emptyForm = {
  brand: '',
  model: '',
  year: '',
  dailyPrice: '',
  available: true,
}

function CarModal({ car, onClose, onSaved }) {
  const [form, setForm] = useState(car ? { ...car } : emptyForm)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(e) {
    const { name, value, type, checked } = e.target
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const payload = {
        ...form,
        year: Number(form.year),
        dailyPrice: Number(form.dailyPrice),
      }
      if (car) {
        // PUT must include id
        await axiosAdmin.put(`/cars/${car.id}`, { id: car.id, ...payload })
      } else {
        await axiosAdmin.post('/cars', payload)
      }
      onSaved()
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data || 'Save failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-4 overflow-y-auto py-8">
      <div className="bg-gray-900 rounded-2xl p-6 w-full max-w-lg border border-gray-800 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">{car ? 'Edit Car' : 'Add Car'}</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-300 text-2xl leading-none">&times;</button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-900/40 border border-red-700 rounded-lg text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-400 text-xs mb-1.5 uppercase tracking-wide">Brand *</label>
              <input name="brand" value={form.brand} onChange={handleChange} required
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-yellow-400 transition-colors" />
            </div>
            <div>
              <label className="block text-gray-400 text-xs mb-1.5 uppercase tracking-wide">Model *</label>
              <input name="model" value={form.model} onChange={handleChange} required
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-yellow-400 transition-colors" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-400 text-xs mb-1.5 uppercase tracking-wide">Year *</label>
              <input name="year" type="number" value={form.year} onChange={handleChange} required min="1900" max="2100"
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-yellow-400 transition-colors" />
            </div>
            <div>
              <label className="block text-gray-400 text-xs mb-1.5 uppercase tracking-wide">Price/Day ($) *</label>
              <input name="dailyPrice" type="number" value={form.dailyPrice} onChange={handleChange} required min="0" step="0.01"
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-yellow-400 transition-colors" />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <input type="checkbox" id="available" name="available" checked={form.available} onChange={handleChange}
              className="w-4 h-4 accent-yellow-400" />
            <label htmlFor="available" className="text-gray-300 text-sm">Available for rental</label>
          </div>

          <div className="flex gap-3 mt-2">
            <button type="button" onClick={onClose}
              className="flex-1 bg-gray-800 hover:bg-gray-700 text-gray-300 py-2.5 rounded-lg transition-colors text-sm">
              Cancel
            </button>
            <button type="submit" disabled={loading}
              className="flex-1 bg-yellow-400 hover:bg-yellow-500 disabled:opacity-50 text-gray-900 font-semibold py-2.5 rounded-lg transition-colors text-sm">
              {loading ? 'Saving...' : car ? 'Save Changes' : 'Add Car'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function AdminCarsPage() {
  const [cars, setCars] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null) // null | 'add' | car object
  const [deleteId, setDeleteId] = useState(null)
  const [message, setMessage] = useState(null)

  function showMessage(text, type = 'success') {
    setMessage({ text, type })
    setTimeout(() => setMessage(null), 4000)
  }

  async function fetchCars() {
    try {
      const { data } = await axiosAdmin.get('/cars')
      setCars(data)
    } catch {
      // handled by interceptor
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchCars() }, [])

  async function handleDelete(id) {
    try {
      await axiosAdmin.delete(`/cars/${id}`)
      showMessage('Car deleted')
      setDeleteId(null)
      fetchCars()
    } catch (err) {
      showMessage(err.response?.data?.message || 'Delete failed', 'error')
      setDeleteId(null)
    }
  }

  function handleSaved() {
    setModal(null)
    showMessage(modal === 'add' ? 'Car added successfully' : 'Car updated successfully')
    fetchCars()
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white mb-1">Cars</h1>
          <p className="text-gray-400 text-sm">Manage your car fleet</p>
        </div>
        <button
          onClick={() => setModal('add')}
          className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-semibold px-5 py-2.5 rounded-lg transition-colors text-sm"
        >
          + Add Car
        </button>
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

      {loading ? (
        <div className="text-gray-400">Loading cars...</div>
      ) : cars.length === 0 ? (
        <div className="text-center text-gray-500 py-20">No cars found. Add your first car.</div>
      ) : (
        <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800">
                <th className="text-left text-gray-400 text-xs uppercase tracking-wide px-6 py-4">Car</th>
                <th className="text-left text-gray-400 text-xs uppercase tracking-wide px-6 py-4">Details</th>
                <th className="text-left text-gray-400 text-xs uppercase tracking-wide px-6 py-4">Price/Day</th>
                <th className="text-left text-gray-400 text-xs uppercase tracking-wide px-6 py-4">Status</th>
                <th className="text-right text-gray-400 text-xs uppercase tracking-wide px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {cars.map((car) => (
                <tr key={car.id} className="border-b border-gray-800 last:border-0 hover:bg-gray-800/30 transition-colors">
                  <td className="px-6 py-4">
                    <p className="text-white font-medium">{car.brand} {car.model}</p>
                    <p className="text-gray-500 text-xs">{car.year}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-gray-300 text-sm">{car.year}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-yellow-400 font-semibold">${car.dailyPrice}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs px-2.5 py-1 rounded-full border ${
                      car.available
                        ? 'bg-green-900/40 text-green-400 border-green-700'
                        : 'bg-gray-800 text-gray-400 border-gray-700'
                    }`}>
                      {car.available ? 'Available' : 'Rented'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => setModal(car)}
                        className="text-xs bg-gray-800 hover:bg-gray-700 text-gray-300 px-3 py-1.5 rounded-lg transition-colors"
                      >
                        Edit
                      </button>
                      {deleteId === car.id ? (
                        <div className="flex gap-1">
                          <button
                            onClick={() => handleDelete(car.id)}
                            className="text-xs bg-red-700 hover:bg-red-600 text-white px-3 py-1.5 rounded-lg transition-colors"
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => setDeleteId(null)}
                            className="text-xs bg-gray-800 hover:bg-gray-700 text-gray-300 px-3 py-1.5 rounded-lg transition-colors"
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setDeleteId(car.id)}
                          className="text-xs bg-gray-800 hover:bg-red-900/40 hover:text-red-400 text-gray-400 px-3 py-1.5 rounded-lg transition-colors"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <CarModal
          car={modal === 'add' ? null : modal}
          onClose={() => setModal(null)}
          onSaved={handleSaved}
        />
      )}
    </div>
  )
}
