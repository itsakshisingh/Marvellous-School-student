// import { createContext, useContext, useState, useEffect } from 'react'

// const AuthContext = createContext()

// export function AuthProvider({ children }) {
//   const [user, setUser] = useState(null)
//   const [loading, setLoading] = useState(true)

//   useEffect(() => {
//     // Check for saved user in localStorage
//     const savedUser = localStorage.getItem('user')
//     if (savedUser) {
//       try {
//         const parsedUser = JSON.parse(savedUser)
//         console.log('Loaded user from localStorage:', parsedUser)
//         setUser(parsedUser)
//       } catch (e) {
//         console.error('Error parsing saved user:', e)
//         localStorage.removeItem('user')
//       }
//     }
//     setLoading(false)
//   }, [])

//   const login = (userData) => {
//     // Store both accessToken and token for compatibility
//     const userWithToken = {
//       ...userData,
//       token: userData.accessToken || userData.token,
//       accessToken: userData.accessToken
//     }
//     setUser(userWithToken)
//     localStorage.setItem('user', JSON.stringify(userWithToken))
//   }

//   const logout = () => {
//     setUser(null)
//     localStorage.removeItem('user')
//     localStorage.removeItem('accessToken')
//     localStorage.removeItem('refreshToken')
//     localStorage.removeItem('emailVerified') // Clear email verification status
//   }

//   const value = {
//     user,
//     login,
//     logout,
//     loading
//   }

//   return (
//     <AuthContext.Provider value={value}>
//       {children}
//     </AuthContext.Provider>
//   )
// }

// export function useAuth() {
//   const context = useContext(AuthContext)
//   if (!context) {
//     throw new Error('useAuth must be used within an AuthProvider')
//   }
//   return context
// }

import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check for saved user in localStorage
    const savedUser = localStorage.getItem('user')
    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser)
        console.log('Loaded user from localStorage:', parsedUser)
        setUser(parsedUser)

        // Ensure accessToken is also synced back to top level for backward compatibility
        if (parsedUser.accessToken && !localStorage.getItem('accessToken')) {
          localStorage.setItem('accessToken', parsedUser.accessToken)
        }
      } catch (e) {
        console.error('Error parsing saved user:', e)
        localStorage.removeItem('user')
      }
    }
    setLoading(false)
  }, [])

  const login = (userData) => {
    // Store both accessToken and token for compatibility
    const userWithToken = {
      ...userData,
      token: userData.accessToken || userData.token,
      accessToken: userData.accessToken
    }
    setUser(userWithToken)
    localStorage.setItem('user', JSON.stringify(userWithToken))
    if (userWithToken.accessToken) {
      localStorage.setItem('accessToken', userWithToken.accessToken)
    }
    if (userWithToken.refreshToken) {
      localStorage.setItem('refreshToken', userWithToken.refreshToken)
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('user')
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('emailVerified') // Clear email verification status
  }

  const updateUserPhoto = (photoUrl) => {
    if (user) {
      const updatedUser = { ...user, photo: photoUrl }
      setUser(updatedUser)
      localStorage.setItem('user', JSON.stringify(updatedUser))
    }
  }

  const value = {
    user,
    login,
    logout,
    loading,
    updateUserPhoto
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}