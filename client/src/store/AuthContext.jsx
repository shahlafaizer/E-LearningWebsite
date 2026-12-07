import { createContext, useContext, useMemo, useState } from 'react'

const AuthContext = createContext(null)
const stored = localStorage.getItem('learnHubUser')

export function AuthProvider({ children }) {
  const [user, setUser] = useState(stored ? JSON.parse(stored) : null)

  const value = useMemo(() => ({
    user,
    setCredentials(nextUser) {
      setUser(nextUser)
      localStorage.setItem('learnHubUser', JSON.stringify(nextUser))
    },
    logout() {
      setUser(null)
      localStorage.removeItem('learnHubUser')
    },
  }), [user])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}