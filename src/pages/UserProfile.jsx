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
  Loader,
  Lock
} from 'lucide-react'
import { API_BASE_URL, BASE_URL } from '../config/api';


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

  // Change Password State
  const [changePasswordStep, setChangePasswordStep] = useState(1) // 1: Send OTP, 2: Verify OTP, 3: New Password
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [sendingOtp, setSendingOtp] = useState(false)
  const [verifyingOtp, setVerifyingOtp] = useState(false)
  const [passwordError, setPasswordError] = useState('')
  const [resendTimer, setResendTimer] = useState(0)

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
    classId: '',
    batchId: '',
    batchName: '',
    levelId: '',
    competitionLevel: '',
    chooseLevel: '',
    chooseTerm: '',
    billingAddress: '',
    district: '',
    city: '',
    state: '',
    pincode: '',
    country: 'India'
  })
  const [classesList, setClassesList] = useState([])
  const [batchesList, setBatchesList] = useState([])
  const [levelsList, setLevelsList] = useState([])

  const isManager = (userProfile?.role || user?.role) === 'manager'

  const canEditRestricted =
    userProfile?.role !== 'student' ||
    !userProfile?.editAllowedTill ||
    new Date(userProfile.editAllowedTill) > new Date()

  // Fetch dynamic Class, Batch, Level options
  useEffect(() => {
    const fetchAcademicOptions = async () => {
      try {
        const [cRes, bRes, lRes] = await Promise.all([
          fetch(`${API_BASE_URL}/classes`).catch(() => null),
          fetch(`${API_BASE_URL}/batches`).catch(() => null),
          fetch(`${API_BASE_URL}/levels`).catch(() => null),
        ])
        if (cRes?.ok) {
          const d = await cRes.json()
          setClassesList((Array.isArray(d) ? d : d.classes || []).filter(x => x.isActive !== false))
        }
        if (bRes?.ok) {
          const d = await bRes.json()
          setBatchesList((Array.isArray(d) ? d : d.batches || []).filter(x => x.isActive !== false))
        }
        if (lRes?.ok) {
          const d = await lRes.json()
          setLevelsList((Array.isArray(d) ? d : d.levels || []).filter(x => x.isActive !== false))
        }
      } catch (err) {
        console.error('Error fetching academic options:', err)
      }
    }
    fetchAcademicOptions()
  }, [])

  // Fetch user profile from API
  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        setLoading(true)
        setError(null)

        // Get token from localStorage with fallback to context
        const token = localStorage.getItem('accessToken') || user?.accessToken

        if (!token) {
          setError('Please login to view profile')
          setLoading(false)
          return
        }

        const response = await fetch(`${API_BASE_URL}/users/profile`, {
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
          const isMgr = (data.role || user?.role) === 'manager'
          let linkedSchoolName = data.schoolName || ''
          if (isMgr && !linkedSchoolName) {
            try {
              const instRes = await fetch(`${API_BASE_URL}/institutions/my-institution`, {
                headers: { 'Authorization': `Bearer ${token}` }
              })
              if (instRes.ok) {
                const instData = await instRes.json()
                linkedSchoolName = instData?.institution?.name || ''
              }
            } catch {
              // ignore if institution lookup fails
            }
          }

          const firstName = data.firstName || (data.name || '').split(' ')[0] || ''
          const lastName = data.lastName || (data.name || '').split(' ').slice(1).join(' ') || ''
          setProfileData(prev => ({
            ...prev,
            firstName,
            lastName,
            email: data.email || prev.email,
            phone: data.phone || '',
            whatsappNumber: data.whatsappNumber || '',
            designation: data.designation || (isMgr ? 'Manager' : ''),
            username: data.username || '',
            gender: data.gender || '',
            dateOfBirth: data.dob ? data.dob.split('T')[0] : '',
            fatherName: data.fatherName || '',
            address: data.address || '',
            schoolName: linkedSchoolName,
            className: data.classId?.name || data.className || '',
            classId: data.classId?._id || data.classId || '',
            batchId: data.batchId?._id || data.batchId || '',
            batchName: data.batchId?.name || '',
            levelId: data.levelId?._id || data.levelId || '',
            competitionLevel: data.levelId?.name || data.competitionLevel || '',
            chooseLevel: data.chooseLevel || '',
            chooseTerm: data.chooseTerm || '',
            billingAddress: data.billingAddress || '',
            district: data.district || '',
            city: data.city || '',
            state: data.state || '',
            pincode: data.pincode || '',
            country: data.country || 'India'
          }))

          // Set photo preview - prioritize photoUrl if it exists
          let photoUrl = data.photoUrl || data.photo
          if (photoUrl && !photoUrl.startsWith('http')) {
            // Construct URL if it's a relative path
            photoUrl = photoUrl.replace(/^src\//, '')
            photoUrl = `${BASE_URL}/src/${photoUrl}`
          }

          if (photoUrl) {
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
    // Restrict phone and whatsappNumber to 10 digits
    if ((field === 'phone' || field === 'whatsappNumber') && value.length > 10) {
      value = value.slice(0, 10)
    }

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

      // Restricted fields: only send if within 24h window or admin-approved
      if (canEditRestricted) {
        formData.append('firstName', profileData.firstName)
        formData.append('lastName', profileData.lastName)
        if (profileData.phone) formData.append('phone', profileData.phone)
        if (profileData.username) formData.append('username', profileData.username)
        if (profileData.gender) formData.append('gender', profileData.gender)
        if (profileData.dateOfBirth) formData.append('dob', profileData.dateOfBirth)
        if (profileData.fatherName) formData.append('fatherName', profileData.fatherName)
      }

      // Unrestricted fields: student can always edit directly
      formData.append('whatsappNumber', profileData.whatsappNumber || '')
      formData.append('designation', profileData.designation || '')
      formData.append('address', profileData.address || '')
      formData.append('billingAddress', profileData.address || profileData.billingAddress || '')
      formData.append('schoolName', profileData.schoolName || '')
      formData.append('classId', profileData.classId || '')
      formData.append('className', profileData.className || '')
      formData.append('batchId', profileData.batchId || '')
      formData.append('levelId', profileData.levelId || '')
      formData.append('competitionLevel', profileData.competitionLevel || '')
      formData.append('district', profileData.district || '')
      formData.append('city', profileData.city || '')
      formData.append('state', profileData.state || '')
      formData.append('pincode', profileData.pincode || '')
      formData.append('country', profileData.country || 'India')

      // Add photo if selected
      if (selectedPhoto) {
        formData.append('photo', selectedPhoto)
      }

      console.log('Updating profile with data:', {
        firstName: profileData.firstName,
        lastName: profileData.lastName,
        phone: profileData.phone,
        username: profileData.username,
        gender: profileData.gender,
        dob: profileData.dateOfBirth,
        fatherName: profileData.fatherName,
        address: profileData.address,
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
      const savedUser = data.user || data
      console.log('Profile updated successfully:', savedUser)

      // Update userProfile with new data
      setUserProfile(savedUser)

      // Update profileData
      if (savedUser) {
        const firstName = savedUser.firstName || (savedUser.name || '').split(' ')[0] || 'User'
        const lastName = savedUser.lastName || (savedUser.name || '').split(' ').slice(1).join(' ') || ''
        setProfileData(prev => ({
          ...prev,
          firstName,
          lastName,
          phone: savedUser.phone ?? prev.phone,
          whatsappNumber: savedUser.whatsappNumber ?? prev.whatsappNumber,
          designation: savedUser.designation ?? prev.designation,
          username: savedUser.username ?? prev.username,
          gender: savedUser.gender ?? prev.gender,
          dateOfBirth: savedUser.dob ? savedUser.dob.split('T')[0] : prev.dateOfBirth,
          fatherName: savedUser.fatherName ?? prev.fatherName,
          address: savedUser.address ?? prev.address,
          schoolName: savedUser.schoolName ?? prev.schoolName,
          className: savedUser.classId?.name || savedUser.className || prev.className,
          classId: savedUser.classId?._id || savedUser.classId || prev.classId,
          batchId: savedUser.batchId?._id || savedUser.batchId || prev.batchId,
          batchName: savedUser.batchId?.name || prev.batchName,
          levelId: savedUser.levelId?._id || savedUser.levelId || prev.levelId,
          competitionLevel: savedUser.levelId?.name || savedUser.competitionLevel || prev.competitionLevel,
          chooseLevel: savedUser.chooseLevel ?? prev.chooseLevel,
          chooseTerm: savedUser.chooseTerm ?? prev.chooseTerm,
          billingAddress: savedUser.billingAddress ?? prev.billingAddress,
          district: savedUser.district ?? prev.district,
          city: savedUser.city ?? prev.city,
          state: savedUser.state ?? prev.state,
          pincode: savedUser.pincode ?? prev.pincode,
          country: savedUser.country ?? prev.country
        }))
        if (savedUser.photo) {
          let photoUrl = savedUser.photo
          if (!photoUrl.startsWith('http')) {
            photoUrl = photoUrl.replace(/^src\//, '')
            photoUrl = `${BASE_URL}/src/${photoUrl}`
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

      const response = await fetch(`${API_BASE_URL}/users/profile-edit-request`, {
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

  // OTP resend timer
  useEffect(() => {
    let interval
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer(prev => prev - 1)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [resendTimer])

  const handleSendOtp = async () => {
    try {
      setSendingOtp(true)
      setPasswordError('')

      const token = localStorage.getItem('accessToken')
      const email = userProfile?.email || user?.email
      if (!email) {
        setPasswordError('User email not found')
        return
      }

      const response = await fetch(`${API_BASE_URL}/users/send-change-password-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ email })
      })

      if (response.ok) {
        setChangePasswordStep(2)
        setResendTimer(60)
      } else {
        const data = await response.json()
        setPasswordError(data.message || 'Failed to send OTP')
      }
    } catch (err) {
      setPasswordError('Network error. Please try again.')
    } finally {
      setSendingOtp(false)
    }
  }

  const handleVerifyOtp = async () => {
    const otpString = otp.join('')
    if (otpString.length !== 6) {
      setPasswordError('Please enter a 6-digit OTP')
      return
    }

    try {
      setVerifyingOtp(true)
      setPasswordError('')

      const token = localStorage.getItem('accessToken')
      const email = userProfile?.email || user?.email

      const response = await fetch(`${API_BASE_URL}/users/verify-change-password-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ email, otp: otpString })
      })

      if (response.ok) {
        setChangePasswordStep(3)
      } else {
        const data = await response.json()
        setPasswordError(data.message || 'Invalid OTP')
      }
    } catch (err) {
      setPasswordError('Network error. Please try again.')
    } finally {
      setVerifyingOtp(false)
    }
  }

  const handleUpdatePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError('Passwords do not match')
      return
    }
    if (passwordData.newPassword.length < 8) {
      setPasswordError('Password must be at least 8 characters')
      return
    }

    try {
      setVerifyingOtp(true) // Using same loading state
      setPasswordError('')

      const token = localStorage.getItem('accessToken')
      const email = userProfile?.email || user?.email

      const response = await fetch(`${API_BASE_URL}/users/change-password`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: email,
          password: passwordData.newPassword
        })
      })

      if (response.ok) {
        setSuccessMessage('Password updated successfully!')
        setShowPasswordModal(false)
        resetPasswordState()
      } else {
        const data = await response.json()
        setPasswordError(data.message || 'Failed to update password')
      }
    } catch (err) {
      setPasswordError('Network error. Please try again.')
    } finally {
      setVerifyingOtp(false)
    }
  }

  const resetPasswordState = () => {
    setChangePasswordStep(1)
    setOtp(['', '', '', '', '', ''])
    setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
    setPasswordError('')
  }

  const handleOtpChange = (index, value) => {
    if (value !== '' && isNaN(value)) return

    const newOtp = [...otp]
    newOtp[index] = value.substring(value.length - 1)
    setOtp(newOtp)

    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`)
      nextInput?.focus()
    }
  }

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`)
      prevInput?.focus()
    }
  }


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
                    onClick={() => setShowPasswordModal(true)}
                    className="flex-1 sm:flex-none px-3 sm:px-4 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors text-sm"
                  >
                    <Shield className="w-4 h-4 inline mr-1 sm:mr-2" />
                    Change Password
                  </button>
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

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
            {/* Profile Information */}
            <div className="xl:col-span-3 space-y-4 sm:space-y-6">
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

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">First Name</label>
                    {isEditing && canEditRestricted ? (
                      <input
                        type="text"
                        value={profileData.firstName}
                        onChange={(e) => handleInputChange('firstName', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      />
                    ) : (
                      <>
                        <p className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg min-h-[42px]">{profileData.firstName || 'Not provided'}</p>
                        {isEditing && <p className="text-xs text-amber-600 mt-1">Locked — use Request Edit</p>}
                      </>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
                    {isEditing && canEditRestricted ? (
                      <input
                        type="text"
                        value={profileData.lastName}
                        onChange={(e) => handleInputChange('lastName', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      />
                    ) : (
                      <>
                        <p className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg min-h-[42px]">{profileData.lastName || 'Not provided'}</p>
                        {isEditing && <p className="text-xs text-amber-600 mt-1">Locked — use Request Edit</p>}
                      </>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Username</label>
                    {isEditing && canEditRestricted ? (
                      <input
                        type="text"
                        value={profileData.username}
                        onChange={(e) => handleInputChange('username', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      />
                    ) : (
                      <>
                        <p className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg min-h-[42px]">{profileData.username || 'Not provided'}</p>
                        {isEditing && <p className="text-xs text-amber-600 mt-1">Locked — use Request Edit</p>}
                      </>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                    <p className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-gray-600 min-h-[42px]">
                      {profileData.email}
                    </p>
                    {isEditing && (
                      <p className="text-xs text-amber-600 mt-1">Locked — use Request Edit</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                    {isEditing && canEditRestricted ? (
                      <input
                        type="tel"
                        value={profileData.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                        placeholder="Enter your phone number"
                        maxLength={10}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      />
                    ) : (
                      <>
                        <p className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg min-h-[42px]">
                          {profileData.phone || 'Not provided'}
                        </p>
                        {isEditing && <p className="text-xs text-amber-600 mt-1">Locked — use Request Edit</p>}
                      </>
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
                        maxLength={10}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      />
                    ) : (
                      <p className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg min-h-[42px]">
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
                      <p className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg min-h-[42px]">
                        {profileData.designation || 'Not provided'}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Gender</label>
                    {isEditing && canEditRestricted ? (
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
                      <>
                        <p className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg capitalize min-h-[42px]">
                          {profileData.gender || 'Not provided'}
                        </p>
                        {isEditing && <p className="text-xs text-amber-600 mt-1">Locked — use Request Edit</p>}
                      </>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Date of Birth</label>
                    {isEditing && canEditRestricted ? (
                      <input
                        type="date"
                        value={profileData.dateOfBirth}
                        onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      />
                    ) : (
                      <>
                        <p className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg min-h-[42px]">
                          {profileData.dateOfBirth ? new Date(profileData.dateOfBirth).toLocaleDateString() : 'Not provided'}
                        </p>
                        {isEditing && <p className="text-xs text-amber-600 mt-1">Locked — use Request Edit</p>}
                      </>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Father's Name</label>
                    {isEditing && canEditRestricted ? (
                      <input
                        type="text"
                        value={profileData.fatherName}
                        onChange={(e) => handleInputChange('fatherName', e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      />
                    ) : (
                      <>
                        <p className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg min-h-[42px]">
                          {profileData.fatherName || 'Not provided'}
                        </p>
                        {isEditing && <p className="text-xs text-amber-600 mt-1">Locked — use Request Edit</p>}
                      </>
                    )}
                  </div>

                  {!isManager && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">School Name</label>
                        {isEditing ? (
                          <input
                            type="text"
                            value={profileData.schoolName}
                            onChange={(e) => handleInputChange('schoolName', e.target.value)}
                            placeholder="Enter school name"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                          />
                        ) : (
                          <p className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg min-h-[42px]">
                            {profileData.schoolName || 'Not provided'}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Class</label>
                        {isEditing ? (
                          <select
                            value={profileData.classId}
                            onChange={(e) => {
                              const selected = classesList.find(c => (c._id || c.id) === e.target.value)
                              setProfileData(prev => ({
                                ...prev,
                                classId: e.target.value,
                                className: selected ? selected.name : ''
                              }))
                            }}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                          >
                            <option value="">Select Class</option>
                            {classesList.map(c => (
                              <option key={c._id || c.id} value={c._id || c.id}>{c.name}</option>
                            ))}
                          </select>
                        ) : (
                          <p className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg min-h-[42px]">
                            {profileData.className || 'Not provided'}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Batch / Branch</label>
                        {isEditing ? (
                          <select
                            value={profileData.batchId}
                            onChange={(e) => {
                              const selected = batchesList.find(b => (b._id || b.id) === e.target.value)
                              setProfileData(prev => ({
                                ...prev,
                                batchId: e.target.value,
                                batchName: selected ? selected.name : ''
                              }))
                            }}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                          >
                            <option value="">Select Batch</option>
                            {batchesList.map(b => (
                              <option key={b._id || b.id} value={b._id || b.id}>{b.name}</option>
                            ))}
                          </select>
                        ) : (
                          <p className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg min-h-[42px]">
                            {profileData.batchName || 'Not provided'}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Level</label>
                        {isEditing ? (
                          <select
                            value={profileData.levelId}
                            onChange={(e) => {
                              const selected = levelsList.find(l => (l._id || l.id) === e.target.value)
                              setProfileData(prev => ({
                                ...prev,
                                levelId: e.target.value,
                                competitionLevel: selected ? selected.name : ''
                              }))
                            }}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                          >
                            <option value="">Select Level</option>
                            {levelsList.map(l => (
                              <option key={l._id || l.id} value={l._id || l.id}>{l.name}</option>
                            ))}
                          </select>
                        ) : (
                          <p className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg min-h-[42px]">
                            {profileData.competitionLevel || 'Not provided'}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">District</label>
                        {isEditing ? (
                          <input
                            type="text"
                            value={profileData.district}
                            onChange={(e) => handleInputChange('district', e.target.value)}
                            placeholder="Enter district"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                          />
                        ) : (
                          <p className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg min-h-[42px]">
                            {profileData.district || 'Not provided'}
                          </p>
                        )}
                      </div>
                    </>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={profileData.city}
                        onChange={(e) => handleInputChange('city', e.target.value)}
                        placeholder="Enter city"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      />
                    ) : (
                      <p className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg min-h-[42px]">
                        {profileData.city || 'Not provided'}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">State</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={profileData.state}
                        onChange={(e) => handleInputChange('state', e.target.value)}
                        placeholder="Enter state"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      />
                    ) : (
                      <p className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg min-h-[42px]">
                        {profileData.state || 'Not provided'}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Pincode</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={profileData.pincode}
                        onChange={(e) => handleInputChange('pincode', e.target.value)}
                        placeholder="Enter pincode"
                        maxLength={10}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      />
                    ) : (
                      <p className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg min-h-[42px]">
                        {profileData.pincode || 'Not provided'}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Country</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={profileData.country}
                        onChange={(e) => handleInputChange('country', e.target.value)}
                        placeholder="Enter country"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      />
                    ) : (
                      <p className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg min-h-[42px]">
                        {profileData.country || 'India'}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
                    <p className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg capitalize min-h-[42px]">
                      {userProfile?.role || user?.role || 'Student'}
                    </p>
                  </div>

                  <div className="sm:col-span-2 lg:col-span-3">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                    {isEditing ? (
                      <textarea
                        value={profileData.address}
                        onChange={(e) => handleInputChange('address', e.target.value)}
                        placeholder="Enter your address"
                        rows="2"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      />
                    ) : (
                      <p className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg min-h-[42px]">
                        {profileData.address || 'Not provided'}
                      </p>
                    )}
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
          {showPasswordModal && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
              <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden transform transition-all animate-in zoom-in-95 duration-300">
                <div className="p-6 border-b border-gray-100 bg-gray-50/50">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">Change Password</h3>
                      <p className="text-sm text-gray-500 mt-1">
                        {changePasswordStep === 1 && 'Authentication Required'}
                        {changePasswordStep === 2 && 'Verify Your Email'}
                        {changePasswordStep === 3 && 'Set New Password'}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setShowPasswordModal(false)
                        resetPasswordState()
                      }}
                      className="text-gray-400 hover:text-gray-600 hover:bg-gray-100 p-2 rounded-full transition-colors"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  </div>
                </div>

                <div className="p-8">
                  {passwordError && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl flex items-center space-x-3 text-red-700 animate-in slide-in-from-top-2 duration-300">
                      <AlertCircle className="w-5 h-5 flex-shrink-0" />
                      <p className="text-sm font-medium">{passwordError}</p>
                    </div>
                  )}

                  {changePasswordStep === 1 && (
                    <div className="space-y-6">
                      <div className="text-center">
                        <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                          <Mail className="w-8 h-8" />
                        </div>
                        <h4 className="text-lg font-semibold text-gray-900">Registered Email</h4>
                        <p className="text-gray-600 mt-2 bg-gray-50 py-3 px-4 rounded-xl border border-gray-100 font-medium tracking-wide">
                          {userProfile?.email || user?.email || 'N/A'}
                        </p>
                        <p className="text-sm text-gray-500 mt-4 leading-relaxed">
                          We'll send a 6-digit verification code to this email to ensure it's you.
                        </p>
                      </div>

                      <button
                        onClick={handleSendOtp}
                        disabled={sendingOtp}
                        className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                      >
                        {sendingOtp ? (
                          <>
                            <Loader className="w-5 h-5 animate-spin" />
                            <span>Sending Code...</span>
                          </>
                        ) : (
                          <span>Send OTP</span>
                        )}
                      </button>
                    </div>
                  )}

                  {changePasswordStep === 2 && (
                    <div className="space-y-6">
                      <div className="text-center">
                        <div className="w-16 h-16 bg-orange-50 text-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                          <Shield className="w-8 h-8" />
                        </div>
                        <h4 className="text-lg font-semibold text-gray-900">Check Your Email</h4>
                        <p className="text-sm text-gray-500 mt-2">
                          Enter the 6-digit code sent to your email
                        </p>
                      </div>

                      <div className="flex justify-between items-center space-x-2 py-4">
                        {otp.map((digit, idx) => (
                          <input
                            key={idx}
                            id={`otp-${idx}`}
                            type="text"
                            maxLength={1}
                            value={digit}
                            onChange={(e) => handleOtpChange(idx, e.target.value)}
                            onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                            className="w-12 h-14 text-center text-2xl font-bold text-blue-600 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-50/50 outline-none transition-all"
                          />
                        ))}
                      </div>

                      <div className="text-center">
                        {resendTimer > 0 ? (
                          <p className="text-sm text-gray-500 font-medium">
                            Resend code in <span className="text-blue-600">{resendTimer}s</span>
                          </p>
                        ) : (
                          <button
                            onClick={handleSendOtp}
                            className="text-sm text-blue-600 font-bold hover:text-blue-700 transition-colors"
                          >
                            Resend OTP Code
                          </button>
                        )}
                      </div>

                      <button
                        onClick={handleVerifyOtp}
                        disabled={verifyingOtp || otp.join('').length < 6}
                        className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                      >
                        {verifyingOtp ? (
                          <>
                            <Loader className="w-5 h-5 animate-spin" />
                            <span>Verifying...</span>
                          </>
                        ) : (
                          <span>Verify & Continue</span>
                        )}
                      </button>

                      <button
                        onClick={() => setChangePasswordStep(1)}
                        className="w-full text-sm text-gray-500 font-medium hover:text-gray-700 transition-colors"
                      >
                        Back to Email
                      </button>
                    </div>
                  )}

                  {changePasswordStep === 3 && (
                    <div className="space-y-5">
                      <div className="text-center mb-6">
                        <div className="w-16 h-16 bg-green-50 text-green-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                          <Lock className="w-8 h-8" />
                        </div>
                        <h4 className="text-lg font-semibold text-gray-900">New Password</h4>
                        <p className="text-sm text-gray-500 mt-1">Secure your account with a strong password</p>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-bold text-gray-700 mb-2">New Password</label>
                          <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                              <Shield className="h-5 w-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                            </div>
                            <input
                              type={showPassword ? "text" : "password"}
                              value={passwordData.newPassword}
                              onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                              className="w-full pl-10 pr-12 py-3.5 border-2 border-gray-100 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-50/20 outline-none transition-all"
                              placeholder="••••••••"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-bold text-gray-700 mb-2">Confirm Password</label>
                          <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                              <Shield className="h-5 w-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                            </div>
                            <input
                              type={showPassword ? "text" : "password"}
                              value={passwordData.confirmPassword}
                              onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                              className="w-full pl-10 pr-12 py-3.5 border-2 border-gray-100 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-50/20 outline-none transition-all"
                              placeholder="••••••••"
                            />
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={handleUpdatePassword}
                        disabled={verifyingOtp || !passwordData.newPassword || passwordData.newPassword !== passwordData.confirmPassword}
                        className="w-full mt-6 py-4 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                      >
                        {verifyingOtp ? (
                          <>
                            <Loader className="w-5 h-5 animate-spin" />
                            <span>Updating Password...</span>
                          </>
                        ) : (
                          <span>Update Password</span>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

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