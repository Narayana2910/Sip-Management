import {
  createContext,
  startTransition,
  useContext,
  useState,
} from 'react'
import { loginAdmin } from '../models/authModel'
import { TOKEN_STORAGE_KEY } from '../models/apiClient'

const SESSION_STORAGE_KEY = 'sip_admin_session'

const AuthContext = createContext(null)

const getStoredSession = () => {
  const rawSession = localStorage.getItem(SESSION_STORAGE_KEY)

  if (!rawSession) {
    return null
  }

  try {
    return JSON.parse(rawSession)
  } catch {
    localStorage.removeItem(SESSION_STORAGE_KEY)
    return null
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => getStoredSession())

  const signIn = async ({ email, password }) => {
    const response = await loginAdmin(email, password)

    if (response?.user?.role !== 'admin') {
      throw new Error('Only admin dashboard access is enabled.')
    }

    const nextSession = {
      user: response.user,
      token: response.token,
    }

    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(nextSession))
    localStorage.setItem(TOKEN_STORAGE_KEY, response.token)

    startTransition(() => {
      setSession(nextSession)
    })

    return nextSession
  }

  const signOut = () => {
    localStorage.removeItem(SESSION_STORAGE_KEY)
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    setSession(null)
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        signIn,
        signOut,
        isAuthenticated: Boolean(session?.token),
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuthController = () => useContext(AuthContext)
