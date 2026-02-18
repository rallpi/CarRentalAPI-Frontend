import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(() => {
    try {
      const stored = localStorage.getItem('customerData')
      return stored ? JSON.parse(stored) : null
    } catch {
      return null
    }
  })

  function login(token, customerData) {
    localStorage.setItem('customerToken', token)
    localStorage.setItem('customerData', JSON.stringify(customerData))
    setCustomer(customerData)
  }

  function logout() {
    localStorage.removeItem('customerToken')
    localStorage.removeItem('customerData')
    setCustomer(null)
  }

  return (
    <AuthContext.Provider value={{ customer, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
