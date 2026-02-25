import { Eye, EyeOff, Lock, Mail, User } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    role: 'student'
  })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const response = await fetch('https://marv.bhoomi.cloud/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          role: formData.role,
        }),
      })

      const data = await response.json()
      console.log('API Response:', data) // Debug log

      if (response.ok) {
        // Verify that the user's role matches the selected role
        const userRole = data.user?.role || data.role;
        if (userRole && userRole !== formData.role) {
          setError(`Invalid role. You are registered as ${userRole}, but trying to login as ${formData.role}.`);
          setLoading(false);
          return;
        }

        // Store tokens in localStorage if they exist
        if (data.accessToken) {
          localStorage.setItem('accessToken', data.accessToken)
          console.log('Stored accessToken:', data.accessToken)
        }
        if (data.refreshToken) {
          localStorage.setItem('refreshToken', data.refreshToken)
        }

        // Create user data for context with tokens
        const userData = {
          id: data.user?.id || data.user?._id || data.id || Date.now(),
          name: data.user?.name || data.name || 'User',
          email: data.user?.email || data.email || formData.email,
          role: data.user?.role || data.role || formData.role,
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
          token: data.accessToken
        }

        console.log('User Data being passed to login:', userData) // Debug log
        login(userData)

        // Redirect based on role
        if (userData.role === 'manager') {
          console.log('Manager logged in, navigating to add-teacher')
          navigate('/add-teacher')
        } else if (userData.role === 'student' || userData.role === 'user') {
          // Check if student has set preferences
          console.log('Student logged in, checking preferences...')
          try {
            const preferencesResponse = await fetch('https://marv.bhoomi.cloud/api/students/preferences', {
              headers: {
                'Authorization': `Bearer ${data.accessToken}`
              }
            })

            if (preferencesResponse.ok) {
              const preferencesData = await preferencesResponse.json()
              
              // Check if preferences exist and have at least one selection
              const hasPreferences = preferencesData && (
                (preferencesData.categories && preferencesData.categories.length > 0) ||
                (preferencesData.subCategories && preferencesData.subCategories.length > 0) ||
                (preferencesData.subjects && preferencesData.subjects.length > 0)
              )

              if (hasPreferences) {
                console.log('✅ Student has preferences, navigating to dashboard')
                localStorage.setItem('hasPreferences', 'true')
                navigate('/dashboard')
              } else {
                console.log('❌ Student has no preferences, navigating to preferences setup')
                localStorage.setItem('hasPreferences', 'false')
                navigate('/preferences-setup')
              }
            } else {
              // If preferences don't exist, go to setup
              console.log('No preferences found, navigating to preferences setup')
              localStorage.setItem('hasPreferences', 'false')
              navigate('/preferences-setup')
            }
          } catch (prefErr) {
            console.error('Error checking preferences:', prefErr)
            // On error, go to preferences setup as fallback
            navigate('/preferences-setup')
          }
          
          /* OLD CODE - ENROLLMENT CHECK
          // TEMPORARILY COMMENTED OUT - Enrollment check disabled for production
          // Directly navigate to dashboard without enrollment check
          console.log('Student logged in, navigating directly to dashboard')
          localStorage.setItem('isEnrolled', 'true')
          navigate('/dashboard')
          */
          
          /* ENROLLMENT CHECK - COMMENTED OUT FOR PRODUCTION
          // Check if student is already enrolled before redirecting
          console.log('Student logged in, checking enrollment status...')
          try {
            const enrollmentResponse = await fetch('https://marv.bhoomi.cloud/api/enrollment-plans', {
              headers: {
                'Authorization': `Bearer ${data.accessToken}`
              }
            })

            if (enrollmentResponse.ok) {
              const enrollmentData = await enrollmentResponse.json()
              const plans = enrollmentData.plans || []
              const userId = userData.id || userData._id

              // Check if user is enrolled in any plan
              // purchasedBy is array of objects: [{ user: "userId" }, ...]
              const isEnrolled = plans.some(plan =>
                plan.purchasedBy && plan.purchasedBy.some(p =>
                  p.user === userId || p.user?.toString() === userId || p.user?._id === userId
                )
              )

              if (isEnrolled) {
                console.log('✅ Student is enrolled, navigating to dashboard')
                localStorage.setItem('isEnrolled', 'true')
                navigate('/dashboard')
              } else {
                console.log('❌ Student not enrolled, navigating to enrollment')
                navigate('/enrollment')
              }
            } else {
              // If API fails, go to enrollment page as fallback
              console.log('Enrollment check failed, navigating to enrollment')
              navigate('/enrollment')
            }
          } catch (enrollErr) {
            console.error('Error checking enrollment:', enrollErr)
            navigate('/enrollment')
          }
          */
        } else {
          console.log('User logged in, navigating to dashboard')
          navigate('/dashboard')
        }
      } else {
        setError(data.message || 'Login failed')
      }
    } catch (error) {
      console.error('Login error:', error)
      setError('Network error. Please check if the server is running.')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <div className="mx-auto w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center mb-4">
            <span className="text-white font-bold text-xl">M</span>
          </div>
          <h2 className="text-3xl font-bold text-gray-900">Welcome Back</h2>
          <p className="mt-2 text-sm text-gray-600">
            Sign in to your Marvellous Dashboard
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-2">
                Login as
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <select
                  id="role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                >
                  <option value="teacher">Teacher</option>
                  <option value="student">Student</option>
                  <option value="parent">Parent</option>
                  <option value="manager">School Management</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="Enter your email"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-700">
                  Remember me
                </label>
              </div>

              <div className="text-sm">
                <a href="#" className="font-medium text-blue-600 hover:text-blue-500">
                  Forgot your password?
                </a>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  'Sign in'
                )}
              </button>
            </div>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">Demo Credentials</span>
              </div>
            </div>

            <div className="mt-4 text-xs text-gray-500 space-y-1">
              <p><strong>Teacher:</strong> teacher@test.com / password123</p>
              <p><strong>Student:</strong> student@test.com / password123</p>
              <p><strong>Parent:</strong> parent@test.com / password123</p>
            </div>
          </div>

          {/* Registration Link */}
          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">New to platform?</span>
              </div>
            </div>

            <div className="mt-6 text-center">
              <Link
                to="/register"
                className="font-medium text-blue-600 hover:text-blue-500 transition-colors"
              >
                Create Account
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login