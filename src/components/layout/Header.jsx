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

import { Menu, Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

const Header = ({ onMenuClick }) => {
  const { user, updateUserPhoto } = useAuth()
  const navigate = useNavigate()
  const [profilePhoto, setProfilePhoto] = useState(user?.photo || null)

  // Fetch profile photo on mount only
  useEffect(() => {
    const fetchProfilePhoto = async () => {
      const token = localStorage.getItem('accessToken')
      if (!token) return

      try {
        const response = await fetch('https://marv.bhoomi.cloud/api/auth/profile', {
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
              photoUrl = `https://marv.bhoomi.cloud/src/${photoUrl}`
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

  const handleProfileClick = () => {
    navigate('/profile')
  }

  return (
    <header className="bg-white border-b border-gray-200 px-4 lg:px-6 py-4">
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

          <button
            onClick={handleProfileClick}
            className="flex items-center space-x-3 hover:bg-gray-50 p-2 rounded-lg transition-colors cursor-pointer"
          >
            <div className="hidden sm:block text-right">
              <p className="text-sm font-medium text-gray-900">{user?.name || 'User'}</p>
              <p className="text-xs text-gray-500 capitalize">{user?.role?.replace('_', ' ') || 'Role'}</p>
            </div>
            {profilePhoto ? (
              <img 
                src={profilePhoto} 
                alt={user?.name || 'User'}
                className="w-8 h-8 rounded-full object-cover border-2 border-gray-200"
                onError={(e) => {
                  e.target.style.display = 'none'
                  e.target.nextSibling.style.display = 'flex'
                }}
              />
            ) : null}
            <div className={`w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center ${profilePhoto ? 'hidden' : ''}`}>
              <span className="text-white font-medium text-sm">
                {user?.name?.charAt(0) || 'U'}
              </span>
            </div>
          </button>
        </div>
      </div>
    </header>
  )
}

export default Header