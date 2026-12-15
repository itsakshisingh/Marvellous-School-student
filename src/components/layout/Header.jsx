// import { Menu, Search, User } from 'lucide-react'
// import { useAuth } from '../../contexts/AuthContext'
// import { useNavigate } from 'react-router-dom'

// const Header = ({ onMenuClick }) => {
//   const { user } = useAuth()
//   const navigate = useNavigate()

//   const handleProfileClick = () => {
//     navigate('/profile')
//   }

//   return (
//     <header className="bg-white border-b border-gray-200 px-4 lg:px-6 py-4">
//       <div className="flex items-center justify-between">
//         <div className="flex items-center space-x-4">
//           <button
//             onClick={onMenuClick}
//             className="lg:hidden p-2 hover:bg-gray-100 rounded-md transition-colors"
//           >
//             <Menu className="w-5 h-5" />
//           </button>

//           <div className="relative hidden sm:block">
//             <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
//             <input
//               type="text"
//               placeholder="Search..."
//               className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none w-64"
//             />
//           </div>
//         </div>

//         <div className="flex items-center space-x-4">

//           <button
//             onClick={handleProfileClick}
//             className="flex items-center space-x-3 hover:bg-gray-50 p-2 rounded-lg transition-colors cursor-pointer"
//           >
//             <div className="hidden sm:block text-right">
//               <p className="text-sm font-medium text-gray-900">{user?.name || 'User'}</p>
//               <p className="text-xs text-gray-500 capitalize">{user?.role?.replace('_', ' ') || 'Role'}</p>
//             </div>
//             <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
//               <span className="text-white font-medium text-sm">
//                 {user?.name?.charAt(0) || 'U'}
//               </span>
//             </div>
//           </button>
//         </div>
//       </div>
//     </header>
//   )
// }

// export default Header

