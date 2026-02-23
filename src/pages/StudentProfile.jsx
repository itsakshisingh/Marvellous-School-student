import {
  AlertCircle,
  Camera,
  CheckCircle,
  Edit,
  Loader,
  Mail,
  Phone,
  Save,
  User,
  X
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'

const API_BASE_URL = 'https://marv.bhoomi.cloud/api'

const StudentProfile = () => {
  const { user } = useAuth()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Form state
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    photo: null
  })

  // Profile edit request state
  const [showRequestForm, setShowRequestForm] = useState(false)
  const [requestData, setRequestData] = useState({
    fieldsRequested: [],
    reason: ''
  })
  const [submittingRequest, setSubmittingRequest] = useState(false)

  // Get token
  const getToken = () => {
    let token = localStorage.getItem('accessToken')
    if (!token && user) {
      token = user.accessToken || user.token
    }
    if (!token) {
      try {
        const userData = localStorage.getItem('user')
        if (userData) {
          const parsed = JSON.parse(userData)
          token = parsed.accessToken || parsed.token
        }
      } catch (e) {
        console.error('Error parsing user data:', e)
      }
    }
    return token
  }

  // Fetch profile data
  useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    const token = getToken()
    if (!token) {
      setError('Authentication required')
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      setError('')

      const response = await fetch(`${API_BASE_URL}/auth/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error(`Failed to fetch profile: ${response.status}`)
      }

      const data = await response.json()
      setProfile(data)
      setFormData({
        name: data.name || '',
        phone: data.phone || '',
        email: data.email || '',
        photo: null
      })
      
      // Dispatch event to notify Header component of photo
      if (data.photo) {
        let photoUrl = data.photo
        if (!photoUrl.startsWith('http')) {
          photoUrl = photoUrl.replace(/^src\//, '')
          photoUrl = `https://marv.bhoomi.cloud/src/${photoUrl}`
        }
        window.dispatchEvent(new CustomEvent('profilePhotoUpdated', { 
          detail: { photoUrl } 
        }))
      }
    } catch (err) {
      console.error('Error fetching profile:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // Handle form input changes
  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  // Handle photo selection
  const handlePhotoChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setFormData(prev => ({
        ...prev,
        photo: file
      }))
    }
  }

  // Save profile changes
  const saveProfile = async () => {
    const token = getToken()
    if (!token) {
      setError('Authentication required')
      return
    }

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      const formDataObj = new FormData()
      formDataObj.append('name', formData.name)
      formDataObj.append('phone', formData.phone)
      if (formData.photo) {
        formDataObj.append('photo', formData.photo)
      }

      const response = await fetch(`${API_BASE_URL}/users/profile`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formDataObj
      })

      if (!response.ok) {
        throw new Error(`Failed to update profile: ${response.status}`)
      }

      const updatedProfile = await response.json()
      setProfile(updatedProfile)
      setIsEditing(false)
      setSuccess('Profile updated successfully!')
      
      // Dispatch event to notify Header component of photo update
      if (updatedProfile.photo) {
        let photoUrl = updatedProfile.photo
        if (!photoUrl.startsWith('http')) {
          photoUrl = photoUrl.replace(/^src\//, '')
          photoUrl = `https://marv.bhoomi.cloud/src/${photoUrl}`
        }
        window.dispatchEvent(new CustomEvent('profilePhotoUpdated', { 
          detail: { photoUrl } 
        }))
      }
      
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      console.error('Error updating profile:', err)
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  // Submit profile edit request
  const submitEditRequest = async () => {
    const token = getToken()
    if (!token || requestData.fieldsRequested.length === 0 || !requestData.reason) {
      setError('Please fill all required fields')
      return
    }

    try {
      setSubmittingRequest(true)
      setError('')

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

      setSuccess('Profile edit request submitted successfully!')
      setShowRequestForm(false)
      setRequestData({ fieldsRequested: [], reason: '' })
      setTimeout(() => setSuccess(''), 3000)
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

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-12 h-12 animate-spin text-blue-500 mx-auto mb-4" />
          <p className="text-gray-600">Loading profile...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Student Profile</h1>
            <p className="text-gray-600">Manage your personal information and settings</p>
          </div>
        </div>
      </div>

      {/* Success/Error Messages */}
      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center space-x-3">
          <CheckCircle className="w-5 h-5 text-green-600" />
          <span className="text-green-700">{success}</span>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center space-x-3">
          <AlertCircle className="w-5 h-5 text-red-600" />
          <span className="text-red-700">{error}</span>
        </div>
      )}

      {/* Profile Card */}
      <div className="bg-white rounded-xl p-6 shadow-md">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Profile Information</h2>
          <div className="flex space-x-2">
            {!isEditing ? (
              <>
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Edit className="w-4 h-4" />
                  <span>Edit Profile</span>
                </button>
                <button
                  onClick={() => setShowRequestForm(true)}
                  className="flex items-center space-x-2 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
                >
                  <Edit className="w-4 h-4" />
                  <span>Request Edit</span>
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={saveProfile}
                  disabled={saving}
                  className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                >
                  {saving ? <Loader className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                </button>
                <button
                  onClick={() => {
                    setIsEditing(false)
                    setFormData({
                      name: profile?.name || '',
                      phone: profile?.phone || '',
                      email: profile?.email || '',
                      photo: null
                    })
                  }}
                  className="flex items-center space-x-2 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
                >
                  <X className="w-4 h-4" />
                  <span>Cancel</span>
                </button>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Profile Photo */}
          <div className="flex flex-col items-center">
            <div className="relative w-32 h-32 rounded-full overflow-hidden bg-gray-200 mb-4">
              {profile?.photo ? (
                <img
                  src={
                    profile.photo.startsWith('http')
                      ? profile.photo
                      : `https://marv.bhoomi.cloud/src/${profile.photo.replace(/^src\//, '')}`
                  }
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-blue-100">
                  <User className="w-16 h-16 text-blue-600" />
                </div>
              )}
              {isEditing && (
                <label className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 cursor-pointer">
                  <Camera className="w-8 h-8 text-white" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>
            {formData.photo && (
              <p className="text-sm text-green-600 text-center">New photo selected</p>
            )}
          </div>

          {/* Profile Fields */}
          <div className="md:col-span-2 space-y-6">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <User className="w-4 h-4 inline mr-2" />
                Full Name
              </label>
              {isEditing ? (
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="Enter your full name"
                />
              ) : (
                <p className="text-lg text-gray-900">{profile?.name || 'Not provided'}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Mail className="w-4 h-4 inline mr-2" />
                Email Address
              </label>
              <p className="text-lg text-gray-900">{profile?.email || 'Not provided'}</p>
              <p className="text-sm text-gray-500 mt-1">Email cannot be changed directly. Use "Request Edit" if needed.</p>
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Phone className="w-4 h-4 inline mr-2" />
                Phone Number
              </label>
              {isEditing ? (
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="Enter your phone number"
                />
              ) : (
                <p className="text-lg text-gray-900">{profile?.phone || 'Not provided'}</p>
              )}
            </div>

            {/* Role */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Role
              </label>
              <p className="text-lg text-gray-900 capitalize">{profile?.role || 'Student'}</p>
            </div>
          </div>
        </div>
      </div>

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
                      const allFields = ['name', 'phone', 'email']
                      if (requestData.fieldsRequested.length === allFields.length) {
                        setRequestData(prev => ({ ...prev, fieldsRequested: [] }))
                      } else {
                        setRequestData(prev => ({ ...prev, fieldsRequested: allFields }))
                      }
                    }}
                    className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                  >
                    {requestData.fieldsRequested.length === 3 ? 'Deselect All' : 'Select All'}
                  </button>
                </div>
                <div className="space-y-2 border border-gray-200 rounded-lg p-3">
                  {[
                    { value: 'name', label: 'Name' },
                    { value: 'phone', label: 'Phone' },
                    { value: 'email', label: 'Email' }
                  ].map(field => (
                    <label key={field.value} className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded cursor-pointer">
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
    </div>
  )
}

export default StudentProfile