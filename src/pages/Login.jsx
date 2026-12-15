import { Eye, EyeOff, Lock, Mail, User, Shield, ShieldCheck, ShieldAlert, Loader2, ArrowLeft, RefreshCw, Fingerprint } from 'lucide-react'
import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { API_BASE_URL } from '../config/api';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    role: 'student'
  })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [show2FA, setShow2FA] = useState(false)
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [loginResponseData, setLoginResponseData] = useState(null)
  const [showBackupInput, setShowBackupInput] = useState(false)
  const [backupCodeInput, setBackupCodeInput] = useState('')
  const { login } = useAuth()
  const navigate = useNavigate()

  const isEmail2FA = loginResponseData && (
    loginResponseData?.twoFactor?.type?.toLowerCase() === 'email' ||
    loginResponseData?.twoFactor?.method?.toLowerCase() === 'email' ||
    loginResponseData?.twoFactor?.toLowerCase() === 'email' ||
    loginResponseData?.two_factor?.type?.toLowerCase() === 'email' ||
    loginResponseData?.two_factor?.method?.toLowerCase() === 'email' ||
    loginResponseData?.two_factor?.toLowerCase() === 'email' ||
    loginResponseData?.twoFactorMethod?.toLowerCase() === 'email' ||
    loginResponseData?.two_factor_method?.toLowerCase() === 'email' ||
    loginResponseData?.method?.toLowerCase() === 'email' ||
    loginResponseData?.type?.toLowerCase() === 'email' ||
    loginResponseData?.twoFactorType?.toLowerCase() === 'email' ||
    loginResponseData?.two_factor_type?.toLowerCase() === 'email' ||
    loginResponseData?.user?.twoFactor?.type?.toLowerCase() === 'email' ||
    loginResponseData?.user?.twoFactor?.method?.toLowerCase() === 'email' ||
    loginResponseData?.user?.two_factor?.type?.toLowerCase() === 'email' ||
    loginResponseData?.user?.two_factor?.method?.toLowerCase() === 'email' ||
    loginResponseData?.user?.twoFactorMethod?.toLowerCase() === 'email' ||
    loginResponseData?.user?.method?.toLowerCase() === 'email' ||
    loginResponseData?.data?.twoFactor?.type?.toLowerCase() === 'email' ||
    loginResponseData?.data?.twoFactor?.method?.toLowerCase() === 'email' ||
    loginResponseData?.data?.twoFactorMethod?.toLowerCase() === 'email' ||
    loginResponseData?.data?.method?.toLowerCase() === 'email'
  )

  // Added console log to help identify the 2FA response structure from the backend
  useEffect(() => {
    if (show2FA && loginResponseData) {
      console.log('2FA Debug Information:', {
        detectedAsEmail: !!isEmail2FA,
        fullResponse: loginResponseData
      });
    }
  }, [show2FA, loginResponseData, isEmail2FA])

  // Initialize state from sessionStorage on refresh
  useEffect(() => {
    const saved2FA = sessionStorage.getItem('pending_2fa')
    const savedResponse = sessionStorage.getItem('pending_login_response')
    const savedFormData = sessionStorage.getItem('pending_form_data')

    if (saved2FA === 'true' && savedResponse) {
      setShow2FA(true)
      setLoginResponseData(JSON.parse(savedResponse))
      if (savedFormData) {
        setFormData(JSON.parse(savedFormData))
      }
    }
  }, [])


  const handleLoginSuccess = async (data) => {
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

    login(userData)

    // Clear session storage on success
    sessionStorage.removeItem('pending_2fa')
    sessionStorage.removeItem('pending_login_response')
    sessionStorage.removeItem('pending_form_data')

    // Redirect based on role
    if (userData.role === 'manager') {
      navigate('/manager-dashboard')
    } else if (userData.role === 'student' || userData.role === 'user') {
      // Exams are filtered automatically by the student's registered class, batch, and level
      localStorage.removeItem('studentFilters')
      localStorage.setItem('hasPreferences', 'true')
      navigate('/dashboard')
    } else {
      navigate('/dashboard')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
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

      if (response.ok) {
        if (data.requires_2fa || data.requires2FA || data.twoFactorRequired) {
          // Store state for refresh resilience
          sessionStorage.setItem('pending_2fa', 'true')
          sessionStorage.setItem('pending_login_response', JSON.stringify(data))
          sessionStorage.setItem('pending_form_data', JSON.stringify(formData))

          setLoginResponseData(data)
          setShow2FA(true)
          setLoading(false)
          return
        }
        await handleLoginSuccess(data)
      } else {
        setError(data.message || 'Login failed')
      }
    } catch (error) {
      setError('Network error. Please check if the server is running.')
    } finally {
      setLoading(false)
    }
  }

  const handle2FAVerify = async (e) => {
    if (e) e.preventDefault()

    const code = showBackupInput ? backupCodeInput.trim() : otp.join('').trim()
    const minLength = showBackupInput ? 8 : 6

    if (!code || code.length < minLength) {
      setError(`Please enter a valid ${showBackupInput ? '8-character backup code' : '6-digit OTP'}`);
      return;
    }

    setLoading(true)
    setError('')

    try {
      const payload = {
        userId: loginResponseData?.userId || loginResponseData?.user?.id || loginResponseData?.user?._id,
        email: loginResponseData?.email || formData.email,
        code: code,
        role: formData.role,
        isBackupCode: showBackupInput
      }

      const response = await fetch(`${API_BASE_URL}/2fa/verify-login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      const data = await response.json()
      console.log('2FA Verify Response:', data)

      if (response.ok) {
        // Remove all pending login data from session storage
        sessionStorage.removeItem('pending_2fa')
        sessionStorage.removeItem('pending_login_response')
        sessionStorage.removeItem('pending_form_data')

        await handleLoginSuccess(data)
      } else {
        setError(data.message || `Invalid ${showBackupInput ? 'backup code' : 'authentication code'}`)
      }
    } catch (error) {
      setError('Network error occurred durante validation')
    } finally {
      setLoading(false)
    }
  }

  const handleOtpChange = (index, value) => {
    if (value !== '' && isNaN(value)) return
    const newOtp = [...otp]
    newOtp[index] = value.substring(value.length - 1)
    setOtp(newOtp)

    // Auto focus next or verify on last
    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`).focus()
    } else if (value && index === 5) {
      // Small delay to allow UI to show the last digit
      setTimeout(() => {
        // We could auto-verify here if we wanted
      }, 100)
    }
  }

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`).focus()
    }
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 px-4">
      <div className="w-full max-w-[400px] space-y-3">
        <div className="text-center">
          <div className="mx-auto w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center mb-3">
            <span className="text-white font-bold text-lg">M</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Welcome Back</h2>
          <p className="mt-1 text-sm text-gray-600 font-medium">
            Sign in to your Marvellous Dashboard
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-4 border border-gray-50">
          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {!show2FA ? (
            <form className="space-y-3" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="role" className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">
                  Login as
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <select
                    id="role"
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-2 bg-gray-50/50 border border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-50 focus:border-blue-500 outline-none transition-all text-sm font-medium"
                  >
                    <option value="manager">Manager (School Management)</option>
                    <option value="teacher">School Teacher</option>
                    <option value="parent">Parent</option>
                    <option value="student">Student</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="email" className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">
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
                <label htmlFor="password" className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">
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
                    className="w-full pl-10 pr-12 py-2 bg-gray-50/50 border border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-50 focus:border-blue-500 outline-none transition-all text-sm font-medium"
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

              <div className="flex items-center justify-end">
                <div className="text-sm">
                  <Link to="/forgot-password" className="font-medium text-blue-600 hover:text-blue-500">
                    Forgot your password?
                  </Link>
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  disabled={loading || !formData.email || !formData.password}
                  className={`w-full flex justify-center py-2.5 px-4 rounded-xl text-sm font-bold transition-all duration-300 active:scale-[0.98] ${loading || !formData.email || !formData.password
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed shadow-none'
                    : 'text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg shadow-blue-100'
                    }`}
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    'Sign in'
                  )}
                </button>
              </div>
            </form>
          ) : showBackupInput ? (
            <div className="space-y-3 animate-in fade-in zoom-in-95 duration-500">
              <div className="flex flex-col items-center text-center">
                <div className="mb-2 p-2 bg-blue-50 rounded-xl relative shadow-sm border border-blue-100">
                  <ShieldCheck className="w-7 h-7 text-blue-600" />
                  <div className="absolute -top-1 -right-1 bg-white p-0.5 rounded-full shadow-sm text-blue-600">
                    <div className="w-2.5 h-2.5 border-2 border-current rounded-full opacity-20"></div>
                  </div>
                </div>
                <h2 className="text-lg font-bold text-gray-900 mb-0.5">Use Backup Code</h2>
                <p className="text-[11px] text-gray-400 font-medium px-4 leading-relaxed">
                  Lost access? Enter a backup code below.
                </p>
              </div>

              <form className="space-y-4" onSubmit={handle2FAVerify}>
                <div className="space-y-2.5">
                  <div className="relative group flex justify-center">
                    <input
                      type="text"
                      value={backupCodeInput}
                      onChange={(e) => setBackupCodeInput(e.target.value.replace(/[^0-9a-fA-F]/g, '').toUpperCase())}
                      placeholder="ENTER CODE"
                      maxLength={8}
                      className="w-full max-w-[320px] px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-0 outline-none transition-all text-center font-mono font-bold tracking-widest text-sm bg-gray-50/30 group-hover:bg-gray-50 uppercase"
                    />
                  </div>

                  <div className="flex justify-center">
                    <button
                      type="submit"
                      disabled={loading || backupCodeInput.length < 8}
                      className={`w-full max-w-[320px] py-2.5 rounded-xl font-bold transition-all active:scale-[0.98] flex items-center justify-center text-sm ${loading || backupCodeInput.length < 8
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-100'
                        }`}
                    >
                      {loading ? (
                        <Loader2 className="w-5 h-5 animate-spin mr-2" />
                      ) : 'Verify'}
                    </button>
                  </div>

                  <div className="text-center px-4">
                    <p className="text-[10px] text-gray-400 font-medium leading-relaxed uppercase tracking-tight">
                      Each backup code can only be used once. Save your remaining codes securely.
                    </p>
                  </div>

                  <div className="pt-2 border-t border-gray-50 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setShowBackupInput(false)}
                      className="w-full max-w-[320px] py-2 text-blue-600 font-bold text-xs hover:bg-blue-50 rounded-lg transition-all"
                    >
                      Back to {isEmail2FA ? 'Email Verification' : 'Authenticator App'}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          ) : (
            <div className="space-y-4 animate-in fade-in zoom-in-95 duration-500">
              <div className="flex flex-col items-center text-center">
                <div className="relative mb-3 flex items-center justify-center">
                  <div className="absolute -left-6 top-1/2 -translate-y-1/2 flex flex-col gap-1.5 opacity-40">
                    <div className="w-1 h-1 bg-blue-400 rounded-full translate-x-1.5"></div>
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                    <div className="w-1 h-1 bg-blue-400 rounded-full translate-x-1.5"></div>
                  </div>

                  <div className="p-3 bg-blue-50/50 rounded-2xl relative border border-blue-100 shadow-sm ring-4 ring-blue-50/15">
                    {isEmail2FA ? (
                      <Mail className="w-6 h-6 text-blue-600" />
                    ) : (
                      <>
                        <Shield className="w-6 h-6 text-blue-600 fill-blue-50/50" />
                        <Lock className="w-3 h-3 text-blue-600 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                      </>
                    )}
                  </div>

                  <div className="absolute -right-6 top-1/2 -translate-y-1/2 flex flex-col gap-1.5 opacity-40">
                    <div className="w-1 h-1 bg-blue-400 rounded-full -translate-x-1.5"></div>
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                    <div className="w-1 h-1 bg-blue-400 rounded-full -translate-x-1.5"></div>
                  </div>
                </div>

                <h2 className="text-lg font-bold text-gray-900 mb-0.5">
                  {isEmail2FA
                    ? 'Email Verification'
                    : 'Two-Factor Authentication'}
                </h2>
                <p className="text-[11px] text-gray-400 font-medium px-4 leading-relaxed">
                  {isEmail2FA
                    ? `Enter the 6-digit verification code sent to ${loginResponseData?.email || loginResponseData?.user?.email || loginResponseData?.data?.email || formData.email || 'your email'}.`
                    : 'Enter the 6-digit code generated by your authenticator app.'}
                </p>
              </div>

              <form className="space-y-4" onSubmit={handle2FAVerify}>
                <div className="flex justify-center">
                  <div className="grid grid-cols-6 w-full max-w-[320px] bg-gray-200 border-2 border-gray-200 rounded-lg overflow-hidden shadow-sm gap-px">
                    {otp.map((digit, index) => (
                      <div key={index} className="bg-white">
                        <input
                          id={`otp-${index}`}
                          type="text"
                          maxLength={1}
                          value={digit}
                          onChange={(e) => handleOtpChange(index, e.target.value)}
                          onKeyDown={(e) => handleOtpKeyDown(index, e)}
                          className="w-full h-12 text-center text-xl font-bold focus:bg-blue-50/20 focus:text-blue-600 outline-none transition-all cursor-text bg-transparent"
                          autoFocus={index === 0}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-center">
                  <button
                    type="submit"
                    disabled={loading || otp.join('').length !== 6}
                    className={`w-full max-w-[320px] py-3 rounded-lg font-bold transition-all shadow-md active:scale-[0.98] flex items-center justify-center text-sm ${loading || otp.join('').length !== 6
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'bg-blue-600 text-white hover:bg-blue-700 shadow-blue-100'
                      }`}
                  >
                    {loading ? (
                      <Loader2 className="w-5 h-5 animate-spin mr-2" />
                    ) : 'Verify'}
                  </button>
                </div>

                <div className="flex flex-col items-center pt-1.5">
                  <button
                    type="button"
                    onClick={() => setShowBackupInput(true)}
                    className="text-[12px] font-bold text-gray-400 hover:text-blue-600 transition-colors"
                  >
                    Use a backup code
                  </button>
                </div>

                <div className="pt-2 flex justify-center">
                  <button
                    type="button"
                    onClick={() => {
                      sessionStorage.removeItem('pending_2fa')
                      sessionStorage.removeItem('pending_login_response')
                      sessionStorage.removeItem('pending_form_data')
                      setShow2FA(false)
                      setError('')
                      setOtp(['', '', '', '', '', ''])
                    }}
                    className="w-full max-w-[320px] py-2 text-gray-400 font-bold text-[11px] uppercase tracking-widest hover:text-gray-600 transition-all"
                  >
                    Back to Login
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Registration Link */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-500">
              New to platform?{' '}
              <Link
                to="/register"
                className="font-bold text-blue-600 hover:text-blue-500 transition-colors"
              >
                Create Account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login
