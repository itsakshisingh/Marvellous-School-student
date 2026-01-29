import {
  AlertCircle,
  Award,
  BookOpen,
  Calendar,
  Clock,
  Eye,
  FileText,
  Plus,
  RefreshCw,
  TrendingUp,
  Upload,
  Users
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Area, AreaChart, CartesianGrid, Cell, Line, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useAuth } from '../contexts/AuthContext'

const TeacherDashboard = () => {
  const navigate = useNavigate()
  const { user } = useAuth()

  // State for dynamic data
  const [stats, setStats] = useState([])
  const [performanceData, setPerformanceData] = useState([])
  const [quizTypeData, setQuizTypeData] = useState([])
  const [recentQuizzes, setRecentQuizzes] = useState([])
  const [upcomingExams, setUpcomingExams] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [refreshing, setRefreshing] = useState(false)

  // API base URL
  const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://a2.onetradebot.com/api'

  // Fetch dashboard data
  const fetchDashboardData = async () => {
    try {
      setError(null)
      const token = localStorage.getItem('accessToken')

      if (!token) {
        setError('No authentication token found')
        return
      }

      // Get current user ID from token
      let currentUserId = null
      try {
        const payload = JSON.parse(atob(token.split('.')[1]))
        currentUserId = payload.id
      } catch (e) {
        console.error('Failed to decode token:', e)
      }

      // Fetch my quizzes
      let myQuizzesCount = 0
      let recentQuizzesList = []
      let upcomingExamsList = []
      try {
        const quizzesRes = await fetch(`${API_BASE_URL}/exams/list`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        if (quizzesRes.ok) {
          const quizzes = await quizzesRes.json()
          // Filter exams created by current user
          const myQuizzes = quizzes.filter(exam =>
            exam.createdBy === currentUserId || exam.createdBy?._id === currentUserId
          )
          myQuizzesCount = myQuizzes.length

          // Get recent quizzes (last 5)
          recentQuizzesList = myQuizzes
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 5)

          // Get upcoming scheduled exams
          const now = new Date()
          upcomingExamsList = myQuizzes
            .filter(exam => exam.startTime && new Date(exam.startTime) > now)
            .sort((a, b) => new Date(a.startTime) - new Date(b.startTime))
            .slice(0, 5)
        }
      } catch (err) {
        console.error('Error fetching quizzes:', err)
      }

      // Fetch questions count
      let questionsCount = 0
      try {
        const questionsRes = await fetch(`${API_BASE_URL}/questions/filter`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        if (questionsRes.ok) {
          const questions = await questionsRes.json()
          // Filter questions created by current user
          const myQuestions = questions.filter(q =>
            q.createdBy === currentUserId || q.createdBy?._id === currentUserId
          )
          questionsCount = myQuestions.length
        }
      } catch (err) {
        console.error('Error fetching questions:', err)
      }

      // Fetch exam attempts history for stats
      let totalStudents = 0
      let averageScore = 0
      let pendingReview = 0
      try {
        // Fetch exam results for teacher's exams
        const attemptsRes = await fetch(`${API_BASE_URL}/exam-attempts/teacher-stats`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        if (attemptsRes.ok) {
          const statsData = await attemptsRes.json()
          totalStudents = statsData.totalStudents || 0
          averageScore = statsData.averageScore || 0
          pendingReview = statsData.pendingReview || 0
        }
      } catch (err) {
        console.error('Error fetching teacher stats:', err)
        // Fallback: try to calculate from exam list
      }

      // Calculate this week's new quizzes
      const oneWeekAgo = new Date()
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)
      const thisWeekQuizzes = recentQuizzesList.filter(q =>
        new Date(q.createdAt) > oneWeekAgo
      ).length

      // Set stats with real data
      setStats([
        {
          title: 'My Quizzes',
          value: myQuizzesCount.toString(),
          change: `+${thisWeekQuizzes} this week`,
          icon: FileText,
          color: 'bg-blue-500'
        },
        {
          title: 'Total Questions',
          value: questionsCount.toString(),
          change: 'Created by you',
          icon: Users,
          color: 'bg-green-500'
        },
        {
          title: 'Pending Review',
          value: pendingReview.toString(),
          change: `${pendingReview > 0 ? pendingReview + ' need attention' : 'All reviewed'}`,
          icon: Clock,
          color: 'bg-yellow-500'
        },
        {
          title: 'Average Score',
          value: averageScore > 0 ? `${averageScore.toFixed(1)}%` : '0%',
          change: averageScore > 70 ? 'Good performance' : 'Needs improvement',
          icon: Award,
          color: 'bg-purple-500'
        }
      ])

      // Set recent quizzes and upcoming exams
      setRecentQuizzes(recentQuizzesList)
      setUpcomingExams(upcomingExamsList)

    } catch (err) {
      console.error('Error:', err)
      setError(err.message)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  // Refresh dashboard data
  const handleRefresh = () => {
    setRefreshing(true)
    fetchDashboardData()
  }

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown date'
    try {
      const date = new Date(dateString)
      const now = new Date()
      const diffTime = Math.abs(now - date)
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

      if (diffDays === 1) return 'Today'
      if (diffDays === 2) return 'Yesterday'
      if (diffDays <= 7) return `${diffDays} days ago`
      if (diffDays <= 30) return `${Math.ceil(diffDays / 7)} weeks ago`
      return `${Math.ceil(diffDays / 30)} months ago`
    } catch (error) {
      return 'Invalid date'
    }
  }

  // Initial data fetch
  useEffect(() => {
    const token = localStorage.getItem('accessToken')
    if (token) {
      fetchDashboardData()
    }
  }, [])

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800'
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      case 'completed': return 'bg-blue-100 text-blue-800'
      case 'draft': return 'bg-gray-100 text-gray-800'
      case 'archived': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  // Loading state
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center py-12">
          <RefreshCw className="w-8 h-8 animate-spin text-blue-600" />
          <span className="ml-3 text-lg text-gray-600">Loading dashboard...</span>
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="space-y-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <div className="flex items-center">
            <AlertCircle className="w-6 h-6 text-red-600" />
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error Loading Dashboard</h3>
              <p className="mt-1 text-sm text-red-700">{error}</p>
              <button
                onClick={handleRefresh}
                className="mt-3 text-sm bg-red-100 text-red-800 px-3 py-1 rounded hover:bg-red-200 transition-colors"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back, {user?.name || user?.username || 'Teacher'}!
          </h1>
          <p className="text-gray-600 mt-1">Create engaging quizzes and track student performance.</p>
        </div>
        <div className="flex items-center space-x-3 mt-4 sm:mt-0">
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <button
            onClick={() => navigate('/create-quiz')}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Create Quiz</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <div key={index} className="bg-white rounded-xl p-6 card-shadow hover:card-shadow-lg transition-all duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                  <p className="text-sm text-green-600 mt-1">{stat.change}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Recent Quizzes and Upcoming Exams - COMMENTED OUT */}
      {/*
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 card-shadow">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Recent Quizzes</h3>
            <button
              onClick={() => navigate('/my-quizzes')}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              View All
            </button>
          </div>
          <div className="space-y-4">
            {recentQuizzes.length > 0 ? (
              recentQuizzes.map((quiz) => (
                <div key={quiz._id || quiz.id} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 mb-1">{quiz.title || 'Untitled Quiz'}</h4>
                      <p className="text-sm text-gray-600">{quiz.subject?.name || quiz.subject || 'No Subject'}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(quiz.status)}`}>
                      {quiz.status || 'Unknown'}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <p className="text-lg font-semibold text-gray-900">{quiz.participants || 0}</p>
                      <p className="text-xs text-gray-500">Participants</p>
                    </div>
                    <div>
                      <p className="text-lg font-semibold text-gray-900">{quiz.avgScore ? `${quiz.avgScore}%` : 'N/A'}</p>
                      <p className="text-xs text-gray-500">Avg Score</p>
                    </div>
                    <div>
                      <button
                        onClick={() => navigate(`/quiz/${quiz._id || quiz.id}/results`)}
                        className="text-blue-600 hover:text-blue-700"
                      >
                        <Eye className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                  <div className="mt-2 text-xs text-gray-500">
                    Created {formatDate(quiz.createdAt)}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No recent quizzes found</p>
                <p className="text-sm">Start creating quizzes to see them here</p>
                <button
                  onClick={() => navigate('/create-quiz')}
                  className="mt-3 text-blue-600 hover:text-blue-700 text-sm font-medium"
                >
                  Create Your First Quiz
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 card-shadow">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Upcoming Exams</h3>
            <button
              onClick={() => navigate('/schedule-exam')}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              Schedule New
            </button>
          </div>
          <div className="space-y-4">
            {upcomingExams.length > 0 ? (
              upcomingExams.map((exam) => (
                <div key={exam._id || exam.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Calendar className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{exam.title || 'Untitled Exam'}</p>
                      <p className="text-sm text-gray-600">
                        {exam.scheduledDate ? new Date(exam.scheduledDate).toLocaleDateString() : 'Date TBD'} at {exam.scheduledTime || 'Time TBD'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900">{exam.enrolledStudents || 0}</p>
                    <p className="text-sm text-gray-600">students</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No upcoming exams scheduled</p>
                <p className="text-sm">Schedule exams to keep track of them here</p>
                <button
                  onClick={() => navigate('/schedule-exam')}
                  className="mt-3 text-blue-600 hover:text-blue-700 text-sm font-medium"
                >
                  Schedule First Exam
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      */}

      {/* Quick Actions */}
      <div className="bg-white rounded-xl p-6 card-shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button
            onClick={() => navigate('/create-quiz')}
            className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors"
          >
            <Plus className="w-8 h-8 text-blue-600 mb-2" />
            <span className="text-sm font-medium text-gray-900">Create Quiz</span>
          </button>
          <button
            onClick={() => navigate('/questions')}
            className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-green-300 hover:bg-green-50 transition-colors"
          >
            <BookOpen className="w-8 h-8 text-green-600 mb-2" />
            <span className="text-sm font-medium text-gray-900">Add Questions</span>
          </button>
          <button
            onClick={() => navigate('/answer-keys')}
            className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-orange-300 hover:bg-orange-50 transition-colors"
          >
            <Upload className="w-8 h-8 text-orange-600 mb-2" />
            <span className="text-sm font-medium text-gray-900">Answer Keys</span>
          </button>
          <button
            onClick={() => navigate('/exam-results')}
            className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-yellow-300 hover:bg-yellow-50 transition-colors"
          >
            <TrendingUp className="w-8 h-8 text-yellow-600 mb-2" />
            <span className="text-sm font-medium text-gray-900">Exams Results</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default TeacherDashboard