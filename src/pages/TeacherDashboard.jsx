import {
  AlertCircle,
  Award,
  BookOpen,
  Calendar,
  Clock,
  CreditCard,
  DollarSign,
  Eye,
  FileText,
  GraduationCap,
  Layers,
  Plus,
  RefreshCw,
  TrendingUp,
  Upload,
  UserCheck,
  UserPlus,
  Users,
  Trash2,
  Check
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Area, AreaChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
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

  // Modal states
  const [showTeacherModal, setShowTeacherModal] = useState(false)
  const [showStudentModal, setShowStudentModal] = useState(false)
  const [showParentModal, setShowParentModal] = useState(false)
  const [modalLoading, setModalLoading] = useState(false)
  const [modalError, setModalError] = useState('')
  const [modalSuccess, setModalSuccess] = useState('')

  // Students list for parent-student association
  const [studentsList, setStudentsList] = useState([])
  const [loadingStudents, setLoadingStudents] = useState(false)



  // Dashboard counts from API
  const [dashboardCounts, setDashboardCounts] = useState({
    teachers: 0,
    students: 0,
    parents: 0,
    categories: 0,
    batches: 0,
    levels: 0,
    classes: 0
  })

  // API base URL
  const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://marv.bhoomi.cloud/api'

  // Form data states
  const [teacherForm, setTeacherForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    dob: '',
    gender: '',
    address: '',
    city: '',
    state: '',
    country: ''
  })

  const [studentForm, setStudentForm] = useState({
    name: '',
    email: '',
    password: '',
    username: '',
    gender: '',
    dob: '',
    fatherName: '',
    className: '',
    schoolName: '',
    phone: '',
    billingAddress: '',
    competitionLevel: '',
    chooseLevel: '',
    chooseTerm: '',
    photo: null
  })

  const [parentForm, setParentForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    childId: '',
    occupation: '',
    address: ''
  })

  // Analytics data state
  const [analyticsData, setAnalyticsData] = useState({
    revenueGraph: [],
    courseDistribution: [],
    transactions: [],
    upcomingEvents: []
  })

  // Secondary Analytics data state (Exam Attendance & Recent Results)
  const [secondaryAnalytics, setSecondaryAnalytics] = useState({
    examAttendance: [],
    recentResults: []
  })

  // TODO state
  const [todos, setTodos] = useState([])
  const [showTodoModal, setShowTodoModal] = useState(false)
  const [todoForm, setTodoForm] = useState({
    title: '',
    priority: 'Normal',
    reminderTime: ''
  })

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

      // Fetch Teachers Count
      let teachersCount = 0
      try {
        const teachersRes = await fetch(`${API_BASE_URL}/teacher/sub-teachers`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        if (teachersRes.ok) {
          const teachersData = await teachersRes.json()
          teachersCount = teachersData.count || teachersData.subTeachers?.length || 0
        }
      } catch (err) {
        console.error('Error fetching teachers count:', err)
      }

      // Fetch Students Count
      let studentsCount = 0
      try {
        const studentsRes = await fetch(`${API_BASE_URL}/teacher/students`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        if (studentsRes.ok) {
          const studentsData = await studentsRes.json()
          console.log('Students API Response:', studentsData)
          studentsCount = Array.isArray(studentsData) ? studentsData.length :
            studentsData.students?.length ||
            studentsData.data?.length ||
            studentsData.count || 0
        }
      } catch (err) {
        console.error('Error fetching students count:', err)
      }

      // Fetch Parents Count
      let parentsCount = 0
      try {
        const parentsRes = await fetch(`${API_BASE_URL}/teacher/parents`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        if (parentsRes.ok) {
          const parentsData = await parentsRes.json()
          console.log('Parents API Response:', parentsData)
          parentsCount = Array.isArray(parentsData) ? parentsData.length :
            parentsData.parents?.length ||
            parentsData.data?.length ||
            parentsData.count || 0
        }
      } catch (err) {
        console.error('Error fetching parents count:', err)
      }

      // Fetch Categories Count
      let categoriesCount = 0
      try {
        const categoriesRes = await fetch(`${API_BASE_URL}/categories/list`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        if (categoriesRes.ok) {
          const categoriesData = await categoriesRes.json()
          console.log('Categories API Response:', categoriesData)
          categoriesCount = Array.isArray(categoriesData) ? categoriesData.length :
            categoriesData.categories?.length ||
            categoriesData.data?.length ||
            categoriesData.count || 0
        }
      } catch (err) {
        console.error('Error fetching categories count:', err)
      }

      // Store counts in state
      setDashboardCounts({
        teachers: teachersCount,
        students: studentsCount,
        parents: parentsCount,
        categories: categoriesCount
      })

      // Fetch Batches Count
      let batchesCount = 0
      try {
        const batchesRes = await fetch(`${API_BASE_URL}/batches`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        if (batchesRes.ok) {
          const batchesData = await batchesRes.json()
          batchesCount = Array.isArray(batchesData) ? batchesData.length : 0
        }
      } catch (err) {
        console.error('Error fetching batches count:', err)
      }

      // Fetch Levels Count
      let levelsCount = 0
      try {
        const levelsRes = await fetch(`${API_BASE_URL}/levels`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        if (levelsRes.ok) {
          const levelsData = await levelsRes.json()
          levelsCount = Array.isArray(levelsData) ? levelsData.length : 0
        }
      } catch (err) {
        console.error('Error fetching levels count:', err)
      }

      // Fetch Classes Count
      let classesCount = 0
      try {
        const classesRes = await fetch(`${API_BASE_URL}/classes`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        if (classesRes.ok) {
          const classesData = await classesRes.json()
          classesCount = Array.isArray(classesData) ? classesData.length : 0
        }
      } catch (err) {
        console.error('Error fetching classes count:', err)
      }

      // Fetch Courses Count
      let coursesCount = 0
      try {
        const coursesRes = await fetch(`${API_BASE_URL}/courses`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        if (coursesRes.ok) {
          const coursesData = await coursesRes.json()
          coursesCount = Array.isArray(coursesData) ? coursesData.length : 0
        }
      } catch (err) {
        console.error('Error fetching courses count:', err)
      }

      // Update counts with all data
      setDashboardCounts({
        teachers: teachersCount,
        students: studentsCount,
        parents: parentsCount,
        categories: categoriesCount,
        batches: batchesCount,
        levels: levelsCount,
        classes: classesCount,
        courses: coursesCount
      })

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
      fetchDashboardAnalytics()
      fetchSecondaryAnalytics()
      fetchTodos()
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

  // Fetch students for parent-student association
  const fetchStudentsForDropdown = async () => {
    try {
      setLoadingStudents(true)
      const token = localStorage.getItem('accessToken')
      const response = await fetch(`${API_BASE_URL}/teacher/students`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (response.ok) {
        const data = await response.json()
        setStudentsList(data.students || [])
      }
    } catch (err) {
      console.error('Error fetching students:', err)
    } finally {
      setLoadingStudents(false)
    }
  }

  // Fetch dashboard analytics
  const fetchDashboardAnalytics = async () => {
    try {
      const token = localStorage.getItem('accessToken')
      const response = await fetch(`${API_BASE_URL}/teacher/dashboard-analytics`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (response.ok) {
        const data = await response.json()
        console.log('Dashboard Analytics Response:', data)
        setAnalyticsData(data)
      }
    } catch (err) {
      console.error('Error fetching dashboard analytics:', err)
    }
  }

  // Fetch secondary analytics (Exam Attendance & Recent Results)
  const fetchSecondaryAnalytics = async () => {
    try {
      const token = localStorage.getItem('accessToken')
      const response = await fetch(`${API_BASE_URL}/teacher/secondary-analytics`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (response.ok) {
        const data = await response.json()
        console.log('Secondary Analytics Response:', data)
        setSecondaryAnalytics(data)
      }
    } catch (err) {
      console.error('Error fetching secondary analytics:', err)
    }
  }

  // TODO CRUD Functions
  const fetchTodos = async () => {
    try {
      const token = localStorage.getItem('accessToken')
      const response = await fetch(`${API_BASE_URL}/teacher/todo`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (response.ok) {
        const data = await response.json()
        console.log('Todos API Response:', data)
        setTodos(data.todos || [])
      }
    } catch (err) {
      console.error('Error fetching todos:', err)
    }
  }

  const handleTodoSubmit = async (e) => {
    e.preventDefault()
    try {
      const token = localStorage.getItem('accessToken')
      const response = await fetch(`${API_BASE_URL}/teacher/todo`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(todoForm)
      })

      if (response.ok) {
        fetchTodos()
        setShowTodoModal(false)
        setTodoForm({ title: '', priority: 'Normal', reminderTime: '' })
      }
    } catch (err) {
      console.error('Error creating todo:', err)
    }
  }

  const markTodoComplete = async (todoId) => {
    try {
      const token = localStorage.getItem('accessToken')
      const response = await fetch(`${API_BASE_URL}/teacher/todo/${todoId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: 'completed' })
      })

      if (response.ok) {
        fetchTodos()
      }
    } catch (err) {
      console.error('Error updating todo:', err)
    }
  }

  const deleteTodo = async (todoId) => {
    try {
      const token = localStorage.getItem('accessToken')
      const response = await fetch(`${API_BASE_URL}/teacher/todo/${todoId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (response.ok) {
        fetchTodos()
      }
    } catch (err) {
      console.error('Error deleting todo:', err)
    }
  }

  // Handle Teacher Registration
  const handleTeacherSubmit = async (e) => {
    e.preventDefault()
    setModalLoading(true)
    setModalError('')
    setModalSuccess('')

    try {
      const token = localStorage.getItem('accessToken')
      const response = await fetch(`${API_BASE_URL}/teacher/sub-teachers`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(teacherForm)
      })

      const data = await response.json()

      if (response.ok) {
        setModalSuccess('Teacher registered successfully!')
        setTimeout(() => {
          setShowTeacherModal(false)
          setTeacherForm({
            name: '',
            email: '',
            password: '',
            phone: '',
            dob: '',
            gender: '',
            address: '',
            city: '',
            state: '',
            country: ''
          })
          setModalSuccess('')
          fetchDashboardData()
        }, 2000)
      } else {
        setModalError(data.message || 'Registration failed')
      }
    } catch (err) {
      setModalError('Network error. Please try again.')
    } finally {
      setModalLoading(false)
    }
  }

  // Handle Student Registration
  const handleStudentSubmit = async (e) => {
    e.preventDefault()
    setModalLoading(true)
    setModalError('')
    setModalSuccess('')

    try {
      const token = localStorage.getItem('accessToken')
      const formData = new FormData()

      Object.keys(studentForm).forEach(key => {
        if (key === 'photo' && studentForm[key]) {
          formData.append('photo', studentForm[key])
        } else if (studentForm[key]) {
          formData.append(key, studentForm[key])
        }
      })

      const response = await fetch(`${API_BASE_URL}/teacher/students`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      })

      const data = await response.json()

      if (response.ok) {
        setModalSuccess('Student registered successfully!')
        setTimeout(() => {
          setShowStudentModal(false)
          setStudentForm({
            name: '', email: '', password: '', username: '', gender: '', dob: '',
            fatherName: '', className: '', schoolName: '', phone: '', billingAddress: '',
            competitionLevel: '', chooseLevel: '', chooseTerm: '', photo: null
          })
          setModalSuccess('')
          fetchDashboardData()
        }, 2000)
      } else {
        setModalError(data.message || 'Registration failed')
      }
    } catch (err) {
      setModalError('Network error. Please try again.')
    } finally {
      setModalLoading(false)
    }
  }

  // Handle Parent Registration
  const handleParentSubmit = async (e) => {
    e.preventDefault()
    setModalLoading(true)
    setModalError('')
    setModalSuccess('')

    try {
      const token = localStorage.getItem('accessToken')
      const response = await fetch(`${API_BASE_URL}/teacher/parents`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(parentForm)
      })

      const data = await response.json()

      if (response.ok) {
        setModalSuccess('Parent registered successfully!')
        setTimeout(() => {
          setShowParentModal(false)
          setParentForm({
            name: '',
            email: '',
            password: '',
            phone: '',
            childId: '',
            occupation: '',
            address: ''
          })
          setModalSuccess('')
          fetchDashboardData()
        }, 2000)
      } else {
        setModalError(data.message || 'Registration failed')
      }
    } catch (err) {
      setModalError('Network error. Please try again.')
    } finally {
      setModalLoading(false)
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
    <div className="space-y-6 p-6 bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 min-h-screen">
      {/* Header */}
      <div className="bg-gradient-to-r from-pink-400 via-purple-400 to-blue-400 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold">
              Welcome back, {user?.name || user?.username || 'Teacher'}!
            </h1>
            <p className="text-white/90 mt-2">Let's take a detailed look at your dashboard</p>
            <p className="text-white/80 text-sm mt-1">
              {new Date().toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </p>
          </div>
          <div className="flex items-center space-x-3 mt-4 sm:mt-0">
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center space-x-2 px-4 py-2 bg-white/20 backdrop-blur-sm border border-white/30 rounded-lg hover:bg-white/30 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>

            <button
              onClick={() => navigate('/create-quiz')}
              className="flex items-center space-x-2 px-4 py-2 bg-white text-purple-600 rounded-lg hover:bg-white/90 transition-colors font-medium"
            >
              <Plus className="w-4 h-4" />
              <span>Create Quiz</span>
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards - First Row: Global Categories, Quizzes, Active Students */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Global Categories */}
        <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-200 border border-gray-100">
          <div className="flex items-start justify-between mb-4">
            <div className="bg-gradient-to-br from-orange-400 to-red-500 p-3 rounded-xl shadow-md">
              <Layers className="w-6 h-6 text-white" />
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Global Categories</p>
            <p className="text-4xl font-bold text-gray-900 mt-2">{dashboardCounts.categories || 0}</p>
            <div className="mt-3 flex items-center justify-between">
              <p className="text-xs text-gray-500">Total Categories</p>
              <button
                onClick={() => navigate('/categories')}
                className="px-3 py-1 bg-gradient-to-r from-orange-500 to-red-500 text-white text-xs rounded-full hover:shadow-md transition-all"
              >
                VIEW ALL
              </button>
            </div>
          </div>
        </div>

        {/* Quizzes */}
        <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-200 border border-gray-100">
          <div className="flex items-start justify-between mb-4">
            <div className="bg-gradient-to-br from-green-400 to-green-600 p-3 rounded-xl shadow-md">
              <FileText className="w-6 h-6 text-white" />
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Quizzes</p>
            <p className="text-4xl font-bold text-gray-900 mt-2">{stats[0]?.value || '0'}</p>
            <div className="mt-3 flex items-center justify-between">
              <p className="text-xs text-gray-500">Total Quizzes</p>
              <button
                onClick={() => navigate('/my-quizzes')}
                className="px-3 py-1 bg-gradient-to-r from-green-500 to-green-600 text-white text-xs rounded-full hover:shadow-md transition-all"
              >
                VIEW ALL
              </button>
            </div>
          </div>
        </div>

        {/* Active Students */}
        <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-200 border border-gray-100">
          <div className="flex items-start justify-between mb-4">
            <div className="bg-gradient-to-br from-blue-400 to-blue-600 p-3 rounded-xl shadow-md">
              <Users className="w-6 h-6 text-white" />
            </div>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Active Students</p>
            <p className="text-4xl font-bold text-gray-900 mt-2">{dashboardCounts.students || 0}</p>
            <div className="mt-3 flex items-center justify-between">
              <p className="text-xs text-gray-500">Total Active Students</p>
              <button className="px-3 py-1 bg-gradient-to-r from-orange-500 to-red-500 text-white text-xs rounded-full hover:shadow-md transition-all">
                VIEW ALL
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards - Second Row: Teachers, Parents, Students, Pending Fees, Running Exam */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Total Teachers */}
        <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-200 border border-gray-100">
          <div className="flex flex-col items-center text-center">
            <div className="w-12 h-12 bg-black rounded-xl flex items-center justify-center mb-3">
              <UserCheck className="w-6 h-6 text-white" />
            </div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Total Teachers</p>
            <p className="text-3xl font-bold text-gray-900 mb-3">{dashboardCounts.teachers}</p>
            <button
              onClick={() => navigate('/all-teachers')}
              className="w-full px-3 py-1.5 bg-black text-white text-xs rounded-lg hover:bg-gray-800 transition-all mb-2"
            >
              VIEW ALL
            </button>
            <button
              onClick={() => setShowTeacherModal(true)}
              className="w-full px-3 py-1.5 bg-black text-white text-xs rounded-lg hover:bg-gray-800 transition-all"
            >
              + Add Teacher
            </button>
          </div>
        </div>

        {/* Total Parents */}
        <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-200 border border-gray-100">
          <div className="flex flex-col items-center text-center">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl flex items-center justify-center mb-3">
              <UserPlus className="w-6 h-6 text-white" />
            </div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Total Parents</p>
            <p className="text-3xl font-bold text-gray-900 mb-3">{dashboardCounts.parents}</p>
            <button
              onClick={() => navigate('/all-parents')}
              className="w-full px-3 py-1.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-xs rounded-lg hover:shadow-md transition-all mb-2"
            >
              VIEW ALL
            </button>
            <button
              onClick={() => {
                setShowParentModal(true)
                fetchStudentsForDropdown()
              }}
              className="w-full px-3 py-1.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-xs rounded-lg hover:shadow-md transition-all"
            >
              + Add Parent
            </button>
          </div>
        </div>

        {/* Students */}
        <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-200 border border-gray-100">
          <div className="flex flex-col items-center text-center">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-purple-600 rounded-xl flex items-center justify-center mb-3">
              <Users className="w-6 h-6 text-white" />
            </div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Students</p>
            <p className="text-3xl font-bold text-gray-900 mb-3">{dashboardCounts.students}</p>
            <button
              onClick={() => navigate('/all-students')}
              className="w-full px-3 py-1.5 bg-gradient-to-r from-purple-500 to-purple-600 text-white text-xs rounded-lg hover:shadow-md transition-all mb-2"
            >
              VIEW ALL
            </button>
            <button
              onClick={() => setShowStudentModal(true)}
              className="w-full px-3 py-1.5 bg-gradient-to-r from-purple-500 to-purple-600 text-white text-xs rounded-lg hover:shadow-md transition-all"
            >
              + Add Student
            </button>
          </div>
        </div>

        {/* Pending Fees - COMMENTED OUT */}
        {/*
        <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-200 border border-gray-100">
          <div className="flex flex-col items-center text-center">
            <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-orange-600 rounded-xl flex items-center justify-center mb-3">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Pending Fees</p>
            <p className="text-3xl font-bold text-gray-900 mb-3">42.7K</p>
            <button className="w-full px-3 py-1.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white text-xs rounded-lg hover:shadow-md transition-all mb-2">
              VIEW ALL
            </button>
            <button className="w-full px-3 py-1.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white text-xs rounded-lg hover:shadow-md transition-all">
              + Add Fee
            </button>
          </div>
        </div>
        */}

        {/* Running Exam */}
        <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-200 border border-gray-100">
          <div className="flex flex-col items-center text-center">
            <div className="w-12 h-12 bg-gradient-to-br from-red-400 to-orange-500 rounded-xl flex items-center justify-center mb-3">
              <Clock className="w-6 h-6 text-white" />
            </div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Running Exam</p>
            <p className="text-3xl font-bold text-gray-900 mb-3">{stats[0]?.value || 0}</p>
            <button
              onClick={() => navigate('/my-quizzes')}
              className="w-full px-3 py-1.5 bg-gradient-to-r from-red-500 to-orange-500 text-white text-xs rounded-lg hover:shadow-md transition-all mb-2"
            >
              VIEW ALL
            </button>
            <button
              onClick={() => navigate('/create-quiz')}
              className="w-full px-3 py-1.5 bg-gradient-to-r from-red-500 to-orange-500 text-white text-xs rounded-lg hover:shadow-md transition-all"
            >
              + Schedule Exam
            </button>
          </div>
        </div>
      </div>

      {/* Quick Actions - Batch, Level, Class, Course Management */}
      <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Quick Management</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            onClick={() => navigate('/manage-batches')}
            className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl hover:shadow-md transition-all text-left group"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                <Calendar className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold text-blue-600">{dashboardCounts.batches || 0}</span>
            </div>
            <h4 className="font-semibold text-gray-900 mb-1">Manage Batches</h4>
            <p className="text-sm text-gray-600">Create and organize student batches</p>
          </button>

          <button
            onClick={() => navigate('/manage-levels')}
            className="p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl hover:shadow-md transition-all text-left group"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold text-purple-600">{dashboardCounts.levels || 0}</span>
            </div>
            <h4 className="font-semibold text-gray-900 mb-1">Manage Levels</h4>
            <p className="text-sm text-gray-600">Set difficulty and proficiency levels</p>
          </button>

          <button
            onClick={() => navigate('/manage-classes')}
            className="p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-xl hover:shadow-md transition-all text-left group"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold text-green-600">{dashboardCounts.classes || 0}</span>
            </div>
            <h4 className="font-semibold text-gray-900 mb-1">Manage Classes</h4>
            <p className="text-sm text-gray-600">Organize academic classes and grades</p>
          </button>

          <button
            onClick={() => navigate('/manage-courses')}
            className="p-4 bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl hover:shadow-md transition-all text-left group"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="w-12 h-12 bg-orange-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold text-orange-600">{dashboardCounts.courses || 0}</span>
            </div>
            <h4 className="font-semibold text-gray-900 mb-1">Manage Courses</h4>
            <p className="text-sm text-gray-600">Create courses with categories</p>
          </button>
        </div>
      </div>

      {/* Charts Row: Monthly Revenue & Course Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Revenue */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Monthly Revenue</h3>
          <p className="text-sm text-gray-500 mb-6">Income sources from Subscriptions</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={analyticsData.revenueGraph?.length > 0 ? analyticsData.revenueGraph : [
                { month: 'Jan', revenue: 30, service: 20, initiative: 15 },
                { month: 'Feb', revenue: 35, service: 25, initiative: 20 },
                { month: 'Mar', revenue: 45, service: 35, initiative: 30 },
                { month: 'Apr', revenue: 55, service: 40, initiative: 35 },
                { month: 'May', revenue: 60, service: 45, initiative: 40 }
              ]}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="revenue" stackId="1" stroke="#8b5cf6" fill="#8b5cf6" />
                <Area type="monotone" dataKey="service" stackId="1" stroke="#3b82f6" fill="#3b82f6" />
                <Area type="monotone" dataKey="initiative" stackId="1" stroke="#06b6d4" fill="#06b6d4" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Course Distribution */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Course Distribution</h3>
          <p className="text-sm text-gray-500 mb-6">Active Courses by category</p>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analyticsData.courseDistribution?.length > 0 ? analyticsData.courseDistribution : [
                    { name: 'Abacus', value: 20, color: '#3b82f6' },
                    { name: 'Vedic Maths', value: 20, color: '#8b5cf6' },
                    { name: 'English', value: 20, color: '#eab308' },
                    { name: 'Mathematics', value: 20, color: '#10b981' },
                    { name: 'Others', value: 20, color: '#f97316' }
                  ]}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {(analyticsData.courseDistribution?.length > 0 ? analyticsData.courseDistribution : [
                    { name: 'Abacus', value: 20, color: '#3b82f6' },
                    { name: 'Vedic Maths', value: 20, color: '#8b5cf6' },
                    { name: 'English', value: 20, color: '#eab308' },
                    { name: 'Mathematics', value: 20, color: '#10b981' },
                    { name: 'Others', value: 20, color: '#f97316' }
                  ]).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-3 mt-4">
            {(analyticsData.courseDistribution?.length > 0 ? analyticsData.courseDistribution : [
              { name: 'Abacus', value: '20%', color: 'bg-blue-500' },
              { name: 'Vedic Maths', value: '20%', color: 'bg-purple-500' },
              { name: 'English', value: '20%', color: 'bg-yellow-500' },
              { name: 'Mathematics', value: '20%', color: 'bg-green-500' },
              { name: 'Others', value: '20%', color: 'bg-orange-500' }
            ]).map((item, idx) => (
              <div key={idx} className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full ${item.color}`}></div>
                <span className="text-xs text-gray-600">{item.name} {item.value}</span>
              </div>
            ))}
          </div>
        </div>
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

      {/* Transactions & Upcoming Events Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Transactions */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Transactions</h3>
              <p className="text-xs text-gray-500">Since Recently</p>
            </div>
            {/* 3 dots, Print, Share buttons - COMMENTED OUT */}
            {/*
            <div className="flex items-center space-x-2">
              <button className="p-2 hover:bg-gray-100 rounded-lg">
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                </svg>
              </button>
              <button className="flex items-center space-x-1 px-3 py-1.5 bg-blue-500 text-white text-xs rounded-lg hover:bg-blue-600">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                </svg>
                <span>Print</span>
              </button>
              <button className="flex items-center space-x-1 px-3 py-1.5 bg-blue-500 text-white text-xs rounded-lg hover:bg-blue-600">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                </svg>
                <span>Share</span>
              </button>
            </div>
            */}
          </div>

          {/* Table Header */}
          <div className="bg-gradient-to-r from-pink-400 via-purple-400 to-blue-400 rounded-xl p-3 mb-3">
            <div className="grid grid-cols-4 gap-4 text-white text-xs font-semibold">
              <div>Purpose</div>
              <div>Date</div>
              <div>Amount</div>
              <div>Status</div>
            </div>
          </div>

          {/* Transaction Items - Dynamic from API */}
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {analyticsData.transactions && analyticsData.transactions.length > 0 ? (
              analyticsData.transactions.map((transaction, idx) => (
                <div key={transaction._id || idx} className="grid grid-cols-4 gap-4 items-center p-3 hover:bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-semibold">
                        {(transaction.studentName || transaction.name || 'U').charAt(0)}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{transaction.studentName || transaction.name || 'Unknown'}</p>
                      <p className="text-xs text-gray-500">{transaction.purpose || transaction.description || 'Payment'}</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {transaction.date ? new Date(transaction.date).toLocaleDateString() : 'N/A'}
                    </p>
                    <p className="text-xs text-gray-500">
                      {transaction.date ? new Date(transaction.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">₹ {transaction.amount || 0}</p>
                    <p className="text-xs text-gray-500">{transaction.paymentMethod || 'Transfer'}</p>
                  </div>
                  <div>
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${transaction.status === 'completed' || transaction.status === 'Done' || transaction.status === 'success'
                      ? 'bg-blue-100 text-blue-700'
                      : transaction.status === 'pending'
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-gray-100 text-gray-600'
                      }`}>
                      {(transaction.status === 'completed' || transaction.status === 'Done' || transaction.status === 'success') && <span className="mr-1">✓</span>}
                      {transaction.status || 'Pending'}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                <p>No transactions found</p>
              </div>
            )}
          </div>

          <div className="mt-4 text-center">
            <button 
              onClick={() => navigate('/all-transactions')}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              Show All My Transactions
            </button>
          </div>
        </div>

        {/* Upcoming Events */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Upcoming Events</h3>
            <button className="p-2 hover:bg-gray-100 rounded-lg">
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
              </svg>
            </button>
          </div>

          {/* Table Header */}
          <div className="bg-gradient-to-r from-pink-400 via-purple-400 to-blue-400 rounded-xl p-3 mb-3">
            <div className="grid grid-cols-5 gap-2 text-white text-xs font-semibold">
              <div>Event Name</div>
              <div>Category</div>
              <div>Last Date</div>
              <div>Fee</div>
              <div>Action</div>
            </div>
          </div>

          {/* Event Items - Dynamic from API */}
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {analyticsData.upcomingEvents && analyticsData.upcomingEvents.length > 0 ? (
              analyticsData.upcomingEvents.map((event, idx) => (
                <div key={event._id || idx} className="grid grid-cols-5 gap-2 items-center p-3 hover:bg-gray-50 rounded-lg">
                  <div className="text-sm font-medium text-gray-900">{event.name || event.title || 'Untitled Event'}</div>
                  <div className="text-xs text-gray-600">{event.category || 'All Classes'}</div>
                  <div className="text-xs text-gray-600">
                    {event.lastDate || event.date ? new Date(event.lastDate || event.date).toLocaleDateString() : 'N/A'}
                  </div>
                  <div className="text-sm font-medium text-gray-900">
                    {event.fee ? `₹${event.fee}` : 'Free'}
                  </div>
                  <div>
                    <button className="px-3 py-1 bg-blue-500 text-white text-xs rounded-lg hover:bg-blue-600">
                      Manage
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                <p>No upcoming events found</p>
              </div>
            )}
          </div>

          <div className="mt-4 text-center">
            <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
              Show My All Events
            </button>
          </div>
        </div>
      </div>

      {/* Recent Results - Full Width */}
      <div className="grid grid-cols-1 gap-6">
        {/* Recent Results */}
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Recent Results</h3>
              <p className="text-xs text-gray-500">Recent Results by category</p>
            </div>
            <button className="p-2 hover:bg-gray-100 rounded-lg">
              <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
              </svg>
            </button>
          </div>

          {/* Table Header */}
          <div className="bg-gradient-to-r from-pink-400 via-purple-400 to-blue-400 rounded-xl p-3 mb-3">
            <div className="grid grid-cols-5 gap-2 text-white text-xs font-semibold">
              <div>Name</div>
              <div>Marks</div>
              <div>Percentage</div>
              <div>Status</div>
              <div>Action</div>
            </div>
          </div>

          {/* Result Items - Dynamic from API */}
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {secondaryAnalytics.recentResults && secondaryAnalytics.recentResults.length > 0 ? (
              secondaryAnalytics.recentResults.map((result, idx) => {
                // Calculate marks - handle different API formats
                let displayMarks = 'N/A'
                let displayPercentage = 'N/A'

                // Check if marks is already formatted as string like "0/100"
                if (typeof result.marks === 'string' && result.marks.includes('/')) {
                  displayMarks = result.marks
                  // Calculate percentage from string format
                  const parts = result.marks.split('/')
                  if (parts.length === 2) {
                    const obtained = parseFloat(parts[0]) || 0
                    const total = parseFloat(parts[1]) || 100
                    displayPercentage = total > 0 ? `${((obtained / total) * 100).toFixed(2)}%` : '0%'
                  }
                } else if (result.score !== undefined && result.totalMarks !== undefined) {
                  displayMarks = `${result.score}/${result.totalMarks}`
                  displayPercentage = result.totalMarks > 0
                    ? `${((result.score / result.totalMarks) * 100).toFixed(2)}%`
                    : '0%'
                } else if (result.obtainedMarks !== undefined && result.totalMarks !== undefined) {
                  displayMarks = `${result.obtainedMarks}/${result.totalMarks}`
                  displayPercentage = result.totalMarks > 0
                    ? `${((result.obtainedMarks / result.totalMarks) * 100).toFixed(2)}%`
                    : '0%'
                }

                // Use percentage from API if available
                if (result.percentage !== undefined) {
                  displayPercentage = `${result.percentage}`
                }

                return (
                  <div key={result._id || idx} className="grid grid-cols-5 gap-2 items-center p-3 hover:bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs font-semibold">
                          {(result.studentName || result.name || 'U').charAt(0)}
                        </span>
                      </div>
                      <span className="text-sm font-medium text-gray-900">{result.studentName || result.name || 'Unknown'}</span>
                    </div>
                    <div className="text-sm font-medium text-gray-900">
                      {displayMarks}
                    </div>
                    <div className="text-sm font-medium text-gray-900">
                      {displayPercentage}
                    </div>
                    <div>
                      <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${result.status === 'Pass' || result.status === 'pass' || result.isPassed
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                        }`}>
                        {result.status || (result.isPassed ? 'Pass' : 'Fail')}
                      </span>
                    </div>
                    <div>
                      <button
                        onClick={() => navigate('/exam-results')}
                        className="px-3 py-1 bg-blue-500 text-white text-xs rounded-lg hover:bg-blue-600"
                      >
                        View
                      </button>
                    </div>
                  </div>
                )
              })
            ) : (
              <div className="text-center py-8 text-gray-500">
                <p>No recent results found</p>
              </div>
            )}
          </div>

          <div className="mt-4 text-center">
            <button
              onClick={() => navigate('/exam-results')}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              Show My All Results
            </button>
          </div>
        </div>
      </div>

      {/* To-Do-List Section */}
      <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">To-Do-List</h3>
            <p className="text-sm text-gray-500 mt-1">To Do List sources by the School</p>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowTodoModal(true)}
              className="p-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              title="Add New Todo"
            >
              <Plus className="w-5 h-5 text-gray-700" />
            </button>
            <button className="p-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
              <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
              </svg>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-pink-400 via-purple-400 to-blue-400">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-white uppercase tracking-wider rounded-tl-lg">Title</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">Time</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-white uppercase tracking-wider rounded-tr-lg">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {todos && todos.length > 0 ? (
                todos.slice(0, 4).map((todo, idx) => (
                  <tr key={todo._id || todo.id || idx} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="text-sm font-medium text-gray-900">{todo.title || 'Untitled'}</div>
                      <div className="text-xs text-gray-500">Priority: {todo.priority || 'Medium'}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-sm text-gray-600">
                        {todo.reminderTime ? new Date(todo.reminderTime).toLocaleString() : 'No reminder set'}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center space-x-2">
                        {todo.status !== 'completed' ? (
                          <button
                            onClick={() => markTodoComplete(todo._id || todo.id)}
                            className="px-3 py-1.5 bg-blue-500 text-white text-xs rounded-lg hover:bg-blue-600 transition-colors"
                          >
                            Mark Complete
                          </button>
                        ) : (
                          <span className="px-3 py-1 bg-green-100 text-green-700 text-xs rounded-full">
                            ✓ Completed
                          </span>
                        )}
                        <button
                          onClick={() => deleteTodo(todo._id || todo.id)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete todo"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="3" className="px-4 py-8 text-center text-gray-500">
                    No todos found. Click "Add Todo" to create one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {todos && todos.length > 4 && (
          <div className="mt-4 text-center">
            <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
              View All
            </button>
          </div>
        )}
      </div>

      {/* Quick Actions - COMMENTED OUT */}
      {/*
      <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button
            onClick={() => navigate('/create-quiz')}
            className="flex flex-col items-center p-6 border-2 border-dashed border-gray-300 rounded-xl hover:border-blue-400 hover:bg-blue-50 transition-all group"
          >
            <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <Plus className="w-6 h-6 text-white" />
            </div>
            <span className="text-sm font-medium text-gray-900">Create Quiz</span>
          </button>
          <button
            onClick={() => navigate('/questions')}
            className="flex flex-col items-center p-6 border-2 border-dashed border-gray-300 rounded-xl hover:border-green-400 hover:bg-green-50 transition-all group"
          >
            <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-green-600 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <span className="text-sm font-medium text-gray-900">Add Questions</span>
          </button>
          <button
            onClick={() => navigate('/answer-keys')}
            className="flex flex-col items-center p-6 border-2 border-dashed border-gray-300 rounded-xl hover:border-orange-400 hover:bg-orange-50 transition-all group"
          >
            <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-orange-600 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <Upload className="w-6 h-6 text-white" />
            </div>
            <span className="text-sm font-medium text-gray-900">Answer Keys</span>
          </button>
          <button
            onClick={() => navigate('/exam-results')}
            className="flex flex-col items-center p-6 border-2 border-dashed border-gray-300 rounded-xl hover:border-purple-400 hover:bg-purple-50 transition-all group"
          >
            <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-purple-600 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <span className="text-sm font-medium text-gray-900">Exam Results</span>
          </button>
        </div>
      </div>
      */}



      {/* Add Teacher Modal */}
      {
        showTeacherModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 rounded-t-2xl">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-bold">Add Teacher</h3>
                  <button
                    onClick={() => {
                      setShowTeacherModal(false)
                      setModalError('')
                      setModalSuccess('')
                    }}
                    className="text-white hover:bg-white/20 rounded-lg p-2 transition-colors"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>

              <form onSubmit={handleTeacherSubmit} className="p-6 space-y-4">
                {modalError && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                    {modalError}
                  </div>
                )}
                {modalSuccess && (
                  <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
                    {modalSuccess}
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={teacherForm.name}
                    onChange={(e) => setTeacherForm({ ...teacherForm, name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter teacher's full name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={teacherForm.email}
                    onChange={(e) => setTeacherForm({ ...teacherForm, email: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter email address"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={teacherForm.phone}
                    onChange={(e) => setTeacherForm({ ...teacherForm, phone: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter phone number"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Date of Birth *</label>
                  <input
                    type="date"
                    required
                    value={teacherForm.dob}
                    onChange={(e) => setTeacherForm({ ...teacherForm, dob: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Password *</label>
                  <input
                    type="password"
                    required
                    value={teacherForm.password}
                    onChange={(e) => setTeacherForm({ ...teacherForm, password: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Create password (min 6 characters)"
                    minLength={6}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Gender *</label>
                  <select
                    required
                    value={teacherForm.gender}
                    onChange={(e) => setTeacherForm({ ...teacherForm, gender: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Address *</label>
                  <textarea
                    required
                    value={teacherForm.address}
                    onChange={(e) => setTeacherForm({ ...teacherForm, address: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter complete address"
                    rows="2"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">City *</label>
                  <input
                    type="text"
                    required
                    value={teacherForm.city}
                    onChange={(e) => setTeacherForm({ ...teacherForm, city: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter city"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">State *</label>
                  <input
                    type="text"
                    required
                    value={teacherForm.state}
                    onChange={(e) => setTeacherForm({ ...teacherForm, state: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter state"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Country *</label>
                  <input
                    type="text"
                    required
                    value={teacherForm.country}
                    onChange={(e) => setTeacherForm({ ...teacherForm, country: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter country"
                  />
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowTeacherModal(false)
                      setModalError('')
                      setModalSuccess('')
                    }}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={modalLoading}
                    className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-colors disabled:opacity-50"
                  >
                    {modalLoading ? 'Adding...' : 'Add Teacher'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )
      }

      {/* Add Student Modal */}
      {
        showStudentModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-gradient-to-r from-purple-600 to-pink-600 text-white p-6 rounded-t-2xl">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-bold">Add Student</h3>
                  <button
                    onClick={() => {
                      setShowStudentModal(false)
                      setModalError('')
                      setModalSuccess('')
                    }}
                    className="text-white hover:bg-white/20 rounded-lg p-2 transition-colors"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>

              <form onSubmit={handleStudentSubmit} className="p-6 space-y-4">
                {modalError && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                    {modalError}
                  </div>
                )}
                {modalSuccess && (
                  <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
                    {modalSuccess}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={studentForm.name}
                      onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="Enter student's name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Username *</label>
                    <input
                      type="text"
                      required
                      value={studentForm.username}
                      onChange={(e) => setStudentForm({ ...studentForm, username: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="Enter username"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={studentForm.email}
                      onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="Enter email"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Password *</label>
                    <input
                      type="password"
                      required
                      value={studentForm.password}
                      onChange={(e) => setStudentForm({ ...studentForm, password: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="Create password"
                      minLength={6}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Gender *</label>
                    <select
                      required
                      value={studentForm.gender}
                      onChange={(e) => setStudentForm({ ...studentForm, gender: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      <option value="">Select Gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Date of Birth *</label>
                    <input
                      type="date"
                      required
                      value={studentForm.dob}
                      onChange={(e) => setStudentForm({ ...studentForm, dob: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Father's Name *</label>
                    <input
                      type="text"
                      required
                      value={studentForm.fatherName}
                      onChange={(e) => setStudentForm({ ...studentForm, fatherName: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="Enter father's name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Class *</label>
                    <select
                      required
                      value={studentForm.className}
                      onChange={(e) => setStudentForm({ ...studentForm, className: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      <option value="">Select Class</option>
                      {['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th', '11th', '12th'].map(cls => (
                        <option key={cls} value={cls}>{cls}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">School Name *</label>
                    <input
                      type="text"
                      required
                      value={studentForm.schoolName}
                      onChange={(e) => setStudentForm({ ...studentForm, schoolName: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="Enter school name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number *</label>
                    <input
                      type="tel"
                      required
                      value={studentForm.phone}
                      onChange={(e) => setStudentForm({ ...studentForm, phone: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="Enter phone number"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Competition Level *</label>
                    <select
                      required
                      value={studentForm.competitionLevel}
                      onChange={(e) => setStudentForm({ ...studentForm, competitionLevel: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      <option value="">Select Level</option>
                      <option value="District">District</option>
                      <option value="State">State</option>
                      <option value="National">National</option>
                      <option value="International">International</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Choose Level *</label>
                    <select
                      required
                      value={studentForm.chooseLevel}
                      onChange={(e) => setStudentForm({ ...studentForm, chooseLevel: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      <option value="">Select Level</option>
                      <option value="Level 1">Level 1</option>
                      <option value="Level 2">Level 2</option>
                      <option value="Level 3">Level 3</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Choose Term *</label>
                    <select
                      required
                      value={studentForm.chooseTerm}
                      onChange={(e) => setStudentForm({ ...studentForm, chooseTerm: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      <option value="">Select Term</option>
                      <option value="Term 1">Term 1</option>
                      <option value="Term 2">Term 2</option>
                      <option value="Term 3">Term 3</option>
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Address *</label>
                    <textarea
                      required
                      value={studentForm.billingAddress}
                      onChange={(e) => setStudentForm({ ...studentForm, billingAddress: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="Enter complete address"
                      rows={2}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Profile Photo (Optional)</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setStudentForm({ ...studentForm, photo: e.target.files[0] })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowStudentModal(false)
                      setModalError('')
                      setModalSuccess('')
                    }}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={modalLoading}
                    className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-colors disabled:opacity-50"
                  >
                    {modalLoading ? 'Adding...' : 'Add Student'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )
      }

      {/* Add Parent Modal */}
      {
        showParentModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-gradient-to-r from-green-600 to-teal-600 text-white p-6 rounded-t-2xl">
                <div className="flex items-center justify-between">
                  <h3 className="text-2xl font-bold">Add Parent</h3>
                  <button
                    onClick={() => {
                      setShowParentModal(false)
                      setModalError('')
                      setModalSuccess('')
                    }}
                    className="text-white hover:bg-white/20 rounded-lg p-2 transition-colors"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>

              <form onSubmit={handleParentSubmit} className="p-6 space-y-4">
                {modalError && (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                    {modalError}
                  </div>
                )}
                {modalSuccess && (
                  <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
                    {modalSuccess}
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Select Student *</label>
                  <select
                    required
                    value={parentForm.childId}
                    onChange={(e) => setParentForm({ ...parentForm, childId: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    disabled={loadingStudents}
                  >
                    <option value="">
                      {loadingStudents ? 'Loading students...' : 'Select Student'}
                    </option>
                    {studentsList.map(student => (
                      <option key={student._id} value={student._id}>
                        {student.name} - {student.className} ({student.email})
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500 mt-1">Select which student this parent belongs to</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Parent's Full Name *</label>
                  <input
                    type="text"
                    required
                    value={parentForm.name}
                    onChange={(e) => setParentForm({ ...parentForm, name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Enter parent's full name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={parentForm.email}
                    onChange={(e) => setParentForm({ ...parentForm, email: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Enter email address"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={parentForm.phone}
                    onChange={(e) => setParentForm({ ...parentForm, phone: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Enter phone number"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Occupation *</label>
                  <input
                    type="text"
                    required
                    value={parentForm.occupation}
                    onChange={(e) => setParentForm({ ...parentForm, occupation: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Enter occupation (e.g. Engineer, Teacher)"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Address *</label>
                  <textarea
                    required
                    value={parentForm.address}
                    onChange={(e) => setParentForm({ ...parentForm, address: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Enter complete address"
                    rows={2}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Password *</label>
                  <input
                    type="password"
                    required
                    value={parentForm.password}
                    onChange={(e) => setParentForm({ ...parentForm, password: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Create password (min 6 characters)"
                    minLength={6}
                  />
                </div>

                <div className="flex space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowParentModal(false)
                      setModalError('')
                      setModalSuccess('')
                    }}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={modalLoading}
                    className="flex-1 px-4 py-2 bg-gradient-to-r from-green-600 to-teal-600 text-white rounded-lg hover:from-green-700 hover:to-teal-700 transition-colors disabled:opacity-50"
                  >
                    {modalLoading ? 'Adding...' : 'Add Parent'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )
      }

      {/* Add Todo Modal */}
      {showTodoModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Add New Todo</h2>
                <button
                  onClick={() => {
                    setShowTodoModal(false)
                    setTodoForm({ title: '', priority: 'Normal', reminderTime: '' })
                  }}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <form onSubmit={handleTodoSubmit} className="space-y-4">
                {/* Title */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={todoForm.title}
                    onChange={(e) => setTodoForm({ ...todoForm, title: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter todo title"
                  />
                </div>

                {/* Priority */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Priority
                  </label>
                  <select
                    value={todoForm.priority}
                    onChange={(e) => setTodoForm({ ...todoForm, priority: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="Low">Low</option>
                    <option value="Normal">Normal</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

                {/* Reminder Time */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Reminder Time
                  </label>
                  <input
                    type="datetime-local"
                    value={todoForm.reminderTime}
                    onChange={(e) => setTodoForm({ ...todoForm, reminderTime: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowTodoModal(false)
                      setTodoForm({ title: '', priority: 'Normal', reminderTime: '' })
                    }}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-colors"
                  >
                    Add Todo
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}


    </div >
  )
}

export default TeacherDashboard