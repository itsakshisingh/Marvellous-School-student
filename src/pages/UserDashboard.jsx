import {
  Award,
  BookOpen,
  CheckCircle,
  ChevronRight,
  Clock,
  Eye,
  FileText,
  History,
  Loader,
  Play,
  Settings,
  Target,
  Timer,
  Trophy,
  Wallet,
  XCircle
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import AnswerKeyViewer from '../components/AnswerKeyViewer'
import { useAuth } from '../contexts/AuthContext'
import { API_BASE_URL } from '../config/api';


// Create a simple categories preview component
const CategoriesPreview = () => {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
  const { user } = useAuth()

  // Get token from multiple sources for reliability
  const token = user?.accessToken || user?.token || localStorage.getItem('accessToken')

  useEffect(() => {
    const fetchCategories = async () => {
      if (!token) {
        console.log('No token found for categories')
        setLoading(false)
        return
      }

      try {
        console.log('Fetching categories for student...')

        let response
        let data

        // Try multiple endpoints in order
        const endpoints = [
          '/categories/allowed-for-student',
          '/categories/student-allowed',
          '/categories/list',
          '/categories'
        ]

        for (const endpoint of endpoints) {
          try {
            console.log(`Trying endpoint: ${endpoint}`)
            response = await fetch(`${API_BASE_URL}${endpoint}`, {
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
              }
            })

            console.log(`Response status for ${endpoint}:`, response.status)

            if (response.ok) {
              data = await response.json()
              console.log(`Success with endpoint ${endpoint}:`, data)
              break
            } else if (response.status === 401) {
              console.log('Token expired, redirecting to login')
              navigate('/login')
              return
            }
          } catch (endpointError) {
            console.log(`Error with endpoint ${endpoint}:`, endpointError)
            continue
          }
        }

        if (data) {
          const categoriesArray = Array.isArray(data) ? data : (data.categories || data.data || [])
          setCategories(categoriesArray)
          console.log('Categories set:', categoriesArray.length, 'items')
        } else {
          console.error('All category endpoints failed')
          setCategories([])
        }
      } catch (err) {
        console.error('Error fetching categories:', err)
        setCategories([])
      } finally {
        setLoading(false)
      }
    }

    fetchCategories()
  }, [token, navigate])

  if (loading) {
    return (
      <div className="bg-white rounded-xl p-6 card-shadow">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            <div className="h-3 bg-gray-200 rounded"></div>
            <div className="h-3 bg-gray-200 rounded w-5/6"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl p-6 card-shadow">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Available Categories</h3>
        <button
          onClick={() => navigate('/student-categories')}
          className="text-blue-600 hover:text-blue-700 flex items-center space-x-1 text-sm"
        >
          <span>View All</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {categories.length === 0 ? (
        <div className="text-center py-4">
          <p className="text-gray-500">No categories available</p>
          <p className="text-xs text-gray-400 mt-1">Check console for debugging info</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {categories.slice(0, 4).map((category) => {
            console.log('Rendering category:', category)
            return (
              <div
                key={category._id || category.id || Math.random()}
                className="p-3 border border-gray-200 rounded-lg hover:border-blue-300 transition-colors cursor-pointer"
                onClick={() => navigate('/student-categories')}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 text-sm">{category.name || 'Unnamed Category'}</h4>
                    {category.description && (
                      <p className="text-xs text-gray-600 mt-1 truncate">{category.description}</p>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

const UserDashboard = () => {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [selectedQuiz, setSelectedQuiz] = useState(null)
  const [loading, setLoading] = useState(true)
  const [profileData, setProfileData] = useState(null)
  const [exams, setExams] = useState([])
  const [examHistory, setExamHistory] = useState([])
  const [answerKeys, setAnswerKeys] = useState({})
  const [walletBalance, setWalletBalance] = useState(0)
  const [showAnswerKeyModal, setShowAnswerKeyModal] = useState(false)
  const [selectedExam, setSelectedExam] = useState(null)
  const [analyticsData, setAnalyticsData] = useState(null)
  const [userRankData, setUserRankData] = useState(null)
  const [topUsersData, setTopUsersData] = useState([])
  const [dashboardSummary, setDashboardSummary] = useState(null)
  const [userStats, setUserStats] = useState([
    { title: 'Quizzes Completed', value: '0', change: 'Loading...', color: 'bg-blue-500', icon: BookOpen },
    { title: 'Average Score', value: '0%', change: 'Loading...', color: 'bg-green-500', icon: Target },
    { title: 'Best Rank', value: '-', change: 'Loading...', color: 'bg-purple-500', icon: Trophy },
    { title: 'Reward Points', value: '0', change: 'Loading...', color: 'bg-orange-500', icon: Wallet }
  ])

  // Fetch all dashboard data - only run once on mount
  useEffect(() => {
    const fetchDashboardData = async () => {
      // Get token from multiple sources for reliability
      const token = user?.accessToken || user?.token || localStorage.getItem('accessToken')
      
      console.log('UserDashboard - Token available:', !!token)
      
      if (!token) {
        console.log('No token found, redirecting to login')
        navigate('/login')
        return
      }

      try {
        setLoading(true)
        console.log('Starting dashboard data fetch...')

        // Fetch profile
        const profileRes = await fetch(`${API_BASE_URL}/auth/profile`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        if (profileRes.ok) {
          const profile = await profileRes.json()
          console.log('Profile fetched successfully:', profile?.name || profile?.email)
          setProfileData(profile)
        } else {
          console.error('Failed to fetch profile:', profileRes.status)
        }

        // Fetch published exams
        const examsRes = await fetch(`${API_BASE_URL}/exams/list`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        if (examsRes.ok) {
          const allExams = await examsRes.json()
          console.log('Fetched exams:', allExams)
          setExams(allExams)
        } else {
          console.error('Failed to fetch exams:', examsRes.status)
        }

        // Fetch exam history using the correct API endpoint
        const historyRes = await fetch(`${API_BASE_URL}/exam-attempts/history`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        if (historyRes.ok) {
          const history = await historyRes.json()
          console.log('Fetched exam history:', history)
          setExamHistory(history)

          // Fetch answer keys for attempted exams
          const submittedExams = history.filter(h => h.status === 'submitted')
          const answerKeyPromises = submittedExams.map(async (attempt) => {
            try {
              const examId = attempt.exam?._id || attempt.exam
              const res = await fetch(`${API_BASE_URL}/answer-key/${examId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
              })
              if (res.ok) {
                const data = await res.json()
                return { examId, data }
              } else if (res.status === 403) {
                // Not yet published
                return { examId, notYetPublished: true }
              }
              // For 404 or other errors, just return null
              return null
            } catch (err) {
              // Silently handle errors - answer key not available
              return null
            }
          })

          const answerKeyResults = await Promise.all(answerKeyPromises)
          const answerKeysMap = {}
          answerKeyResults.forEach(result => {
            if (result && result.examId) {
              answerKeysMap[result.examId] = result
            }
          })
          setAnswerKeys(answerKeysMap)
        }

        // Fetch wallet balance
        const walletRes = await fetch(`${API_BASE_URL}/wallet/balance`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        if (walletRes.ok) {
          const walletData = await walletRes.json()
          setWalletBalance(walletData.balance || 0)
        }

        // Fetch dashboard data from new API
        const dashboardRes = await fetch(`${API_BASE_URL}/students/dashboard`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        if (dashboardRes.ok) {
          const response = await dashboardRes.json()
          console.log('Fetched dashboard data:', response)
          // API returns { success: true, dashboard: {...} }
          if (response.success && response.dashboard) {
            setDashboardSummary(response.dashboard)
          }
        } else {
          console.error('Failed to fetch dashboard:', dashboardRes.status)
        }

      } catch (err) {
        console.error('Error fetching dashboard data:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [navigate]) // Only navigate in dependencies - it's stable and won't cause re-renders

  // Calculate stats - prioritize dashboard API, fallback to exam history
  useEffect(() => {
    // If dashboard API data is available, use it
    if (dashboardSummary) {
      // API Response: { totalAttempted, totalSubmitted, totalPurchased, totalScore, accuracy, rank }
      setUserStats([
        {
          title: 'Quizzes Completed',
          value: (dashboardSummary.totalSubmitted || 0).toString(),
          change: `${dashboardSummary.totalAttempted || 0} total attempts`,
          color: 'bg-blue-500',
          icon: BookOpen
        },
        {
          title: 'Average Score',
          value: `${dashboardSummary.accuracy || 0}%`,
          change: dashboardSummary.totalSubmitted > 0 ? 'Accuracy rate' : 'No exams completed',
          color: 'bg-green-500',
          icon: Target
        },
        {
          title: 'Current Rank',
          value: dashboardSummary.rank ? `#${dashboardSummary.rank}` : 'Not ranked',
          change: dashboardSummary.rank ? 'Your current rank' : 'Complete more quizzes',
          color: 'bg-purple-500',
          icon: Trophy
        },
        {
          title: 'Reward Points',
          value: (walletBalance || 0).toString(),
          change: 'Available balance',
          color: 'bg-orange-500',
          icon: Wallet
        }
      ])
    } else if (examHistory.length > 0) {
      // Fallback: Calculate from exam history
      const submittedExams = examHistory.filter(attempt => attempt.status === 'submitted')
      const completedCount = submittedExams.length

      // Calculate average score from submitted exams
      let avgScore = 0
      if (completedCount > 0) {
        const totalPercentage = submittedExams.reduce((sum, attempt) => {
          const percentage = attempt.totalMarks > 0
            ? (attempt.score / attempt.totalMarks) * 100
            : 0
          return sum + percentage
        }, 0)
        avgScore = (totalPercentage / completedCount).toFixed(1)
      }

      setUserStats([
        {
          title: 'Quizzes Completed',
          value: completedCount.toString(),
          change: `${examHistory.length} total attempts`,
          color: 'bg-blue-500',
          icon: BookOpen
        },
        {
          title: 'Average Score',
          value: `${avgScore}%`,
          change: completedCount > 0 ? 'From completed exams' : 'No exams completed',
          color: 'bg-green-500',
          icon: Target
        },
        {
          title: 'Current Rank',
          value: 'Not ranked',
          change: 'Complete more quizzes',
          color: 'bg-purple-500',
          icon: Trophy
        },
        {
          title: 'Reward Points',
          value: (walletBalance || 0).toString(),
          change: 'Available balance',
          color: 'bg-orange-500',
          icon: Wallet
        }
      ])
    } else {
      // No data available - show defaults
      setUserStats([
        {
          title: 'Quizzes Completed',
          value: '0',
          change: '0 total attempts',
          color: 'bg-blue-500',
          icon: BookOpen
        },
        {
          title: 'Average Score',
          value: '0%',
          change: 'No exams completed',
          color: 'bg-green-500',
          icon: Target
        },
        {
          title: 'Current Rank',
          value: 'Not ranked',
          change: 'Complete quizzes to get ranked',
          color: 'bg-purple-500',
          icon: Trophy
        },
        {
          title: 'Reward Points',
          value: (walletBalance || 0).toString(),
          change: 'Available balance',
          color: 'bg-orange-500',
          icon: Wallet
        }
      ])
    }
  }, [examHistory, dashboardSummary, walletBalance])

  // Calculate performance data for graphs from exam history
  // Handle multiple possible data structures from API
  const performanceData = examHistory.length > 0
    ? examHistory
      .filter(attempt => {
        // Check if exam is submitted
        const isSubmitted = attempt.status === 'submitted'
        // Check if we have score data in any format
        const hasScore = attempt.summary?.score || attempt.score ||
          (attempt.summary?.totalMarks && attempt.summary?.score !== undefined)
        return isSubmitted && hasScore
      })
      .slice(-6)
      .map((attempt) => {
        // Try multiple date sources
        const date = new Date(
          attempt.summary?.submittedAt ||
          attempt.submittedAt ||
          attempt.updatedAt ||
          Date.now()
        )

        // Try multiple score sources
        let percentage = 0
        if (attempt.summary?.score !== undefined && attempt.summary?.totalMarks) {
          percentage = (attempt.summary.score / attempt.summary.totalMarks) * 100
        } else if (attempt.score !== undefined && attempt.totalMarks) {
          percentage = (attempt.score / attempt.totalMarks) * 100
        } else if (attempt.summary?.accuracy !== undefined) {
          percentage = attempt.summary.accuracy
        }

        // Calculate average from all submitted exams
        const submittedExams = examHistory.filter(a => a.status === 'submitted')
        let avgPercentage = 0
        if (submittedExams.length > 0) {
          const totalPercentage = submittedExams.reduce((sum, a) => {
            let p = 0
            if (a.summary?.score !== undefined && a.summary?.totalMarks) {
              p = (a.summary.score / a.summary.totalMarks) * 100
            } else if (a.score !== undefined && a.totalMarks) {
              p = (a.score / a.totalMarks) * 100
            } else if (a.summary?.accuracy !== undefined) {
              p = a.summary.accuracy
            }
            return sum + p
          }, 0)
          avgPercentage = totalPercentage / submittedExams.length
        }

        return {
          date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          score: Math.round(percentage * 10) / 10,
          average: Math.round(avgPercentage * 10) / 10
        }
      })
    : []

  // Calculate subject-wise performance from exam history
  const subjectPerformance = examHistory.length > 0
    ? Object.values(
      examHistory
        .filter(attempt => {
          const isSubmitted = attempt.status === 'submitted'
          const hasExam = attempt.exam?.title || attempt.examTitle
          const hasScore = attempt.summary?.score || attempt.score || attempt.summary?.accuracy
          return isSubmitted && hasExam && hasScore
        })
        .reduce((acc, attempt) => {
          // Try multiple title sources
          const subject = attempt.exam?.title || attempt.examTitle || 'Unknown'

          // Try multiple score sources
          let percentage = 0
          if (attempt.summary?.score !== undefined && attempt.summary?.totalMarks) {
            percentage = (attempt.summary.score / attempt.summary.totalMarks) * 100
          } else if (attempt.score !== undefined && attempt.totalMarks) {
            percentage = (attempt.score / attempt.totalMarks) * 100
          } else if (attempt.summary?.accuracy !== undefined) {
            percentage = attempt.summary.accuracy
          }

          if (!acc[subject]) {
            acc[subject] = { subject, total: 0, count: 0 }
          }
          acc[subject].total += percentage
          acc[subject].count += 1
          return acc
        }, {})
    ).map(item => ({
      subject: item.subject.length > 15 ? item.subject.substring(0, 15) + '...' : item.subject,
      average: Math.round(item.total / item.count)
    })).slice(0, 6)
    : []

  console.log('=== GRAPH DEBUG INFO ===')
  console.log('Exam History Length:', examHistory.length)
  console.log('Exam History Sample:', examHistory[0])
  console.log('Performance Data:', performanceData)
  console.log('Subject Performance:', subjectPerformance)
  console.log('========================')

  const handleStartExam = async (exam) => {
    try {
      // Check if exam is already attempted
      const statusRes = await fetch(`${API_BASE_URL}/exam/status/${exam._id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (statusRes.ok) {
        const attempt = await statusRes.json()
        if (attempt && attempt.status === 'started') {
          // Resume exam
          navigate(`/take-quiz/${exam._id}`)
          return
        }
      }

      // Start new exam
      const startRes = await fetch(`${API_BASE_URL}/exam-attempts/start/${exam._id}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (startRes.ok) {
        navigate(`/take-quiz/${exam._id}`)
      } else {
        const errorData = await startRes.json();
        if (errorData.message === 'Maximum attempts reached') {
          alert('❌ Maximum attempts reached. You have used all your attempts for this quiz.');
        } else {
          alert(errorData.message || 'Failed to start exam');
        }
      }
    } catch (err) {
      console.error('Error starting exam:', err)
      alert('Error starting exam')
    }
  }

  const handleViewAnswerKey = (exam) => {
    setSelectedExam(exam)
    setShowAnswerKeyModal(true)
  }

  const QuizModal = ({ quiz, onClose, onStart }) => {
    if (!quiz) return null

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl max-w-lg w-full">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-gray-900">{quiz.title}</h3>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                <XCircle className="w-6 h-6" />
              </button>
            </div>
          </div>

          <div className="p-6 space-y-4">
            <p className="text-gray-600">{quiz.description || 'No description available'}</p>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Subject:</span>
                <span className="font-medium">{quiz.subject?.name || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Questions:</span>
                <span className="font-medium">{quiz.questions?.length || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Duration:</span>
                <span className="font-medium">{quiz.duration || 0} min</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Fee:</span>
                <span className="font-medium">₹{quiz.fee || 0}</span>
              </div>
            </div>

            <div className="flex space-x-3 pt-4">
              <button
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => onStart(quiz)}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
              >
                <Play className="w-4 h-4" />
                <span>Start Exam</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader className="w-10 h-10 animate-spin text-blue-600" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Active Exam Alert */}
      {examHistory.some(attempt => attempt.status === 'started') && (
        <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                <Timer className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold">Active Exam in Progress!</h3>
                <p className="text-orange-100">
                  You have {examHistory.filter(attempt => attempt.status === 'started').length} exam(s) in progress
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                const activeExam = examHistory.find(attempt => attempt.status === 'started')
                if (activeExam) {
                  navigate(`/take-quiz/${activeExam.exam?._id || activeExam.exam}`)
                }
              }}
              className="px-6 py-3 bg-white text-orange-600 rounded-lg font-semibold hover:bg-orange-50 transition-colors flex items-center space-x-2"
            >
              <Play className="w-5 h-5" />
              <span>Continue Exam</span>
            </button>
          </div>
        </div>
      )}

      {/* Welcome Hero Banner */}
      <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 rounded-2xl p-6 text-white shadow-md flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/20 text-white mb-2">
            Student Portal
            {profileData?.className ? ` • ${profileData.className}` : ''}
            {profileData?.schoolName ? ` • ${profileData.schoolName}` : ''}
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold">
            Welcome back, {profileData?.name || user?.name || 'Student'}!
          </h1>
          <p className="text-sm text-white/85 mt-1">
            Ready to take on new challenges, track your rank, and improve your scores?
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="px-4 py-2.5 rounded-xl bg-white/15 backdrop-blur-sm text-center min-w-[96px]">
            <div className="text-xl font-bold">
              {dashboardSummary?.totalAttempts || analyticsData?.totalAttempts || examHistory.length}
            </div>
            <div className="text-[11px] text-white/80">Attempts</div>
          </div>
          <div className="px-4 py-2.5 rounded-xl bg-white/15 backdrop-blur-sm text-center min-w-[96px]">
            <div className="text-xl font-bold">
              {dashboardSummary?.rewardPoints || analyticsData?.rewardPoints || walletBalance}
            </div>
            <div className="text-[11px] text-white/80">Points</div>
          </div>
          <button
            onClick={() => navigate('/browse-quizzes')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-indigo-700 hover:bg-indigo-50 text-sm font-semibold shadow-sm transition-colors"
          >
            <Play className="w-4 h-4" />
            Browse Quizzes
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {userStats.map((stat, index) => {
          const Icon = stat.icon
          const targetRoutes = ['/my-results', '/my-results', '/my-results', '/reward-wallet']
          return (
            <button
              key={index}
              type="button"
              onClick={() => navigate(targetRoutes[index] || '/dashboard')}
              className="text-left bg-white rounded-2xl border border-gray-200 p-5 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all duration-200 flex items-center justify-between"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">{stat.title}</p>
                <p className="text-2xl sm:text-3xl font-bold text-gray-900 mt-1">{stat.value}</p>
                <p className="text-xs text-emerald-600 font-medium mt-1">{stat.change}</p>
              </div>
              <div className={`${stat.color} w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
            </button>
          )
        })}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900">Quick Actions</h2>
          <span className="text-xs text-gray-400">Shortcuts to your daily tools</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            onClick={() => navigate('/browse-quizzes')}
            className="group p-4 bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-xl hover:shadow-md hover:border-blue-300 transition-all text-left"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <BookOpen className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-gray-900 text-sm">Browse Quizzes</h3>
            <p className="text-xs text-gray-600 mt-0.5">Find new live &amp; practice quizzes</p>
          </button>

          <button
            onClick={() => navigate('/my-results')}
            className="group p-4 bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-100 rounded-xl hover:shadow-md hover:border-indigo-300 transition-all text-left"
          >
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <Target className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-gray-900 text-sm">My Results</h3>
            <p className="text-xs text-gray-600 mt-0.5">View scores, rank &amp; analysis</p>
          </button>

          <button
            onClick={() => navigate('/student-learning-resources')}
            className="group p-4 bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-100 rounded-xl hover:shadow-md hover:border-emerald-300 transition-all text-left"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <FileText className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-gray-900 text-sm">Learning Resources</h3>
            <p className="text-xs text-gray-600 mt-0.5">Study notes, PDFs &amp; materials</p>
          </button>

          <button
            onClick={() => navigate('/reward-wallet')}
            className="group p-4 bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-100 rounded-xl hover:shadow-md hover:border-amber-300 transition-all text-left"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
              <Wallet className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-gray-900 text-sm">Wallet &amp; Transactions</h3>
            <p className="text-xs text-gray-600 mt-0.5">Check rewards &amp; payments</p>
          </button>
        </div>
      </div>

      {/* Available Exams & Recent Attempts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Available Exams */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-blue-600" />
              <h3 className="text-base font-bold text-gray-900">Available Exams</h3>
            </div>
            <button
              onClick={() => navigate('/browse-quizzes')}
              className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1"
            >
              View All <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {exams.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-8 text-center">
              <BookOpen className="w-9 h-9 text-gray-300 mb-2" />
              <p className="text-sm text-gray-500">No quizzes available right now.</p>
              <button
                onClick={() => navigate('/browse-quizzes')}
                className="mt-2 text-xs font-semibold text-blue-600 hover:underline"
              >
                Explore Quizzes →
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {exams.slice(0, 4).map((exam) => (
                <div
                  key={exam._id}
                  className="p-3.5 rounded-xl border border-gray-100 bg-gray-50/70 hover:bg-blue-50/40 hover:border-blue-200 transition-all flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{exam.title}</p>
                    <p className="text-xs text-gray-500 mt-0.5 truncate">
                      {exam.subject?.name || exam.category?.name || 'General'} • {exam.duration || 0} min • {exam.fee > 0 ? `₹${exam.fee}` : 'Free'}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedQuiz(exam)}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 flex-shrink-0"
                  >
                    Start
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Exam History */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <History className="w-5 h-5 text-purple-600" />
              <h3 className="text-base font-bold text-gray-900">Recent Attempts</h3>
            </div>
            <button
              onClick={() => navigate('/my-results')}
              className="text-xs font-semibold text-purple-600 hover:underline flex items-center gap-1"
            >
              All Results <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {examHistory.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-8 text-center">
              <Trophy className="w-9 h-9 text-gray-300 mb-2" />
              <p className="text-sm text-gray-500">You haven&apos;t attempted any quiz yet.</p>
              <p className="text-xs text-gray-400 mt-1">Start a quiz to see your scores here.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {examHistory.slice(0, 4).map((attempt, idx) => {
                const isSubmitted = attempt.status === 'submitted' || attempt.status === 'completed'
                const scoreVal = attempt.summary?.score ?? attempt.score
                const totalVal = attempt.summary?.totalMarks ?? attempt.totalMarks
                return (
                  <div
                    key={attempt._id || idx}
                    className="p-3.5 rounded-xl border border-gray-100 bg-gray-50/70 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">
                        {attempt.exam?.title || attempt.examTitle || 'Exam'}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {attempt.createdAt ? new Date(attempt.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {scoreVal !== undefined && totalVal ? (
                        <span className="text-xs font-bold text-gray-800">
                          {scoreVal}/{totalVal}
                        </span>
                      ) : null}
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize ${
                          isSubmitted ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {attempt.status || 'completed'}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Performance Charts - COMMENTED OUT */}
      {/*
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 card-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Performance Trends</h3>
          {performanceData.length === 0 ? (
            <div className="h-64 flex items-center justify-center">
              <div className="text-center">
                <Trophy className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No exam data available</p>
                <p className="text-sm text-gray-400 mt-1">Complete exams to see your performance trends</p>
              </div>
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={performanceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 12 }}
                    angle={-45}
                    textAnchor="end"
                    height={60}
                    stroke="#9ca3af"
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fontSize: 12 }}
                    label={{ value: 'Score (%)', angle: -90, position: 'insideLeft' }}
                    stroke="#9ca3af"
                  />
                  <Tooltip
                    formatter={(value) => `${value}%`}
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="#3B82F6"
                    strokeWidth={3}
                    name="Your Score"
                    dot={{ fill: '#3B82F6', r: 5 }}
                    activeDot={{ r: 7 }}
                    animationDuration={1500}
                    animationEasing="ease-in-out"
                  />
                  <Line
                    type="monotone"
                    dataKey="average"
                    stroke="#10B981"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    name="Average"
                    dot={{ fill: '#10B981', r: 4 }}
                    activeDot={{ r: 6 }}
                    animationDuration={1500}
                    animationEasing="ease-in-out"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="flex items-center justify-center space-x-6 mt-4">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-blue-500"></div>
              <span className="text-xs text-gray-600">Your Score</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span className="text-xs text-gray-600">Average</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 card-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Subject Performance</h3>
          {subjectPerformance.length === 0 ? (
            <div className="h-64 flex items-center justify-center">
              <div className="text-center">
                <Target className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No subject data available</p>
                <p className="text-sm text-gray-400 mt-1">Complete exams to see subject-wise performance</p>
              </div>
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={subjectPerformance}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis
                    dataKey="subject"
                    tick={{ fontSize: 11 }}
                    angle={-45}
                    textAnchor="end"
                    height={80}
                    stroke="#9ca3af"
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fontSize: 12 }}
                    label={{ value: 'Average (%)', angle: -90, position: 'insideLeft' }}
                    stroke="#9ca3af"
                  />
                  <Tooltip
                    formatter={(value) => `${value}%`}
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }}
                  />
                  <Bar
                    dataKey="average"
                    fill="#8b5cf6"
                    radius={[8, 8, 0, 0]}
                    animationDuration={1500}
                    animationEasing="ease-in-out"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
      */}

      {/* Exam Types & Pricing Info - COMMENTED OUT */}
      {/*
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Available Exam Types</h3>
            <p className="text-gray-600">Choose from free practice tests or premium exams</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-900">Free Exams</h4>
                <p className="text-sm text-gray-600">Practice tests at no cost</p>
              </div>
            </div>
            <div className="text-sm space-y-1">
              <div className="flex justify-between">
                <span className="text-gray-600">Available:</span>
                <span className="font-medium text-green-600">
                  {exams.filter(exam => !exam.fee || exam.fee === 0).length} exams
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Rewards:</span>
                <span className="font-medium">Basic points</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <Award className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-900">Premium Exams</h4>
                <p className="text-sm text-gray-600">Paid exams with higher rewards</p>
              </div>
            </div>
            <div className="text-sm space-y-1">
              <div className="flex justify-between">
                <span className="text-gray-600">Available:</span>
                <span className="font-medium text-blue-600">
                  {exams.filter(exam => exam.fee && exam.fee > 0).length} exams
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Rewards:</span>
                <span className="font-medium">Premium points</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      */}

      {/* Categories Preview - COMMENTED OUT */}
      {/* <CategoriesPreview /> */}

      {/* Available Quizzes - COMMENTED OUT */}
      {/*
      <div className="bg-white rounded-xl p-6 card-shadow">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Available Exams</h2>
          <button
            onClick={() => navigate('/browse-quizzes')}
            className="text-blue-600 hover:text-blue-700 flex items-center space-x-1"
          >
            <span>View All</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {exams.length === 0 ? (
          <div className="text-center py-12">
            <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No exams available</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {exams.slice(0, 4).map((exam) => {
              // Check if student has submitted this exam
              const hasSubmitted = examHistory.some(
                attempt => {
                  const attemptExamId = attempt.exam?._id || attempt.exam;
                  const isMatch = attemptExamId === exam._id;
                  const isSubmitted = attempt.status === 'submitted';
                  console.log(`Checking exam ${exam.title}: attemptExamId=${attemptExamId}, examId=${exam._id}, isMatch=${isMatch}, status=${attempt.status}, isSubmitted=${isSubmitted}`);
                  return isMatch && isSubmitted;
                }
              );

              console.log(`Exam ${exam.title} hasSubmitted:`, hasSubmitted);

              return (
                <div key={exam._id} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-medium text-gray-900">{exam.title}</h3>
                      <p className="text-sm text-gray-600">{exam.subject?.name || 'General'}</p>
                    </div>
                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {exam.status || 'Published'}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-3 text-xs text-gray-600 mb-4">
                    <div className="flex items-center space-x-1">
                      <BookOpen className="w-3 h-3" />
                      <span>{exam.questions?.length || 0} Qs</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Timer className="w-3 h-3" />
                      <span>{exam.duration || 0}m</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Award className="w-3 h-3" />
                      <span>₹{exam.fee || 0}</span>
                    </div>
                  </div>

                  <div className="flex space-x-2">
                    {hasSubmitted ? (
                      <button
                        disabled
                        className="flex-1 px-3 py-2 bg-gray-400 text-white rounded-lg cursor-not-allowed text-sm flex items-center justify-center space-x-1"
                      >
                        <CheckCircle className="w-4 h-4" />
                        <span>Already Attempted</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => setSelectedQuiz(exam)}
                        className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm flex items-center justify-center space-x-1"
                      >
                        <Play className="w-4 h-4" />
                        <span>Start Exam</span>
                      </button>
                    )}
                    <button
                      onClick={() => navigate(`/exam-details/${exam._id}`)}
                      className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      <Eye className="w-4 h-4 text-gray-600" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      */}

      {/* Recent Results - COMMENTED OUT */}
      {/*
      <div className="bg-white rounded-xl p-6 card-shadow">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Recent Exam Attempts</h2>
          <button 
            onClick={() => navigate('/exam-history')}
            className="text-blue-600 hover:text-blue-700 flex items-center space-x-1"
          >
            <span>View All</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {examHistory.length === 0 ? (
          <div className="text-center py-12">
            <History className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No exam attempts yet</p>
            <p className="text-sm text-gray-400 mt-2">Start taking exams to see your history</p>
          </div>
        ) : (
          <div className="space-y-3">
            {examHistory.slice(0, 4).map((attempt, index) => {
              const examId = attempt.exam?._id || attempt.exam
              const answerKey = answerKeys[examId]
              
              return (
                <div key={index} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-center space-x-3 flex-1">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      attempt.status === 'submitted' ? 'bg-green-100' : 'bg-blue-100'
                    }`}>
                      {attempt.status === 'submitted' ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : (
                        <Clock className="w-5 h-5 text-blue-600" />
                      )}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{attempt.exam?.title || 'Exam'}</h4>
                      <p className="text-sm text-gray-600">
                        {attempt.status === 'submitted' 
                          ? `Submitted on ${new Date(attempt.submittedAt || attempt.updatedAt).toLocaleDateString()}`
                          : 'In Progress'}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <div className="text-right">
                      <div className={`text-lg font-bold ${
                        attempt.status === 'submitted' ? 'text-green-600' : 'text-blue-600'
                      }`}>
                        {attempt.status === 'submitted' ? `${attempt.score || 0}%` : 'Active'}
                      </div>
                      <div className="text-sm text-gray-500">
                        {attempt.answers?.length || 0} answered
                      </div>
                    </div>
                    
                    {attempt.status === 'submitted' && (
                      <div className="flex space-x-2">
                        <button
                          onClick={() => navigate('/my-results')}
                          className="px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm flex items-center space-x-1"
                        >
                          <Eye className="w-4 h-4" />
                          <span>View Results</span>
                        </button>
                        
                        {answerKey && (
                          <div>
                            {answerKey.notYetPublished ? (
                              <div className="text-xs text-gray-500 text-center">
                                <FileText className="w-4 h-4 mx-auto mb-1 text-gray-400" />
                                <div>Available Later</div>
                              </div>
                            ) : answerKey.data ? (
                              <button
                                onClick={() => handleViewAnswerKey(attempt.exam)}
                                className="px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm flex items-center space-x-1"
                              >
                                <Eye className="w-4 h-4" />
                                <span>Answer Key</span>
                              </button>
                            ) : null}
                          </div>
                        )}
                      </div>
                    )}

                    {attempt.status === 'started' && (
                      <button
                        onClick={() => navigate(`/take-quiz/${attempt.exam?._id || attempt.exam}`)}
                        className="px-3 py-1.5 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors text-sm flex items-center space-x-1"
                      >
                        <Play className="w-4 h-4" />
                        <span>Continue</span>
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
      */}

      {/* Profile & Settings Section - COMMENTED OUT */}
      {/*
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 card-shadow">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Profile & Settings</h3>
            <button
              onClick={() => navigate('/profile')}
              className="text-blue-600 hover:text-blue-700"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
          <div className="space-y-3">
            <button
              onClick={() => navigate('/profile')}
              className="w-full text-left p-3 rounded-lg hover:bg-gray-50 transition-colors flex items-center space-x-3"
            >
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-blue-600 text-sm font-semibold">
                  {profileData?.name?.charAt(0) || 'U'}
                </span>
              </div>
              <div>
                <div className="font-medium text-gray-900">Manage Profile</div>
                <div className="text-sm text-gray-500">Update personal information</div>
              </div>
            </button>
            
            <button
              onClick={() => navigate('/settings')}
              className="w-full text-left p-3 rounded-lg hover:bg-gray-50 transition-colors flex items-center space-x-3"
            >
              <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                <Settings className="w-4 h-4 text-gray-600" />
              </div>
              <div>
                <div className="font-medium text-gray-900">Settings</div>
                <div className="text-sm text-gray-500">Preferences & notifications</div>
              </div>
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 card-shadow">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Quick Stats</h3>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Success Rate</span>
              <span className="font-semibold text-green-600">
                {(dashboardSummary?.successRate || analyticsData?.successRate)
                  ? `${dashboardSummary?.successRate || analyticsData?.successRate}%`
                  : '0%'
                }
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Current Rank</span>
              <span className="font-semibold text-purple-600">
                {(userRankData?.rank || dashboardSummary?.currentRank || analyticsData?.currentRank) 
                  ? `#${userRankData?.rank || dashboardSummary?.currentRank || analyticsData?.currentRank}` 
                  : 'Not ranked yet'
                }
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Completed Exams</span>
              <span className="font-semibold text-blue-600">
                {dashboardSummary?.completedExams || analyticsData?.completedExams || 0}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Quiz Modal */}
      {selectedQuiz && (
        <QuizModal
          quiz={selectedQuiz}
          onClose={() => setSelectedQuiz(null)}
          onStart={(exam) => {
            setSelectedQuiz(null)
            handleStartExam(exam)
          }}
        />
      )}

      {/* Answer Key Modal */}      {/* Answer Key Modal */}
      {
        showAnswerKeyModal && selectedExam && (
          <AnswerKeyViewer
            examId={selectedExam._id || selectedExam}
            examTitle={selectedExam.title || 'Exam'}
            onClose={() => {
              setShowAnswerKeyModal(false)
              setSelectedExam(null)
            }}
          />
        )
      }
    </div >
  )
}

export default UserDashboard