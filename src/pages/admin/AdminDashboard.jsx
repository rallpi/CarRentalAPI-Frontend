import { useState, useEffect } from 'react'
import axiosAdmin from '../../api/axiosAdmin'

function StatCard({ label, value, icon, accent }) {
  return (
    <div className="bg-gray-900 rounded-2xl border border-gray-800 p-6 flex items-center gap-5">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${accent}`}>
        {icon}
      </div>
      <div>
        <p className="text-gray-400 text-sm">{label}</p>
        <p className="text-white text-2xl font-bold">{value}</p>
      </div>
    </div>
  )
}

export default function AdminDashboard() {
  const [stats, setStats] = useState({ total: 0, available: 0, rented: 0, rentals: 0, active: 0, revenue: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      axiosAdmin.get('/cars'),
      axiosAdmin.get('/rentals'),
    ]).then(([carsRes, rentalsRes]) => {
      const cars = carsRes.data
      const rentals = rentalsRes.data
      const activeRentals = rentals.filter(r => !r.isCancelled && r.isAvailable)
      const revenue = rentals
        .filter(r => !r.isCancelled)
        .reduce((sum, r) => sum + (r.totalPrice || 0), 0)
      setStats({
        total: cars.length,
        available: cars.filter(c => c.available).length,
        rented: cars.filter(c => !c.available).length,
        rentals: rentals.length,
        active: activeRentals.length,
        revenue,
      })
    }).catch(() => {}).finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px]">
        <p className="text-gray-400">Loading dashboard...</p>
      </div>
    )
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white mb-1">Dashboard</h1>
        <p className="text-gray-400 text-sm">Overview of your car rental business</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <StatCard label="Total Cars" value={stats.total} icon="🚗" accent="bg-blue-900/40" />
        <StatCard label="Available" value={stats.available} icon="✅" accent="bg-green-900/40" />
        <StatCard label="Currently Rented" value={stats.rented} icon="🔑" accent="bg-yellow-900/40" />
        <StatCard label="Total Rentals" value={stats.rentals} icon="📋" accent="bg-purple-900/40" />
        <StatCard label="Active Rentals" value={stats.active} icon="⚡" accent="bg-orange-900/40" />
        <StatCard label="Total Revenue" value={`$${stats.revenue.toFixed(2)}`} icon="💰" accent="bg-emerald-900/40" />
      </div>
    </div>
  )
}