import { Menu, Search, User, Settings, LogOut, ChevronDown, Clock, Globe, Shield } from 'lucide-react'
import { useEffect, useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import GoogleTranslate from '../GoogleTranslate'
import { API_BASE_URL, BASE_URL } from '../../config/api';

const Header = ({ onMenuClick }) => {
  const { user, updateUserPhoto, logout } = useAuth()
  const navigate = useNavigate()
  const [profilePhoto, setProfilePhoto] = useState(user?.photo || null)
  const [showDropdown, setShowDropdown] = useState(false)
  const dropdownRef = useRef(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Fetch profile photo on mount only
  useEffect(() => {
    const fetchProfilePhoto = async () => {
      const token = localStorage.getItem('accessToken')
      if (!token) return

      try {
        const response = await fetch(`${API_BASE_URL}/auth/profile`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        })

        if (response.ok) {
          const data = await response.json()
          if (data.photo) {
            let photoUrl = data.photo
            if (!photoUrl.startsWith('http')) {
              photoUrl = photoUrl.replace(/^src\//, '')
              photoUrl = `${BASE_URL}/src/${photoUrl}`
            }
            setProfilePhoto(photoUrl)
            // Update context with photo
            if (updateUserPhoto) {
              updateUserPhoto(photoUrl)
            }
          }
        }
      } catch (err) {
        console.error('Error fetching profile photo:', err)
      }
    }

    // Only fetch once on mount
    fetchProfilePhoto()

    // Listen for photo updates from profile page
    const handlePhotoUpdate = (event) => {
      if (event.detail?.photoUrl) {
        setProfilePhoto(event.detail.photoUrl)
      }
    }

    window.addEventListener('profilePhotoUpdated', handlePhotoUpdate)
    return () => window.removeEventListener('profilePhotoUpdated', handlePhotoUpdate)
  }, []) // Empty dependency array - run only once on mount

  const toggleDropdown = () => {
    setShowDropdown(!showDropdown)
  }

  const handleNavigate = (path) => {
    navigate(path)
    setShowDropdown(false)
  }

  const handleLogout = async () => {
    if (logout) {
      await logout()
      navigate('/login')
    }
  }

  return (
    <header className="bg-white border-b border-gray-200 px-4 lg:px-6 py-4 relative z-40">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 hover:bg-gray-100 rounded-md transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="relative hidden sm:block">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search..."
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none w-64"
            />
          </div>
        </div>

        <div className="flex items-center space-x-4">
          {/* Language Translator */}
          <GoogleTranslate />
          
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={toggleDropdown}
              className={`flex items-center space-x-3 p-1.5 pr-3 rounded-xl transition-all duration-200 border-2 ${showDropdown
                ? 'bg-blue-50 border-blue-200 shadow-sm'
                : 'hover:bg-gray-50 border-transparent'
                }`}
            >
              <div className="relative">
                {profilePhoto ? (
                  <img
                    src={profilePhoto}
                    alt={user?.name || 'User'}
                    className="w-9 h-9 rounded-full object-cover border-2 border-white shadow-sm"
                    onError={(e) => {
                      e.target.style.display = 'none'
                      e.target.nextSibling.style.display = 'flex'
                    }}
                  />
                ) : null}
                <div className={`w-9 h-9 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center border-2 border-white shadow-sm ${profilePhoto ? 'hidden' : ''}`}>
                  <span className="text-white font-bold text-sm tracking-tighter">
                    {user?.name?.charAt(0).toUpperCase() || 'U'}
                  </span>
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
              </div>

              <div className="hidden sm:block text-left">
                <p className="text-sm font-bold text-gray-900 leading-tight">{user?.name || 'User'}</p>
                <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider">
                  {user?.role?.replace('_', ' ') || 'Member'}
                </p>
              </div>

              <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-300 ${showDropdown ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Card */}
            {showDropdown && (
              <div className="absolute right-0 mt-3 w-64 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200 origin-top-right">
                <div className="p-4 bg-gradient-to-br from-gray-50 to-white border-b border-gray-100">
                  <div className="flex items-center space-x-3 mb-1">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">
                      {user?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-900">{user?.name}</p>
                      <p className="text-xs text-gray-500 truncate max-w-[140px]">{user?.email}</p>
                    </div>
                  </div>
                  <div className="mt-2 inline-flex items-center px-2 py-0.5 bg-green-50 text-[10px] font-bold text-green-600 rounded-full border border-green-100 uppercase">
                    Active Session
                  </div>
                </div>

                <div className="p-2">
                  <button
                    onClick={() => handleNavigate('/profile')}
                    className="w-full flex items-center space-x-3 px-3 py-2.5 text-sm font-semibold text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-all group"
                  >
                    <div className="p-1.5 bg-gray-50 group-hover:bg-blue-100 rounded-lg transition-colors">
                      <User className="w-4 h-4" />
                    </div>
                    <span>Profile Info</span>
                  </button>

                  <button
                    onClick={() => handleNavigate('/account-settings')}
                    className="w-full flex items-center space-x-3 px-3 py-2.5 text-sm font-semibold text-gray-700 hover:bg-green-50 hover:text-green-600 rounded-xl transition-all group"
                  >
                    <div className="p-1.5 bg-gray-50 group-hover:bg-green-100 rounded-lg transition-colors">
                      <Shield className="w-4 h-4" />
                    </div>
                    <span>Security</span>
                  </button>

                  <button
                    onClick={() => handleNavigate('/account-logs')}
                    className="w-full flex items-center space-x-3 px-3 py-2.5 text-sm font-semibold text-gray-700 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all group"
                  >
                    <div className="p-1.5 bg-gray-50 group-hover:bg-red-100 rounded-lg transition-colors">
                      <Clock className="w-4 h-4" />
                    </div>
                    <span>Account Logs</span>
                  </button>
                </div>

                <div className="p-2 border-t border-gray-50 bg-gray-50/30">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center space-x-3 px-3 py-2.5 text-sm font-bold text-red-500 hover:bg-red-50 rounded-xl transition-all"
                  >
                    <div className="p-1.5 bg-red-50 rounded-lg">
                      <LogOut className="w-4 h-4" />
                    </div>
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header