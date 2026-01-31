import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    GraduationCap,
    CheckCircle,
    Star,
    Shield,
    CreditCard,
    Loader,
    AlertCircle,
    BookOpen,
    Award,
    Clock,
    Users,
    Zap,
    Target,
    TrendingUp,
    Sparkles,
    LogOut
} from 'lucide-react'

const API_BASE_URL = 'https://a2.onetradebot.com/api'

const Enrollment = () => {
    const navigate = useNavigate()
    const [plans, setPlans] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [selectedPlan, setSelectedPlan] = useState(null)
    const [paymentLoading, setPaymentLoading] = useState(false)

    const token = localStorage.getItem('accessToken')

    // Get student name and ID from localStorage
    let studentName = 'Student'
    let currentUserId = null
    try {
        const userStr = localStorage.getItem('user')
        if (userStr) {
            const user = JSON.parse(userStr)
            studentName = user.name || 'Student'
            currentUserId = user._id || user.id || null
        }
    } catch (e) {
        console.error('Error getting user:', e)
    }

    // Handle Logout
    const handleLogout = () => {
        localStorage.removeItem('accessToken')
        localStorage.removeItem('user')
        localStorage.removeItem('isEnrolled')
        navigate('/login')
    }

    // Check if user is already enrolled in a plan
    // purchasedBy is array of objects: [{ user: "userId" }, ...]
    const isUserEnrolled = (plan) => {
        if (!currentUserId || !plan.purchasedBy) return false
        return plan.purchasedBy.some(p =>
            p.user === currentUserId || p.user?.toString() === currentUserId || p.user?._id === currentUserId
        )
    }

    // Fetch enrollment plans and check if user is already enrolled
    useEffect(() => {
        const fetchPlans = async () => {
            try {
                setLoading(true)
                const response = await fetch(`${API_BASE_URL}/enrollment-plans`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                })

                if (response.ok) {
                    const data = await response.json()
                    console.log('Enrollment plans:', data)

                    // Check if user is already enrolled in any plan
                    // purchasedBy is array of objects: [{ user: "userId" }, ...]
                    const fetchedPlans = data.plans || []
                    const isAlreadyEnrolled = fetchedPlans.some(plan => {
                        if (!currentUserId || !plan.purchasedBy) return false
                        return plan.purchasedBy.some(p =>
                            p.user === currentUserId || p.user?.toString() === currentUserId || p.user?._id === currentUserId
                        )
                    })

                    if (isAlreadyEnrolled) {
                        console.log('✅ User is already enrolled, redirecting to dashboard...')
                        localStorage.setItem('isEnrolled', 'true')
                        navigate('/dashboard')
                        return
                    }

                    setPlans(fetchedPlans)
                    if (fetchedPlans?.length === 1) {
                        setSelectedPlan(fetchedPlans[0])
                    }
                } else {
                    setError('Failed to fetch enrollment plans')
                }
            } catch (err) {
                console.error('Error fetching plans:', err)
                setError('Failed to load enrollment plans. Please try again.')
            } finally {
                setLoading(false)
            }
        }

        if (token) {
            fetchPlans()
        }
    }, [token, currentUserId, navigate])

    // Load Razorpay Script
    const loadRazorpayScript = () => {
        return new Promise((resolve) => {
            if (window.Razorpay) {
                resolve(true)
                return
            }
            const script = document.createElement('script')
            script.src = 'https://checkout.razorpay.com/v1/checkout.js'
            script.onload = () => resolve(true)
            script.onerror = () => resolve(false)
            document.body.appendChild(script)
        })
    }

    // Handle Razorpay Payment
    const handlePayment = async (plan) => {
        // Check if user is already enrolled - don't proceed with payment
        if (isUserEnrolled(plan)) {
            setError('You are already enrolled in this plan.')
            return
        }

        setPaymentLoading(true)
        setSelectedPlan(plan)
        setError('')

        try {
            // Load Razorpay script
            const scriptLoaded = await loadRazorpayScript()
            if (!scriptLoaded) {
                setError('Failed to load payment gateway. Please try again.')
                setPaymentLoading(false)
                return
            }

            // Step 1: Create order
            console.log('📤 Creating enrollment order for plan:', plan._id)
            const orderResponse = await fetch(`${API_BASE_URL}/enrollment-plans/purchase/create-order`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ planId: plan._id })
            })

            const orderData = await orderResponse.json()
            console.log('📥 Order response:', orderData)

            if (!orderResponse.ok) {
                throw new Error(orderData.message || 'Failed to create order')
            }

            // Validate order data
            if (!orderData.order || !orderData.order.id) {
                throw new Error('Invalid order response from server')
            }

            // Step 2: Open Razorpay Checkout
            const options = {
                key: orderData.key || orderData.razorpayKeyId || 'rzp_live_RSrilgOcH9i3IQ',
                amount: orderData.order.amount,
                currency: orderData.order.currency || 'INR',
                name: 'Marvellous Learning',
                description: `Enrollment: ${plan.title}`,
                order_id: orderData.order.id,
                handler: async function (response) {
                    console.log('✅ Payment successful:', response)

                    // Step 3: Verify payment
                    try {
                        const verifyResponse = await fetch(`${API_BASE_URL}/enrollment-plans/purchase/verify`, {
                            method: 'POST',
                            headers: {
                                'Authorization': `Bearer ${token}`,
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify({
                                planId: plan._id,
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_signature: response.razorpay_signature
                            })
                        })

                        const verifyData = await verifyResponse.json()
                        console.log('📥 Verification response:', verifyData)

                        if (verifyResponse.ok) {
                            console.log('✅ Enrollment verified!')
                            // Store enrollment status
                            localStorage.setItem('isEnrolled', 'true')
                            alert('🎉 Enrollment successful! Welcome to Marvellous Learning!')
                            // Redirect to dashboard
                            navigate('/dashboard')
                        } else {
                            setError(verifyData.message || 'Payment verification failed. Please contact support.')
                        }
                    } catch (verifyErr) {
                        console.error('Verification error:', verifyErr)
                        setError('Payment verification failed. Please contact support.')
                    }
                },
                prefill: {
                    name: studentName,
                    email: localStorage.getItem('userEmail') || '',
                    contact: localStorage.getItem('userPhone') || ''
                },
                theme: {
                    color: '#3B82F6'
                },
                modal: {
                    ondismiss: function () {
                        console.log('❌ Payment cancelled')
                        setPaymentLoading(false)
                    }
                }
            }

            const razorpay = new window.Razorpay(options)
            razorpay.on('payment.failed', function (response) {
                console.error('Payment failed:', response.error)
                setError(`Payment failed: ${response.error.description}`)
                setPaymentLoading(false)
            })
            razorpay.open()

        } catch (err) {
            console.error('Payment error:', err)
            setError(err.message || 'Payment failed. Please try again.')
            setPaymentLoading(false)
        }
    }

    // Plan features
    const getPlanFeatures = () => [
        { icon: BookOpen, text: 'Access to all courses & exams' },
        { icon: Target, text: 'Unlimited exam attempts' },
        { icon: TrendingUp, text: 'Real-time progress tracking' },
        { icon: Award, text: 'Certificate on completion' },
        { icon: Users, text: 'Priority support 24/7' },
        { icon: Zap, text: 'Instant results & analytics' }
    ]

    // Stat items
    const stats = [
        { value: '10K+', label: 'Students Enrolled' },
        { value: '500+', label: 'Courses Available' },
        { value: '98%', label: 'Success Rate' },
        { value: '24/7', label: 'Support' }
    ]

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 flex items-center justify-center">
                <div className="text-center">
                    <div className="relative">
                        <div className="w-20 h-20 border-4 border-blue-500/30 rounded-full animate-pulse"></div>
                        <Loader className="w-10 h-10 text-blue-400 animate-spin absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                    </div>
                    <p className="text-blue-200 mt-6 text-lg">Loading enrollment plans...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900">
            {/* Animated Background */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse delay-700"></div>
                <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
            </div>

            {/* Main Content */}
            <div className="relative z-10">
                {/* Logout Button - Top Right */}
                <button
                    onClick={handleLogout}
                    className="absolute top-4 right-4 sm:top-6 sm:right-6 flex items-center space-x-2 px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl text-white transition-all duration-300"
                >
                    <LogOut className="w-4 h-4" />
                    <span className="text-sm font-medium">Logout</span>
                </button>

                {/* Header Section */}
                <div className="px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 lg:pt-16 pb-8 sm:pb-12">
                    <div className="max-w-6xl mx-auto text-center">
                        {/* Logo */}
                        <div className="inline-flex items-center justify-center mb-6 sm:mb-8">
                            <div className="relative">
                                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl blur-lg opacity-50"></div>
                                <div className="relative w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-2xl">
                                    <GraduationCap className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
                                </div>
                            </div>
                        </div>

                        {/* Welcome Text */}
                        <div className="space-y-3 sm:space-y-4">
                            <div className="inline-flex items-center px-4 py-2 bg-blue-500/20 border border-blue-400/30 rounded-full">
                                <Sparkles className="w-4 h-4 text-yellow-400 mr-2" />
                                <span className="text-blue-200 text-sm font-medium">Welcome to Marvellous Learning</span>
                            </div>

                            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight">
                                Hello, <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">{studentName}</span>! 👋
                            </h1>

                            <p className="text-base sm:text-lg md:text-xl text-blue-200/80 max-w-2xl mx-auto px-4">
                                Complete your enrollment to unlock unlimited access to all courses and start your learning journey
                            </p>
                        </div>

                        {/* Stats */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 mt-8 sm:mt-12 max-w-3xl mx-auto">
                            {stats.map((stat, index) => (
                                <div key={index} className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl sm:rounded-2xl p-4 sm:p-6">
                                    <p className="text-2xl sm:text-3xl font-bold text-white">{stat.value}</p>
                                    <p className="text-xs sm:text-sm text-blue-200/70 mt-1">{stat.label}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {error && (
                    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mb-6">
                        <div className="p-4 bg-red-500/20 border border-red-400/30 rounded-xl flex items-center space-x-3">
                            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
                            <p className="text-red-200">{error}</p>
                        </div>
                    </div>
                )}

                {/* Plans Section */}
                <div className="px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16 lg:pb-20">
                    <div className="max-w-6xl mx-auto">
                        {/* Section Title */}
                        <div className="text-center mb-8 sm:mb-12">
                            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">Choose Your Plan</h2>
                            <p className="text-blue-200/70 text-sm sm:text-base">One-time payment, lifetime access</p>
                        </div>

                        {plans.length === 0 ? (
                            <div className="text-center py-12 sm:py-16 bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl sm:rounded-3xl">
                                <GraduationCap className="w-16 h-16 sm:w-20 sm:h-20 text-blue-400/50 mx-auto mb-4" />
                                <h3 className="text-xl sm:text-2xl font-semibold text-white mb-2">No Plans Available</h3>
                                <p className="text-blue-200/70 text-sm sm:text-base px-4">Enrollment plans are not available at the moment. Please contact admin.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-start">
                                {/* Features Card */}
                                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl sm:rounded-3xl p-6 sm:p-8 order-2 lg:order-1">
                                    <div className="flex items-center space-x-3 mb-6">
                                        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl flex items-center justify-center">
                                            <Star className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg sm:text-xl font-bold text-white">What You Get</h3>
                                            <p className="text-blue-200/70 text-sm">Premium features included</p>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        {getPlanFeatures().map((feature, index) => {
                                            const Icon = feature.icon
                                            return (
                                                <div key={index} className="flex items-center space-x-4 p-3 sm:p-4 bg-white/5 rounded-xl border border-white/5 hover:border-blue-400/30 transition-all">
                                                    <div className="w-10 h-10 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                                                        <Icon className="w-5 h-5 text-blue-400" />
                                                    </div>
                                                    <span className="text-white text-sm sm:text-base">{feature.text}</span>
                                                    <CheckCircle className="w-5 h-5 text-green-400 ml-auto flex-shrink-0" />
                                                </div>
                                            )
                                        })}
                                    </div>

                                    {/* Trust Badges */}
                                    <div className="mt-6 pt-6 border-t border-white/10">
                                        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
                                            <div className="flex items-center space-x-2 text-blue-200/70">
                                                <Shield className="w-4 h-4 sm:w-5 sm:h-5" />
                                                <span className="text-xs sm:text-sm">Secure Payment</span>
                                            </div>
                                            <div className="flex items-center space-x-2 text-blue-200/70">
                                                <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
                                                <span className="text-xs sm:text-sm">Instant Access</span>
                                            </div>
                                            <div className="flex items-center space-x-2 text-blue-200/70">
                                                <Award className="w-4 h-4 sm:w-5 sm:h-5" />
                                                <span className="text-xs sm:text-sm">Certified</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Plan Cards */}
                                <div className="space-y-6 order-1 lg:order-2">
                                    {plans.map((plan) => (
                                        <div
                                            key={plan._id}
                                            className={`relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm border rounded-2xl sm:rounded-3xl overflow-hidden transition-all duration-300 hover:border-blue-400/50 ${selectedPlan?._id === plan._id ? 'border-blue-400 shadow-lg shadow-blue-500/20' : 'border-white/10'
                                                }`}
                                        >
                                            {/* Popular Badge */}
                                            <div className="absolute top-4 right-4">
                                                <div className="px-3 py-1 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full text-xs font-bold text-white shadow-lg">
                                                    POPULAR
                                                </div>
                                            </div>

                                            {/* Plan Content */}
                                            <div className="p-6 sm:p-8">
                                                {/* Plan Header */}
                                                <div className="mb-6">
                                                    <h3 className="text-xl sm:text-2xl font-bold text-white mb-2">{plan.title}</h3>
                                                    <p className="text-blue-200/70 text-sm sm:text-base">{plan.description}</p>
                                                </div>

                                                {/* Price */}
                                                <div className="flex items-baseline mb-6 sm:mb-8">
                                                    <span className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white">₹{plan.price}</span>
                                                    <span className="text-blue-200/70 ml-2 text-sm sm:text-base">/ one-time</span>
                                                </div>

                                                {/* CTA Button */}
                                                {isUserEnrolled(plan) ? (
                                                    <button
                                                        disabled
                                                        className="w-full py-4 sm:py-5 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl sm:rounded-2xl font-bold text-base sm:text-lg shadow-lg shadow-green-500/25 opacity-90 cursor-not-allowed flex items-center justify-center space-x-3"
                                                    >
                                                        <CheckCircle className="w-5 h-5 sm:w-6 sm:h-6" />
                                                        <span>Already Enrolled</span>
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={() => handlePayment(plan)}
                                                        disabled={paymentLoading && selectedPlan?._id === plan._id}
                                                        className="w-full py-4 sm:py-5 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white rounded-xl sm:rounded-2xl font-bold text-base sm:text-lg shadow-lg shadow-blue-500/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center space-x-3"
                                                    >
                                                        {paymentLoading && selectedPlan?._id === plan._id ? (
                                                            <>
                                                                <Loader className="w-5 h-5 sm:w-6 sm:h-6 animate-spin" />
                                                                <span>Processing...</span>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <CreditCard className="w-5 h-5 sm:w-6 sm:h-6" />
                                                                <span>Enroll Now - ₹{plan.price}</span>
                                                            </>
                                                        )}
                                                    </button>
                                                )}

                                                {/* Security Note */}
                                                <div className="mt-4 flex items-center justify-center space-x-2 text-blue-200/50 text-xs sm:text-sm">
                                                    <Shield className="w-4 h-4" />
                                                    <span>Secure payment powered by Razorpay</span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Help Section */}
                        <div className="mt-12 sm:mt-16 text-center">
                            <p className="text-blue-200/70 text-sm sm:text-base">
                                Need help? Contact us at{' '}
                                <a href="mailto:support@marvellous.com" className="text-blue-400 hover:text-blue-300 underline transition-colors">
                                    support@marvellous.com
                                </a>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Enrollment
