import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Edit,
  Save,
  X,
  Camera,
  Shield,
  Bell,
  Globe,
  Eye,
  EyeOff,
  Trophy,
  Target,
  Book,
  Award,
  Clock,
  Star,
  AlertCircle,
  Loader
} from 'lucide-react'

const API_BASE_URL = 'https://marv.bhoomi.cloud/api'

const UserProfile = () => {
  const { user } = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [userProfile, setUserProfile] = useState(null)
  const [saving, setSaving] = useState(false)
  const [successMessage, setSuccessMessage] = useState(null)
  const [selectedPhoto, setSelectedPhoto] = useState(null)
  const [photoPreview, setPhotoPreview] = useState(null)

  // Profile edit request state
  const [showRequestForm, setShowRequestForm] = useState(false)
  const [requestData, setRequestData] = useState({
    fieldsRequested: [],
    reason: ''
  })
  const [submittingRequest, setSubmittingRequest] = useState(false)

  const [profileData, setProfileData] = useState({
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    phone: '',
    whatsappNumber: '',
    designation: '',
    dateOfBirth: '',
    gender: '',
    address: '',
    username: '',
    fatherName: '',
    schoolName: '',
    className: '',
    competitionLevel: '',
    chooseLevel: '',
    chooseTerm: '',
    billingAddress: ''
  })

  // Fetch user profile from API
  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        setLoading(true)
        setError(null)

        // Get token directly from localStorage
        const token = localStorage.getItem('accessToken')

        console.log('Token from localStorage:', token ? 'Found' : 'Not found')

        if (!token) {
          setError('Please login to view profile')
          setLoading(false)
          return
        }

        const response = await fetch(`${API_BASE_URL}/auth/profile`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        })

        console.log('Profile API Response Status:', response.status)

        if (response.status === 401) {
          // Token expired - clear storage and redirect to login
          localStorage.clear()
          setError('Your session has expired. Please login again.')
          setLoading(false)
          setTimeout(() => {
            window.location.href = '/login'
          }, 2000)
          return
        }

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}))
          console.error('Profile API Error:', errorData)
          throw new Error(errorData.message || `Failed to fetch profile: ${response.status}`)
        }

        const data = await response.json()
        console.log('User Profile Data:', data)
        setUserProfile(data)

        // Update profileData with API data
        if (data) {
          const nameParts = (data.name || '').split(' ')
          setProfileData(prev => ({
            ...prev,
            firstName: nameParts[0] || 'User',
            lastName: nameParts.slice(1).join(' ') || '',
            email: data.email || prev.email,
            phone: data.phone || '',
            whatsappNumber: data.whatsappNumber || '',
            designation: data.designation || '',
            username: data.username || '',
            gender: data.gender || '',
            dateOfBirth: data.dob ? data.dob.split('T')[0] : '',
            fatherName: data.fatherName || '',
            schoolName: data.schoolName || '',
            className: data.className || '',
            competitionLevel: data.competitionLevel || '',
            chooseLevel: data.chooseLevel || '',
            chooseTerm: data.chooseTerm || '',
            billingAddress: data.billingAddress || ''
          }))
          // Set photo preview if exists - construct full URL
          if (data.photo) {
            // Photo path from API like: src/uploads/others/filename.png
            // Server serves files from: https://marv.bhoomi.cloud/uploads/others/filename.png
            let photoUrl = data.photo
            if (!photoUrl.startsWith('http')) {
              // Remove 'src/' prefix if exists
              photoUrl = photoUrl.replace(/^src\//, '')
              photoUrl = `https://marv.bhoomi.cloud/src/${photoUrl}`
            }
            console.log('Profile photo URL:', photoUrl)
            setPhotoPreview(photoUrl)
            
            // Dispatch event to notify Header component of photo
            window.dispatchEvent(new CustomEvent('profilePhotoUpdated', { 
              detail: { photoUrl } 
            }))
          }
        }
      } catch (err) {
        console.error('Error fetching profile:', err)
        setError(err.message || 'Failed to load profile')
      } finally {
        setLoading(false)
      }
    }

    fetchUserProfile()
  }, []) // Run once on mount

  const [preferences, setPreferences] = useState({
    emailNotifications: true,
    pushNotifications: false,
    weeklyReport: true,
    marketingEmails: false,
    language: 'English',
    timezone: 'EST (UTC-5)',
    theme: 'Light'
  })

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  // Dynamic stats state
  const [stats, setStats] = useState([
    { title: 'Quizzes Completed', value: '0', icon: Trophy, color: 'bg-blue-500' },
    { title: 'Average Score', value: '0%', icon: Target, color: 'bg-green-500' },
    { title: 'Total Results', value: '0', icon: Award, color: 'bg-purple-500' },
    { title: 'Wallet Balance', value: '₹0', icon: Clock, color: 'bg-orange-500' }
  ])

  const [recentActivity, setRecentActivity] = useState([])
  const [subjects, setSubjects] = useState([])

  // Fetch user stats and activity
  useEffect(() => {
    const fetchUserStats = async () => {
      try {
        const token = localStorage.getItem('accessToken')
        if (!token) return

        // Fetch exam history
        const historyRes = await fetch(`${API_BASE_URL}/exam/history`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })

        let examAttempts = []
        if (historyRes.ok) {
          examAttempts = await historyRes.json()
        }

        // Fetch results
        const resultsRes = await fetch(`${API_BASE_URL}/results/past`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })

        let results = []
        if (resultsRes.ok) {
          const allResults = await resultsRes.json()
          // Filter only user's results
          results = allResults.filter(r => r.user === userProfile?._id)
        }

        // Fetch wallet balance
        const walletRes = await fetch(`${API_BASE_URL}/wallet/balance`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })

        let walletBalance = 0
        if (walletRes.ok) {
          const walletData = await walletRes.json()
          walletBalance = walletData.balance || 0
        }

        // Calculate average score
        const avgScore = results.length > 0
          ? (results.reduce((acc, r) => acc + (r.score || 0), 0) / results.length).toFixed(1)
          : 0

        // Update stats
        setStats([
          {
            title: 'Exams Attempted',
            value: examAttempts.filter(a => a.status === 'submitted').length.toString(),
            icon: Trophy,
            color: 'bg-blue-500'
          },
          {
            title: 'Average Score',
            value: `${avgScore}`,
            icon: Target,
            color: 'bg-green-500'
          },
          {
            title: 'Published Results',
            value: results.length.toString(),
            icon: Award,
            color: 'bg-purple-500'
          },
          {
            title: 'Wallet Balance',
            value: `₹${walletBalance}`,
            icon: Clock,
            color: 'bg-orange-500'
          }
        ])

        // Update recent activity
        const activities = examAttempts.slice(0, 4).map(attempt => ({
          action: attempt.status === 'submitted' ? 'Completed' : 'Started',
          item: attempt.exam?.title || 'Exam',
          score: attempt.status === 'submitted' ? 'Submitted' : 'In Progress',
          date: new Date(attempt.createdAt).toLocaleDateString()
        }))
        setRecentActivity(activities)

      } catch (err) {
        console.error('Error fetching user stats:', err)
      }
    }

    if (userProfile) {
      fetchUserStats()
    }
  }, [userProfile])

  const handleInputChange = (field, value) => {
    setProfileData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handlePreferenceChange = (field, value) => {
    setPreferences(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      // Check file size (max 2MB)
      const maxSize = 2 * 1024 * 1024 // 2MB in bytes
      if (file.size > maxSize) {
        alert('❌ Photo size must be less than 2MB. Please choose a smaller image.')
        e.target.value = '' // Clear the input
        return
      }

      // Check file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
      if (!allowedTypes.includes(file.type)) {
        alert('❌ Only image files (JPEG, PNG, GIF, WebP) are allowed.')
        e.target.value = '' // Clear the input
        return
      }

      setSelectedPhoto(file)
      // Create preview
      const reader = new FileReader()
      reader.onloadend = () => {
        setPhotoPreview(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSave = async () => {
    try {
      setSaving(true)
      setError(null)
      setSuccessMessage(null)

      // Get token directly from localStorage
      const token = localStorage.getItem('accessToken')

      if (!token) {
        setError('Please login to update profile')
        setSaving(false)
        return
      }

      // Create FormData for file upload
      const formData = new FormData()

      // Combine first and last name
      const fullName = `${profileData.firstName} ${profileData.lastName}`.trim()
      formData.append('name', fullName)

      // Add all student fields
      if (profileData.phone) formData.append('phone', profileData.phone)
      if (profileData.whatsappNumber) formData.append('whatsappNumber', profileData.whatsappNumber)
      if (profileData.designation) formData.append('designation', profileData.designation)
      if (profileData.username) formData.append('username', profileData.username)
      if (profileData.gender) formData.append('gender', profileData.gender)
      if (profileData.dateOfBirth) formData.append('dob', profileData.dateOfBirth)
      if (profileData.fatherName) formData.append('fatherName', profileData.fatherName)
      if (profileData.schoolName) formData.append('schoolName', profileData.schoolName)
      if (profileData.className) formData.append('className', profileData.className)
      if (profileData.competitionLevel) formData.append('competitionLevel', profileData.competitionLevel)
      if (profileData.chooseLevel) formData.append('chooseLevel', profileData.chooseLevel)
      if (profileData.chooseTerm) formData.append('chooseTerm', profileData.chooseTerm)
      if (profileData.billingAddress) formData.append('billingAddress', profileData.billingAddress)

      // Add photo if selected
      if (selectedPhoto) {
        formData.append('photo', selectedPhoto)
      }

      console.log('Updating profile with data:', {
        name: fullName,
        phone: profileData.phone,
        username: profileData.username,
        gender: profileData.gender,
        dob: profileData.dateOfBirth,
        fatherName: profileData.fatherName,
        schoolName: profileData.schoolName,
        className: profileData.className,
        competitionLevel: profileData.competitionLevel,
        chooseLevel: profileData.chooseLevel,
        chooseTerm: profileData.chooseTerm,
        billingAddress: profileData.billingAddress,
        hasPhoto: !!selectedPhoto
      })

      const response = await fetch(`${API_BASE_URL}/users/profile`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
          // Don't set Content-Type for FormData, browser will set it with boundary
        },
        body: formData
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))

        // Check if it's a profile edit time expired error
        if (errorData.message && (
          errorData.message.includes('edit time expired') ||
          errorData.message.includes('edit window') ||
          errorData.message.includes('request sent to admin')
        )) {
          // Show the request form instead of generic error
          setIsEditing(false)
          setShowRequestForm(true)
          setError('EDIT_TIME_EXPIRED:' + (errorData.message || 'Profile edit time has expired. Please submit an edit request to the admin.'))
          return
        }

        throw new Error(errorData.message || `Failed to update profile: ${response.status}`)
      }

      const data = await response.json()
      console.log('Profile updated successfully:', data)

      // Update userProfile with new data
      setUserProfile(data)

      // Update profileData
      if (data) {
        const nameParts = (data.name || '').split(' ')
        setProfileData(prev => ({
          ...prev,
          firstName: nameParts[0] || 'User',
          lastName: nameParts.slice(1).join(' ') || '',
          phone: data.phone || prev.phone,
          username: data.username || prev.username,
          gender: data.gender || prev.gender,
          dateOfBirth: data.dob ? data.dob.split('T')[0] : prev.dateOfBirth,
          fatherName: data.fatherName || prev.fatherName,
          schoolName: data.schoolName || prev.schoolName,
          className: data.className || prev.className,
          competitionLevel: data.competitionLevel || prev.competitionLevel,
          chooseLevel: data.chooseLevel || prev.chooseLevel,
          chooseTerm: data.chooseTerm || prev.chooseTerm,
          billingAddress: data.billingAddress || prev.billingAddress
        }))
        if (data.photo) {
          let photoUrl = data.photo
          if (!photoUrl.startsWith('http')) {
            photoUrl = photoUrl.replace(/^src\//, '')
            photoUrl = `https://marv.bhoomi.cloud/src/${photoUrl}`
          }
          setPhotoPreview(photoUrl)
          
          // Dispatch event to notify Header component of photo update
          window.dispatchEvent(new CustomEvent('profilePhotoUpdated', { 
            detail: { photoUrl } 
          }))
        }
      }

      setIsEditing(false)
      setSuccessMessage('Profile updated successfully!')

      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(null), 3000)
    } catch (err) {
      console.error('Error updating profile:', err)
      setError(err.message || 'Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  // Submit profile edit request
  const submitEditRequest = async () => {
    const token = localStorage.getItem('accessToken')
    if (!token || requestData.fieldsRequested.length === 0 || !requestData.reason) {
      setError('Please fill all required fields')
      return
    }

    try {
      setSubmittingRequest(true)
      setError(null)

      const response = await fetch('https://marv.bhoomi.cloud/api/users/profile-edit-request', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestData)
      })

      if (!response.ok) {
        throw new Error(`Failed to submit request: ${response.status}`)
      }

      setSuccessMessage('Profile edit request submitted successfully!')
      setShowRequestForm(false)
      setRequestData({ fieldsRequested: [], reason: '' })
      setTimeout(() => setSuccessMessage(null), 3000)
    } catch (err) {
      console.error('Error submitting edit request:', err)
      setError(err.message)
    } finally {
      setSubmittingRequest(false)
    }
  }

  // Toggle field in edit request
  const toggleRequestField = (field) => {
    setRequestData(prev => ({
      ...prev,
      fieldsRequested: prev.fieldsRequested.includes(field)
        ? prev.fieldsRequested.filter(f => f !== field)
        : [...prev.fieldsRequested, field]
    }))
  }

  const PasswordModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-md w-full">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Change Password</h3>
            <button onClick={() => setShowPasswordModal(false)} className="text-gray-400 hover:text-gray-600">
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Current Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={passwordData.currentPassword}
                onChange={(e) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">New Password</label>
            <input
              type="password"
              value={passwordData.newPassword}
              onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Confirm New Password</label>
            <input
              type="password"
              value={passwordData.confirmPassword}
              onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              onClick={() => setShowPasswordModal(false)}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              Update Password
            </button>
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-8 sm:py-12">
          <Loader className="w-8 h-8 text-blue-600 animate-spin" />
          <span className="ml-3 text-gray-600">Loading your profile...</span>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className={`border rounded-xl p-6 ${error.startsWith('EDIT_TIME_EXPIRED:') ? 'bg-yellow-50 border-yellow-200' : 'bg-red-50 border-red-200'}`}>
          <div className="flex items-start space-x-3">
            <AlertCircle className={`w-6 h-6 flex-shrink-0 mt-0.5 ${error.startsWith('EDIT_TIME_EXPIRED:') ? 'text-yellow-600' : 'text-red-600'}`} />
            <div className="flex-1">
              <h3 className={`font-semibold text-lg ${error.startsWith('EDIT_TIME_EXPIRED:') ? 'text-yellow-900' : 'text-red-900'}`}>
                {error.startsWith('EDIT_TIME_EXPIRED:') ? 'Profile Edit Window Expired' : 'Error Loading Profile'}
              </h3>
              <p className={`text-sm mt-2 ${error.startsWith('EDIT_TIME_EXPIRED:') ? 'text-yellow-800' : 'text-red-800'}`}>
                {error.startsWith('EDIT_TIME_EXPIRED:')
                  ? error.replace('EDIT_TIME_EXPIRED:', '')
                  : error}
              </p>

              {error.startsWith('EDIT_TIME_EXPIRED:') ? (
                <div className="mt-4 p-4 bg-yellow-100 rounded-lg">
                  <p className="text-sm text-yellow-900 font-medium mb-2">What to do next?</p>
                  <ul className="text-xs text-yellow-800 space-y-1 list-disc list-inside">
                    <li>Your profile edit time window has now expired</li>
                    <li>Click the "Request Edit" button below to submit a request to the admin</li>
                    <li>The admin will review and approve your request</li>
                    <li>Once approved, you'll be able to edit your profile again</li>
                  </ul>
                </div>
              ) : (
                <>
                  {(error.includes('401') || error.includes('expired') || error.includes('Session')) && (
                    <div className="mt-4 p-4 bg-red-100 rounded-lg">
                      <p className="text-sm text-red-900 font-medium mb-2">Session Expired</p>
                      <ul className="text-xs text-red-800 space-y-1 list-disc list-inside">
                        <li>Your login session has expired</li>
                        <li>Please log in again to continue</li>
                        <li>Make sure the backend server is running on port 5000</li>
                      </ul>
                    </div>
                  )}
                </>
              )}

              <div className="mt-4 flex space-x-3">
                {error.startsWith('EDIT_TIME_EXPIRED:') ? (
                  <>
                    <button
                      onClick={() => {
                        setError(null)
                        setShowRequestForm(true)
                      }}
                      className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors text-sm"
                    >
                      Request Edit Access
                    </button>
                    <button
                      onClick={() => setError(null)}
                      className="px-4 py-2 border border-yellow-300 text-yellow-700 rounded-lg hover:bg-yellow-100 transition-colors text-sm"
                    >
                      Dismiss
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => {
                        localStorage.clear()
                        window.location.href = '/login'
                      }}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
                    >
                      Go to Login
                    </button>
                    <button
                      onClick={() => window.location.reload()}
                      className="px-4 py-2 border border-red-300 text-red-700 rounded-lg hover:bg-red-100 transition-colors text-sm"
                    >
                      Retry
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {!loading && !error && (
        <>
          {/* Success Message */}
          {successMessage && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center space-x-3">
              <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0">
                <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-sm font-medium text-green-900">{successMessage}</p>
            </div>
          )}

          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900">User Profile</h1>
              <p className="text-sm sm:text-base text-gray-600 mt-1">Manage your profile information and preferences</p>
            </div>
            <div className="flex flex-wrap gap-2 sm:gap-3">
              {isEditing ? (
                <>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="flex-1 sm:flex-none px-3 sm:px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm"
                  >
                    <X className="w-4 h-4 inline mr-1 sm:mr-2" />
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex-1 sm:flex-none px-3 sm:px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-blue-400 disabled:cursor-not-allowed flex items-center justify-center text-sm"
                  >
                    {saving ? (
                      <>
                        <Loader className="w-4 h-4 animate-spin mr-1 sm:mr-2" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-1 sm:mr-2" />
                        Save Changes
                      </>
                    )}
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => setIsEditing(true)}
                    className="flex-1 sm:flex-none px-3 sm:px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                  >
                    <Edit className="w-4 h-4 inline mr-1 sm:mr-2" />
                    Edit Profile
                  </button>
                  {/* Request Edit button - Only show for students, hide for teachers */}
                  {user?.role !== 'teacher' && user?.role !== 'manager' && (
                    <button
                      onClick={() => setShowRequestForm(true)}
                      className="flex-1 sm:flex-none px-3 sm:px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm"
                    >
                      <Edit className="w-4 h-4 inline mr-1 sm:mr-2" />
                      Request Edit
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          {/* API Profile Data Card - COMMENTED OUT */}
          {/*
          {userProfile && (
            <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl p-6 text-white">
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4">
                  <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                    <User className="w-10 h-10 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold">{userProfile.name || 'User'}</h2>
                    <p className="text-blue-100 mt-1">{userProfile.email || 'user@example.com'}</p>
                    <div className="mt-3 flex items-center space-x-4">
                      <div className="flex items-center space-x-2">
                        <Shield className="w-4 h-4" />
                        <span className="text-sm capitalize">{userProfile.role?.replace('_', ' ') || 'Student'}</span>
                      </div>
                      {userProfile.createdAt && (
                        <div className="flex items-center space-x-2">
                          <Calendar className="w-4 h-4" />
                          <span className="text-sm">Joined {new Date(userProfile.createdAt).toLocaleDateString()}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2 bg-white bg-opacity-20 px-4 py-2 rounded-lg">
                  <Star className="w-5 h-5 text-yellow-300" />
                  <span className="font-semibold">Active</span>
                </div>
              </div>
            </div>
          )}
          */}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
            {/* Profile Information */}
            <div className="lg:col-span-2 space-y-4 sm:space-y-6">
              {/* Basic Information */}
              <div className="bg-white rounded-xl p-4 sm:p-6 card-shadow">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6 gap-2">
                  <h2 className="text-base sm:text-lg font-semibold text-gray-900">Basic Information</h2>
                </div>

                <div className="flex flex-col sm:flex-row items-center sm:space-x-6 mb-4 sm:mb-6 space-y-4 sm:space-y-0">
                  <div className="relative">
                    <div className="w-24 h-24 bg-gray-300 rounded-full flex items-center justify-center overflow-hidden">
                      {photoPreview ? (
                        <img
                          src={photoPreview}
                          alt="Profile"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="w-12 h-12 text-gray-600" />
                      )}
                    </div>
                    {isEditing && (
                      <>
                        <input
                          type="file"
                          id="photo-upload"
                          accept="image/*"
                          onChange={handlePhotoChange}
                          className="hidden"
                        />
                        <label
                          htmlFor="photo-upload"
                          className="absolute bottom-0 right-0 bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 transition-colors cursor-pointer"
                          title="Upload Photo (Max 2MB)"
                        >
                          <Camera className="w-4 h-4" />
                        </label>
                      </>
                    )}
                  </div>
                  {isEditing && (
                    <div className="text-center sm:text-left">
                      <p className="text-sm text-gray-600 mb-1">Upload your profile photo</p>
                      <p className="text-xs text-gray-500">Max size: 2MB</p>
                      <p className="text-xs text-gray-500">Formats: JPEG, PNG, WebP</p>
                    </div>
                  )}
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900">
                      {profileData.firstName} {profileData.lastName}
                    </h3>
                    <p className="text-gray-600">{profileData.email}</p>
                    <div className="flex items-center space-x-4 mt-2">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                        <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                        {userProfile?.isActive ? 'Active' : 'Inactive'}
                      </span>
                      <span className="text-sm text-gray-500">
                        Member since {userProfile?.createdAt ? new Date(userProfile.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">First Name</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={profileData.firstName}
                        onChange={(e) => handleInputChange('firstName', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      />
                    ) : (
                      <p className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg">{profileData.firstName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={profileData.lastName}
                        onChange={(e) => handleInputChange('lastName', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      />
                    ) : (
                      <p className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg">{profileData.lastName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Username</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={profileData.username}
                        onChange={(e) => handleInputChange('username', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      />
                    ) : (
                      <p className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg">{profileData.username || 'Not provided'}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                    <p className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-600">
                      {profileData.email}
                    </p>
                    {isEditing && (
                      <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                    {isEditing ? (
                      <input
                        type="tel"
                        value={profileData.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                        placeholder="Enter your phone number"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      />
                    ) : (
                      <p className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg">
                        {profileData.phone || 'Not provided'}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">WhatsApp Number</label>
                    {isEditing ? (
                      <input
                        type="tel"
                        value={profileData.whatsappNumber}
                        onChange={(e) => handleInputChange('whatsappNumber', e.target.value)}
                        placeholder="Enter your WhatsApp number"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      />
                    ) : (
                      <p className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg">
                        {profileData.whatsappNumber || 'Not provided'}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Designation</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={profileData.designation}
                        onChange={(e) => handleInputChange('designation', e.target.value)}
                        placeholder="Enter your designation (e.g., Teacher, Student, Manager)"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      />
                    ) : (
                      <p className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg">
                        {profileData.designation || 'Not provided'}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Gender</label>
                    {isEditing ? (
                      <select
                        value={profileData.gender}
                        onChange={(e) => handleInputChange('gender', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      >
                        <option value="">Select Gender</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </select>
                    ) : (
                      <p className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg capitalize">
                        {profileData.gender || 'Not provided'}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Date of Birth</label>
                    {isEditing ? (
                      <input
                        type="date"
                        value={profileData.dateOfBirth}
                        onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      />
                    ) : (
                      <p className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg">
                        {profileData.dateOfBirth ? new Date(profileData.dateOfBirth).toLocaleDateString() : 'Not provided'}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Father's Name</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={profileData.fatherName}
                        onChange={(e) => handleInputChange('fatherName', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      />
                    ) : (
                      <p className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg">
                        {profileData.fatherName || 'Not provided'}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
                    <p className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg capitalize">
                      {userProfile?.role || 'Student'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Account Security - COMMENTED OUT */}
              {/*
              <div className="bg-white rounded-xl p-6 card-shadow">
                <h2 className="text-lg font-semibold text-gray-900 mb-6">Account Security</h2>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Shield className="w-5 h-5 text-green-600" />
                      <div>
                        <h3 className="font-medium text-gray-900">Password</h3>
                        <p className="text-sm text-gray-600">Last changed 3 months ago</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setShowPasswordModal(true)}
                      className="px-4 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
                    >
                      Change Password
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Mail className="w-5 h-5 text-green-600" />
                      <div>
                        <h3 className="font-medium text-gray-900">Email Verification</h3>
                        <p className="text-sm text-gray-600">Your email is verified</p>
                      </div>
                    </div>
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                      Verified
                    </span>
                  </div>
                </div>
              </div>
              */}

              {/* Preferences - COMMENTED OUT */}
              {/*
              <div className="bg-white rounded-xl p-6 card-shadow">
                <h2 className="text-lg font-semibold text-gray-900 mb-6">Preferences</h2>
                <div className="space-y-6">
                  <div>
                    <h3 className="font-medium text-gray-900 mb-4 flex items-center">
                      <Bell className="w-4 h-4 mr-2" />
                      Notifications
                    </h3>
                    <div className="space-y-3">
                      {[
                        { key: 'emailNotifications', label: 'Email Notifications' },
                        { key: 'pushNotifications', label: 'Push Notifications' },
                        { key: 'weeklyReport', label: 'Weekly Progress Report' },
                        { key: 'marketingEmails', label: 'Marketing Emails' }
                      ].map((pref) => (
                        <div key={pref.key} className="flex items-center justify-between">
                          <span className="text-gray-700">{pref.label}</span>
                          <button
                            onClick={() => handlePreferenceChange(pref.key, !preferences[pref.key])}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${preferences[pref.key] ? 'bg-blue-600' : 'bg-gray-200'
                              }`}
                          >
                            <span
                              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${preferences[pref.key] ? 'translate-x-6' : 'translate-x-1'
                                }`}
                            />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-medium text-gray-900 mb-4 flex items-center">
                      <Globe className="w-4 h-4 mr-2" />
                      Language & Region
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Language</label>
                        <select
                          value={preferences.language}
                          onChange={(e) => handlePreferenceChange('language', e.target.value)}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                        >
                          <option value="English">English</option>
                          <option value="Spanish">Spanish</option>
                          <option value="French">French</option>
                          <option value="German">German</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Timezone</label>
                        <select
                          value={preferences.timezone}
                          onChange={(e) => handlePreferenceChange('timezone', e.target.value)}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                        >
                          <option value="EST (UTC-5)">EST (UTC-5)</option>
                          <option value="PST (UTC-8)">PST (UTC-8)</option>
                          <option value="GMT (UTC+0)">GMT (UTC+0)</option>
                          <option value="CET (UTC+1)">CET (UTC+1)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              */}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Recent Activity - COMMENTED OUT */}
              {/*
          <div className="bg-white rounded-xl p-6 card-shadow">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
            {recentActivity.length === 0 ? (
              <div className="text-center py-8">
                <Clock className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-500">No recent activity</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentActivity.map((activity, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-900">
                        <span className="font-medium">{activity.action}</span> {activity.item}
                      </p>
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-xs text-gray-500">{activity.date}</span>
                        <span className={`text-xs font-medium ${
                          activity.score.includes('%') ? 'text-blue-600' : 'text-green-600'
                        }`}>
                          {activity.score}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          */}

              {/* Subject Progress - Hidden for now since we don't have this data */}
              {subjects.length > 0 && (
                <div className="bg-white rounded-xl p-6 card-shadow">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Subject Progress</h3>
                  <div className="space-y-4">
                    {subjects.map((subject, index) => (
                      <div key={index}>
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <h4 className="font-medium text-gray-900">{subject.name}</h4>
                            <p className="text-sm text-gray-600">{subject.level}</p>
                          </div>
                          <span className="text-sm font-medium text-gray-900">{subject.progress}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${subject.color}`}
                            style={{ width: `${subject.progress}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Quick Actions - COMMENTED OUT */}
              {/*
          <div className="bg-white rounded-xl p-6 card-shadow">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <button className="w-full flex items-center space-x-3 p-3 text-left border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors">
                <Book className="w-5 h-5 text-blue-600" />
                <span className="font-medium text-gray-900">Browse Quizzes</span>
              </button>
              <button className="w-full flex items-center space-x-3 p-3 text-left border border-gray-200 rounded-lg hover:border-green-300 hover:bg-green-50 transition-colors">
                <Trophy className="w-5 h-5 text-green-600" />
                <span className="font-medium text-gray-900">View Results</span>
              </button>
              <button className="w-full flex items-center space-x-3 p-3 text-left border border-gray-200 rounded-lg hover:border-purple-300 hover:bg-purple-50 transition-colors">
                <Star className="w-5 h-5 text-purple-600" />
                <span className="font-medium text-gray-900">Reward Wallet</span>
              </button>
            </div>
          </div>
          */}
            </div>
          </div>

          {/* Password Modal */}
          {showPasswordModal && <PasswordModal />}

          {/* Profile Edit Request Modal */}
          {showRequestForm && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-xl max-w-lg w-full p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xl font-semibold text-gray-900">Request Profile Edit</h3>
                  <button
                    onClick={() => setShowRequestForm(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <label className="block text-sm font-medium text-gray-700">
                        Fields to Edit (select one or more):
                      </label>
                      <button
                        onClick={() => {
                          const allFields = ['name', 'phone', 'email', 'username', 'gender', 'dateOfBirth', 'fatherName', 'schoolName', 'className', 'competitionLevel', 'chooseLevel', 'chooseTerm', 'billingAddress']
                          if (requestData.fieldsRequested.length === allFields.length) {
                            setRequestData(prev => ({ ...prev, fieldsRequested: [] }))
                          } else {
                            setRequestData(prev => ({ ...prev, fieldsRequested: allFields }))
                          }
                        }}
                        className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                      >
                        {requestData.fieldsRequested.length === 13 ? 'Deselect All' : 'Select All'}
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto border border-gray-200 rounded-lg p-2 sm:p-3">
                      {[
                        { value: 'name', label: 'Name' },
                        { value: 'phone', label: 'Phone' },
                        { value: 'email', label: 'Email' },
                        { value: 'username', label: 'Username' },
                        { value: 'gender', label: 'Gender' },
                        { value: 'dateOfBirth', label: 'Date of Birth' },
                        { value: 'fatherName', label: "Father's Name" }
                      ].map(field => (
                        <label key={field.value} className="flex items-center space-x-2 p-2 hover:bg-gray-50 rounded cursor-pointer">
                          <input
                            type="checkbox"
                            checked={requestData.fieldsRequested.includes(field.value)}
                            onChange={() => toggleRequestField(field.value)}
                            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                          />
                          <span className="text-sm text-gray-700">{field.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Reason for Edit Request:
                    </label>
                    <textarea
                      value={requestData.reason}
                      onChange={(e) => setRequestData(prev => ({ ...prev, reason: e.target.value }))}
                      rows="3"
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      placeholder="Please explain why you need to edit these fields..."
                    />
                  </div>
                </div>

                <div className="flex space-x-3 mt-6">
                  <button
                    onClick={() => setShowRequestForm(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={submitEditRequest}
                    disabled={submittingRequest || requestData.fieldsRequested.length === 0 || !requestData.reason}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
                  >
                    {submittingRequest ? <Loader className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    <span>{submittingRequest ? 'Submitting...' : 'Submit Request'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default UserProfile