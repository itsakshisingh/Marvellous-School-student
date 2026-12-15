import { AlertCircle, ArrowLeft, ArrowRight, BookOpen, Calendar, Camera, CheckCircle, Eye, EyeOff, Lock, Mail, MapPin, Phone, School, Shield, Trophy, User, UserPlus, Users } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { API_BASE_URL } from '../config/api'

const Register = () => {
  const [currentStep, setCurrentStep] = useState(1)
  const isSubmittingRef = useRef(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'student',
    phone: '',
    whatsappNumber: '',
    designation: '',
    address: '',
    dob: '',
    username: '',
    gender: '',
    fatherName: '',
    chooseLevel: '',
    chooseTerm: '',
    className: '',
    classId: '',
    batchId: '',
    levelId: '',
    schoolName: '',
    billingAddress: '',
    competitionLevel: '',
    photo: null
  })
  const [classes, setClasses] = useState([])
  const [batches, setBatches] = useState([])
  const [levels, setLevels] = useState([])
  const [schools, setSchools] = useState([])
  const [isOtherSchool, setIsOtherSchool] = useState(false)
  const [loadingOptions, setLoadingOptions] = useState(false)

  useEffect(() => {
    const fetchAcademicOptions = async () => {
      try {
        setLoadingOptions(true)
        const [classesRes, batchesRes, levelsRes, schoolsRes] = await Promise.all([
          fetch(`${API_BASE_URL}/classes`).catch(() => null),
          fetch(`${API_BASE_URL}/batches`).catch(() => null),
          fetch(`${API_BASE_URL}/levels`).catch(() => null),
          fetch(`${API_BASE_URL}/institutions/public-list`).catch(() => null),
        ])

        if (classesRes?.ok) {
          const data = await classesRes.json()
          const list = Array.isArray(data) ? data : data.classes || []
          setClasses(list.filter((c) => c.isActive !== false))
        }
        if (batchesRes?.ok) {
          const data = await batchesRes.json()
          const list = Array.isArray(data) ? data : data.batches || []
          setBatches(list.filter((b) => b.isActive !== false))
        }
        if (levelsRes?.ok) {
          const data = await levelsRes.json()
          const list = Array.isArray(data) ? data : data.levels || []
          setLevels(list.filter((l) => l.isActive !== false))
        }
        if (schoolsRes?.ok) {
          const data = await schoolsRes.json()
          const list = Array.isArray(data) ? data : data.institutions || []
          setSchools(list)
        }
      } catch (err) {
        console.error('Error loading class/batch/level options:', err)
      } finally {
        setLoadingOptions(false)
      }
    }
    fetchAcademicOptions()
  }, [])
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [passwordStrength, setPasswordStrength] = useState({ score: 0, text: '', color: '' })

  const navigate = useNavigate()
  
  const totalSteps = formData.role === 'student' ? 4 : 2
  
  // Debug log
  console.log('Register Component Rendered:', {
    currentStep,
    totalSteps,
    role: formData.role,
    shouldShowSubmitButton: currentStep === totalSteps
  })
  
  const calculatePasswordStrength = (password) => {
    let score = 0
    if (!password) return { score: 0, text: '', color: '' }
    
    if (password.length >= 8) score += 1
    if (password.length >= 12) score += 1
    if (/[a-z]/.test(password)) score += 1
    if (/[A-Z]/.test(password)) score += 1
    if (/[0-9]/.test(password)) score += 1
    if (/[^a-zA-Z0-9]/.test(password)) score += 1
    
    if (score <= 2) {
      return { score, text: 'Weak', color: 'text-red-700 bg-red-100 border-red-300' }
    } else if (score <= 4) {
      return { score, text: 'Medium', color: 'text-yellow-700 bg-yellow-100 border-yellow-300' }
    } else {
      return { score, text: 'Strong', color: 'text-green-700 bg-green-100 border-green-300' }
    }
  }

  
  const validateStep = (step) => {
    setError('')
    
    if (step === 1) {
      if (!formData.role) {
        setError('Please select a role')
        return false
      }
      if (!formData.name.trim()) {
        setError('Name is required')
        return false
      }
      if (!formData.email.trim()) {
        setError('Email is required')
        return false
      }
      return true
    }
    
    if (step === 2) {
      if (formData.password.length < 6) {
        setError('Password must be at least 6 characters long')
        return false
      }
      if (formData.password !== formData.confirmPassword) {
        setError('Passwords do not match')
        return false
      }
      
      if (formData.role === 'teacher' || formData.role === 'manager') {
        if (!formData.phone.trim()) {
          setError(`Phone number is required`)
          return false
        }
        if (!formData.dob) {
          setError(`Date of Birth is required`)
          return false
        }
      }
      return true
    }
    
    if (step === 3 && formData.role === 'student') {
      if (!formData.username.trim()) {
        setError('Username is required')
        return false
      }
      if (!formData.gender) {
        setError('Gender is required')
        return false
      }
      if (!formData.dob) {
        setError('Date of Birth is required')
        return false
      }
      if (!formData.fatherName.trim()) {
        setError('Father Name is required')
        return false
      }
      return true
    }

    
    if (step === 4 && formData.role === 'student') {
      if (!formData.classId && !formData.className) {
        setError('Class is required')
        return false
      }
      if (!formData.schoolName.trim()) {
        setError('School Name is required')
        return false
      }
      if (!formData.phone.trim()) {
        setError('Phone number is required')
        return false
      }
      if (!formData.billingAddress.trim()) {
        setError('Address is required')
        return false
      }
      if (!formData.levelId && !formData.competitionLevel) {
        setError('Level is required')
        return false
      }
      return true
    }
    
    return true
  }
  
  const nextStep = () => {
    console.log('nextStep called, current:', currentStep, 'moving to:', currentStep + 1)
    if (validateStep(currentStep)) {
      setCurrentStep(currentStep + 1)
      console.log('Moved to step:', currentStep + 1)
    } else {
      console.log('Validation failed, staying on step:', currentStep)
    }
  }
  
  const prevStep = () => {
    setError('')
    setCurrentStep(currentStep - 1)
  }


  const handleSubmit = async (e) => {
    console.log('=== handleSubmit CALLED ===')
    console.log('Event type:', e.type)
    console.log('Current Step:', currentStep, 'Total Steps:', totalSteps)
    console.log('Role:', formData.role)
    console.log('Is already submitting?', isSubmittingRef.current)
    
    e.preventDefault()
    e.stopPropagation()
    
    // Prevent duplicate submissions
    if (isSubmittingRef.current) {
      console.log('Already submitting, ignoring this call')
      return
    }
    
    // STRICT CHECK: Only submit if on the final step
    if (currentStep !== totalSteps) {
      console.log('❌ BLOCKED: Form submitted before final step!')
      console.log('❌ Current step is', currentStep, 'but total steps is', totalSteps)
      return
    }
    
    if (!validateStep(currentStep)) {
      console.log('❌ Validation failed')
      return
    }
    
    console.log('✅ All checks passed - Proceeding with registration submission')
    isSubmittingRef.current = true
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      let response

      if (formData.role === 'student') {
        const studentFormData = new FormData()
        studentFormData.append('name', formData.name)
        studentFormData.append('email', formData.email)
        studentFormData.append('password', formData.password)
        studentFormData.append('username', formData.username)
        studentFormData.append('gender', formData.gender)
        studentFormData.append('dob', formData.dob)
        studentFormData.append('fatherName', formData.fatherName)
        studentFormData.append('chooseLevel', formData.chooseLevel)
        studentFormData.append('chooseTerm', formData.chooseTerm)
        studentFormData.append('className', formData.className)
        if (formData.classId) studentFormData.append('classId', formData.classId)
        if (formData.batchId) studentFormData.append('batchId', formData.batchId)
        if (formData.levelId) studentFormData.append('levelId', formData.levelId)
        studentFormData.append('schoolName', formData.schoolName)
        studentFormData.append('phone', formData.phone)
        studentFormData.append('billingAddress', formData.billingAddress)
        studentFormData.append('competitionLevel', formData.competitionLevel)

        if (formData.photo) {
          studentFormData.append('photo', formData.photo)
        }

        response = await fetch(`${API_BASE_URL}/auth/student-register`, {
          method: 'POST',
          body: studentFormData
        })
      } else if (formData.role === 'teacher') {
        response = await fetch(`${API_BASE_URL}/auth/register`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: formData.name,
            email: formData.email,
            password: formData.password,
            role: formData.role,
            phone: formData.phone,
            whatsappNumber: formData.whatsappNumber,
            designation: formData.designation,
            address: formData.address,
            dob: formData.dob
          })
        })
      } else if (formData.role === 'manager') {
        response = await fetch(`${API_BASE_URL}/auth/register-manager`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: formData.name,
            email: formData.email,
            password: formData.password,
            phone: formData.phone,
            whatsappNumber: formData.whatsappNumber,
            designation: formData.designation,
            dob: formData.dob
          })
        })
      } else {
        response = await fetch(`${API_BASE_URL}/auth/register`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: formData.name,
            email: formData.email,
            password: formData.password,
            role: formData.role
          })
        })
      }

      const data = await response.json()

      if (response.ok) {
        // If student, redirect to preferences page for first-time setup
        if (formData.role === 'student') {
          setSuccess('Account registered successfully! Please set your exam preferences...')
          setTimeout(() => {
            navigate('/student-categories', { state: { firstTimeSetup: true } })
          }, 1500)
        } else {
          // For non-students, redirect to login
          setSuccess('Account registered successfully! Redirecting to login...')
          setTimeout(() => {
            navigate('/login')
          }, 2000)
        }
      } else {
        setError(data.message || 'Registration failed')
      }
    } catch {
      setError('Network error. Please try again')
    } finally {
      setLoading(false)
      isSubmittingRef.current = false
      console.log('=== handleSubmit COMPLETED ===')
    }
  }


  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value
    })
    
    if (name === 'password') {
      setPasswordStrength(calculatePasswordStrength(value))
    }
    
    if (error) setError('')
  }

  const handleFileChange = (e) => {
    setFormData({
      ...formData,
      photo: e.target.files[0]
    })
    if (error) setError('')
  }

  return (
    <div className="flex items-center justify-center min-h-screen px-4 py-8 bg-gradient-to-br from-blue-50 via-white to-purple-50 sm:px-6 lg:px-8">
      <div className="w-full max-w-xl space-y-3">
        <div className="text-center">
          <div className="flex items-center justify-center w-12 h-12 mx-auto mb-2 rounded-full bg-gradient-to-r from-blue-600 to-purple-600">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Create Account</h2>
          <p className="mt-1 text-sm text-gray-600">
            Register to access the Marvellous Dashboard
          </p>
        </div>

        <div className="px-4 py-3 bg-white shadow-lg rounded-2xl">
          <div className="flex items-center justify-between mb-2">
            {Array.from({ length: totalSteps }).map((_, index) => {
              const stepNumber = index + 1
              const isActive = stepNumber === currentStep
              const isCompleted = stepNumber < currentStep
              
              return (
                <div key={stepNumber} className="flex items-center flex-1">
                  <div className="flex flex-col items-center flex-1">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold transition-all duration-300 text-sm ${
                        isCompleted
                          ? 'bg-green-500 text-white'
                          : isActive
                          ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white ring-4 ring-blue-100'
                          : 'bg-gray-200 text-gray-500'
                      }`}
                    >
                      {isCompleted ? <CheckCircle className="w-4 h-4" /> : stepNumber}
                    </div>
                    <span className={`text-xs mt-2 font-medium ${isActive ? 'text-blue-600' : 'text-gray-500'}`}>
                      {stepNumber === 1 && 'Basic Info'}
                      {stepNumber === 2 && (formData.role === 'student' ? 'Password' : 'Complete')}
                      {stepNumber === 3 && 'Personal'}
                      {stepNumber === 4 && 'Academic'}
                      {stepNumber === 5 && 'Preferences'}
                    </span>
                  </div>
                  {stepNumber < totalSteps && (
                    <div
                      className={`h-1 flex-1 mx-2 rounded transition-all duration-300 ${
                        stepNumber < currentStep ? 'bg-green-500' : 'bg-gray-200'
                      }`}
                    />
                  )}
                </div>
              )
            })}
          </div>
        </div>

        <div className="p-5 bg-white shadow-xl rounded-2xl">
          <form 
            className="space-y-4" 
            onSubmit={handleSubmit}
            onKeyDown={(e) => {
              // Prevent Enter key from submitting form except on final step
              if (e.key === 'Enter') {
                console.log('Enter key pressed on form, currentStep:', currentStep)
                if (currentStep !== totalSteps) {
                  console.log('Preventing Enter key submission (not on final step)')
                  e.preventDefault()
                }
              }
            }}
          >

            {error && (
              <div className="flex items-start px-4 py-3 space-x-2 text-sm text-red-700 border border-red-200 rounded-lg bg-red-50">
                <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="flex items-start px-4 py-3 space-x-2 text-sm text-green-700 border border-green-200 rounded-lg bg-green-50">
                <CheckCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
                <span>{success}</span>
              </div>
            )}

            {currentStep === 1 && (
              <div className="space-y-3">
                <h3 className="mb-4 text-xl font-semibold text-gray-800">Basic Information</h3>
                
                <div>
                  <label htmlFor="role" className="block mb-1 text-xs font-medium text-gray-700">
                    Register as
                  </label>
                  <div className="relative">
                    <User className="absolute w-5 h-5 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
                    <select
                      id="role"
                      name="role"
                      value={formData.role}
                      onChange={handleChange}
                      className="w-full py-1.5 pl-10 pr-4 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-xs"
                    >
                      <option value="student">Student</option>
                      <option value="parent">Parent</option>
                      <option value="teacher">School Teacher</option>
                      <option value="manager">Institute Manager</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="name" className="block mb-1 text-xs font-medium text-gray-700">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute w-5 h-5 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
                    <input
                      id="name"
                      name="name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full py-1.5 pl-10 pr-4 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-xs"
                      placeholder="Enter your full name"
                    />
                  </div>
                </div>


                <div>
                  <label htmlFor="email" className="block mb-1 text-xs font-medium text-gray-700">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute w-5 h-5 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full py-1.5 pl-10 pr-4 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-xs"
                      placeholder="Enter your email address"
                    />
                  </div>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-3">
                <h3 className="mb-4 text-xl font-semibold text-gray-800">
                  {formData.role === 'student' ? 'Set Password' : 'Complete Registration'}
                </h3>
                
                <div>
                  <label htmlFor="password" className="block mb-1 text-xs font-medium text-gray-700">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute w-5 h-5 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      value={formData.password}
                      onChange={handleChange}
                          className="w-full py-1.5 pl-10 pr-12 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-xs"
                      placeholder="Create a strong password"
                    />
                      <button
                      type="button"
                      className="absolute text-gray-400 transform -translate-y-1/2 right-3 top-1/2 hover:text-gray-600"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>

                  
                  {formData.password && passwordStrength.text && (
                    <div className="mt-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-gray-700">Password Strength</span>
                        <span className={`text-xs font-bold px-3 py-1 rounded-full border ${passwordStrength.color}`}>
                          {passwordStrength.text}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ease-out ${
                            passwordStrength.text === 'Weak' ? 'bg-red-500' :
                            passwordStrength.text === 'Medium' ? 'bg-yellow-500' :
                            'bg-green-500'
                          }`}
                          style={{ width: `${(passwordStrength.score / 6) * 100}%` }}
                        />
                      </div>
                      <p className="text-xs text-gray-500">
                        {passwordStrength.text === 'Weak' && 'Add uppercase, numbers, and special characters'}
                        {passwordStrength.text === 'Medium' && 'Good! Add more variety for stronger security'}
                        {passwordStrength.text === 'Strong' && 'Excellent! Your password is strong'}
                      </p>
                    </div>
                  )}
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="block mb-1 text-xs font-medium text-gray-700">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute w-5 h-5 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      value={formData.confirmPassword}
                      onChange={handleChange}
                          className="w-full py-1.5 pl-10 pr-12 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-xs"
                      placeholder="Confirm your password"
                    />
                      <button
                      type="button"
                      className="absolute text-gray-400 transform -translate-y-1/2 right-3 top-1/2 hover:text-gray-600"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>


                {(formData.role === 'teacher' || formData.role === 'manager') && (
                  <>
                    <div>
                      <label htmlFor="phone" className="block mb-1 text-xs font-medium text-gray-700">
                        Phone Number
                      </label>
                      <div className="relative">
                        <Phone className="absolute w-5 h-5 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
                        <input
                          id="phone"
                          name="phone"
                          type="tel"
                          required
                          value={formData.phone}
                          onChange={handleChange}
                          className="w-full py-1.5 pl-10 pr-4 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-xs"
                          placeholder="Enter phone number"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="whatsappNumber" className="block mb-1 text-xs font-medium text-gray-700">
                        WhatsApp Number <span className="text-xs text-gray-400">(Optional)</span>
                      </label>
                      <div className="relative">
                        <Phone className="absolute w-5 h-5 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
                        <input
                          id="whatsappNumber"
                          name="whatsappNumber"
                          type="tel"
                          value={formData.whatsappNumber}
                          onChange={handleChange}
                          className="w-full py-1.5 pl-10 pr-4 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-xs"
                          placeholder="Enter WhatsApp number"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="designation" className="block mb-1 text-xs font-medium text-gray-700">
                        Designation <span className="text-xs text-gray-400">(Optional)</span>
                      </label>
                      <div className="relative">
                        <User className="absolute w-5 h-5 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
                        <input
                          id="designation"
                          name="designation"
                          type="text"
                          value={formData.designation}
                          onChange={handleChange}
                          className="w-full py-1.5 pl-10 pr-4 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-xs"
                          placeholder="e.g., Senior Teacher, Principal"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="address" className="block mb-1 text-xs font-medium text-gray-700">
                        Address <span className="text-xs text-gray-400">(Optional)</span>
                      </label>
                      <div className="relative">
                        <User className="absolute w-5 h-5 text-gray-400 transform -translate-y-1/2 left-3 top-3" />
                        <textarea
                          id="address"
                          name="address"
                          rows="3"
                          value={formData.address}
                          onChange={handleChange}
                          className="w-full py-1.5 pl-10 pr-4 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-xs"
                          placeholder="Enter your full address"
                        />
                      </div>
                    </div>


                    <div>
                      <label htmlFor="dob" className="block mb-1 text-xs font-medium text-gray-700">
                        Date of Birth
                      </label>
                      <div className="relative">
                        <Calendar className="absolute w-5 h-5 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
                        <input
                          id="dob"
                          name="dob"
                          type="date"
                          required
                          value={formData.dob}
                          onChange={handleChange}
                          className="w-full py-1.5 pl-10 pr-4 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-xs"
                        />
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {currentStep === 3 && formData.role === 'student' && (
              <div className="space-y-3">
                <h3 className="mb-4 text-xl font-semibold text-gray-800">Personal Information</h3>
                
                <div>
                  <label htmlFor="username" className="block mb-1 text-xs font-medium text-gray-700">
                    Username
                  </label>
                  <div className="relative">
                    <User className="absolute w-5 h-5 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
                    <input
                      id="username"
                      name="username"
                      type="text"
                      required
                      value={formData.username}
                      onChange={handleChange}
                      className="w-full py-1.5 pl-10 pr-4 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-xs"
                      placeholder="Enter unique username"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="gender" className="block mb-1 text-xs font-medium text-gray-700">
                    Gender
                  </label>
                  <div className="relative">
                    <Users className="absolute w-5 h-5 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
                    <select
                      id="gender"
                      name="gender"
                      value={formData.gender}
                      onChange={handleChange}
                      required
                      className="w-full py-1.5 pl-10 pr-4 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-xs"
                    >
                      <option value="">Select Gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>


                <div>
                  <label htmlFor="dob" className="block mb-1 text-xs font-medium text-gray-700">
                    Date of Birth
                  </label>
                  <div className="relative">
                    <Calendar className="absolute w-5 h-5 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
                    <input
                      id="dob"
                      name="dob"
                      type="date"
                      required
                      value={formData.dob}
                      onChange={handleChange}
                      className="w-full py-1.5 pl-10 pr-4 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="fatherName" className="block mb-1 text-xs font-medium text-gray-700">
                    Father's Name
                  </label>
                  <div className="relative">
                    <User className="absolute w-5 h-5 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
                    <input
                      id="fatherName"
                      name="fatherName"
                      type="text"
                      required
                      value={formData.fatherName}
                      onChange={handleChange}
                      className="w-full py-1.5 pl-10 pr-4 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-xs"
                      placeholder="Enter father's name"
                    />
                  </div>
                </div>
              </div>
            )}

            {currentStep === 4 && formData.role === 'student' && (
              <div className="space-y-3">
                <h3 className="mb-4 text-xl font-semibold text-gray-800">Academic Information</h3>
                
                <div>
                  <label htmlFor="classId" className="block mb-1 text-xs font-medium text-gray-700">
                    Class
                  </label>
                  <div className="relative">
                    <BookOpen className="absolute w-5 h-5 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
                    <select
                      id="classId"
                      name="classId"
                      value={formData.classId}
                      onChange={(e) => {
                        const selected = classes.find((c) => (c._id || c.id) === e.target.value)
                        setFormData((prev) => ({
                          ...prev,
                          classId: e.target.value,
                          className: selected ? selected.name : ''
                        }))
                        if (error) setError('')
                      }}
                      required
                      disabled={loadingOptions}
                      className="w-full py-1.5 pl-10 pr-4 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-xs"
                    >
                      <option value="">{loadingOptions ? 'Loading classes...' : 'Select Class'}</option>
                      {classes.map((cls) => (
                        <option key={cls._id || cls.id} value={cls._id || cls.id}>
                          {cls.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="batchId" className="block mb-1 text-xs font-medium text-gray-700">
                    Batch
                  </label>
                  <div className="relative">
                    <Users className="absolute w-5 h-5 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
                    <select
                      id="batchId"
                      name="batchId"
                      value={formData.batchId}
                      onChange={handleChange}
                      disabled={loadingOptions}
                      className="w-full py-1.5 pl-10 pr-4 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-xs"
                    >
                      <option value="">{loadingOptions ? 'Loading batches...' : 'Select Batch (Optional)'}</option>
                      {batches.map((batch) => (
                        <option key={batch._id || batch.id} value={batch._id || batch.id}>
                          {batch.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="schoolSelect" className="block mb-1 text-xs font-medium text-gray-700">
                    School Name
                  </label>
                  <div className="relative">
                    <School className="absolute w-5 h-5 text-gray-400 transform -translate-y-1/2 left-3 top-1/2 pointer-events-none" />
                    <select
                      id="schoolSelect"
                      value={isOtherSchool ? '__other__' : formData.schoolName}
                      onChange={(e) => {
                        const val = e.target.value
                        if (val === '__other__') {
                          setIsOtherSchool(true)
                          setFormData((prev) => ({ ...prev, schoolName: '' }))
                        } else {
                          setIsOtherSchool(false)
                          setFormData((prev) => ({ ...prev, schoolName: val }))
                        }
                      }}
                      className="w-full py-1.5 pl-10 pr-4 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-xs bg-white"
                      required={!isOtherSchool}
                    >
                      <option value="">{loadingOptions ? 'Loading schools...' : 'Select School'}</option>
                      {schools.map((inst) => {
                        const label = inst.institutionName || inst.name || '';
                        return (
                          <option key={inst._id} value={label}>
                            {label}{inst.city ? ` (${inst.city})` : ''}
                          </option>
                        );
                      })}
                      <option value="__other__">Other (Enter manually)</option>
                    </select>
                  </div>
                  {isOtherSchool && (
                    <input
                      id="schoolName"
                      name="schoolName"
                      type="text"
                      required
                      value={formData.schoolName}
                      onChange={handleChange}
                      className="mt-2 w-full py-1.5 px-3 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-xs"
                      placeholder="Enter your school name"
                    />
                  )}
                </div>

                <div>
                  <label htmlFor="phone" className="block mb-1 text-xs font-medium text-gray-700">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="absolute w-5 h-5 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={handleChange}
                      className="w-full py-1.5 pl-10 pr-4 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-xs"
                      placeholder="Enter phone number"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="billingAddress" className="block mb-1 text-xs font-medium text-gray-700">
                    Address
                  </label>
                  <div className="relative">
                    <MapPin className="absolute w-5 h-5 text-gray-400 left-3 top-3" />
                    <textarea
                      id="billingAddress"
                      name="billingAddress"
                      required
                      value={formData.billingAddress}
                      onChange={handleChange}
                      rows={3}
                      className="w-full py-3 pl-10 pr-4 border border-gray-300 rounded-lg outline-none resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter complete address"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="levelId" className="block mb-1 text-xs font-medium text-gray-700">
                    Level
                  </label>
                  <div className="relative">
                    <Trophy className="absolute w-5 h-5 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
                    <select
                      id="levelId"
                      name="levelId"
                      value={formData.levelId}
                      onChange={(e) => {
                        const selected = levels.find((l) => (l._id || l.id) === e.target.value)
                        setFormData((prev) => ({
                          ...prev,
                          levelId: e.target.value,
                          competitionLevel: selected ? selected.name : ''
                        }))
                        if (error) setError('')
                      }}
                      required
                      disabled={loadingOptions}
                      className="w-full py-1.5 pl-10 pr-4 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-xs"
                    >
                      <option value="">{loadingOptions ? 'Loading levels...' : 'Select Level'}</option>
                      {levels.map((lvl) => (
                        <option key={lvl._id || lvl.id} value={lvl._id || lvl.id}>
                          {lvl.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>


                <div>
                  <label htmlFor="photo" className="block mb-1 text-xs font-medium text-gray-700">
                    Profile Photo <span className="text-xs text-gray-400">(Optional)</span>
                  </label>
                  <div className="relative">
                    <Camera className="absolute w-5 h-5 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
                    <input
                      id="photo"
                      name="photo"
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="w-full py-3 pl-10 pr-4 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    />
                  </div>
                  <p className="mt-1 text-xs text-gray-500">Upload a recent photo (JPG, PNG, GIF)</p>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-4">
              {currentStep > 1 && (
                <button
                  type="button"
                  onClick={prevStep}
                  className="flex items-center px-4 py-2 space-x-2 text-gray-700 transition-colors border border-gray-300 rounded-lg hover:bg-gray-50 text-sm"
                >
                  <ArrowLeft className="w-5 h-5" />
                  <span>Previous</span>
                </button>
              )}

              {/* Next button - Show only when NOT on final step */}
              {currentStep < totalSteps && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault()
                    console.log('Next button clicked, currentStep:', currentStep, 'totalSteps:', totalSteps)
                    nextStep()
                  }}
                  className="flex items-center px-4 py-2 ml-auto space-x-2 text-white transition-all rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-sm"
                >
                  <span>Next</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              )}
              
              {/* Submit button - Show ONLY on final step (Step 5 for students) */}
              {currentStep === totalSteps && (
                <button
                  type="submit"
                  disabled={loading}
                  onClick={(e) => {
                    console.log('Submit button clicked')
                    console.log('Current step:', currentStep, 'Total steps:', totalSteps)
                    if (currentStep !== totalSteps) {
                      console.log('ERROR: Submit button clicked but not on final step!')
                      e.preventDefault()
                      e.stopPropagation()
                      return false
                    }
                  }}
                  className="flex items-center px-4 py-2 ml-auto space-x-2 text-white transition-all rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white rounded-full border-t-transparent animate-spin"></div>
                  ) : (
                    <>
                      <UserPlus className="w-5 h-5" />
                      <span>Create Account</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 text-gray-500 bg-white">Already have an account?</span>
              </div>
            </div>

            <div className="mt-6 text-center">
              <Link
                to="/login"
                className="font-medium text-blue-600 transition-colors hover:text-blue-500"
              >
                Sign in to your account
              </Link>
            </div>
          </div>
        </div>

        <div className="text-xs text-center text-gray-500">
          <p>© 2026 Marvellous Dashboard. All rights reserved.</p>
        </div>
      </div>
    </div>
  )
}

export default Register
