import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  FileText,
  GraduationCap,
  HelpCircle,
  KeyRound,
  Layers,
  Plus,
  RefreshCw,
  TrendingUp,
  Users
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { API_BASE_URL } from '../config/api'
import { useAuth } from '../contexts/AuthContext'

const TeacherDashboard = () => {
  const navigate = useNavigate()
  const { user } = useAuth()

  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState(null)

  const [stats, setStats] = useState({
    totalExams: 0,
    activeExams: 0,
    totalQuestions: 0,
    totalStudents: 0,
    runningExams: 0
  })
  const [recentQuizzes, setRecentQuizzes] = useState([])
  const [upcomingExams, setUpcomingExams] = useState([])
  const [recentResults, setRecentResults] = useState([])
  const [attendanceData, setAttendanceData] = useState([])

  const fetchDashboardData = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true)
      else setLoading(true)
      setError(null)

      const token = localStorage.getItem('accessToken')
      if (!token) {
        setError('Please login to view dashboard')
        return
      }

      let currentUserId = user?.id || user?._id || null
      if (!currentUserId) {
        try {
          const payload = JSON.parse(atob(token.split('.')[1]))
          currentUserId = payload.id || payload._id
        } catch {
          // ignore decode error
        }
      }

      const headers = { Authorization: `Bearer ${token}` }

      // Fetch only the 3 essential endpoints in parallel for fast loading
      const [statsRes, examsRes, analyticsRes] = await Promise.allSettled([
        fetch(`${API_BASE_URL}/teacher/stats`, { headers }),
        fetch(`${API_BASE_URL}/exams/list`, { headers }),
        fetch(`${API_BASE_URL}/teacher/secondary-analytics`, { headers })
      ])

      let totalExams = 0
      let activeExams = 0
      let totalQuestions = 0
      let totalStudents = 0

      if (statsRes.status === 'fulfilled' && statsRes.value.ok) {
        const sData = await statsRes.value.json()
        totalExams = sData.totalExams || 0
        activeExams = sData.activeExams || 0
        totalQuestions = sData.totalQuestions || 0
        totalStudents = sData.totalStudents || 0
      }

      let runningExams = 0
      if (examsRes.status === 'fulfilled' && examsRes.value.ok) {
        const rawExams = await examsRes.value.json()
        const allExams = Array.isArray(rawExams) ? rawExams : (rawExams.exams || rawExams.data || [])
        const myExams = currentUserId
          ? allExams.filter((e) => (e.createdBy?._id || e.createdBy) === currentUserId)
          : allExams

        const now = new Date()
        runningExams = myExams.filter((e) => {
          const start = e.startTime ? new Date(e.startTime) : null
          const end = e.endTime ? new Date(e.endTime) : null
          if (!start && !end) return e.isPublished
          if (start && end) return now >= start && now <= end
          if (start) return now >= start
          return now <= end
        }).length

        setRecentQuizzes(
          [...myExams]
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 5)
        )

        setUpcomingExams(
          myExams
            .filter((e) => e.startTime && new Date(e.startTime) > now)
            .sort((a, b) => new Date(a.startTime) - new Date(b.startTime))
            .slice(0, 4)
        )

        if (!totalExams) totalExams = myExams.length
      }

      if (analyticsRes.status === 'fulfilled' && analyticsRes.value.ok) {
        const aData = await analyticsRes.value.json()
        setAttendanceData(Array.isArray(aData.examAttendance) ? aData.examAttendance : [])
        setRecentResults(Array.isArray(aData.recentResults) ? aData.recentResults.slice(0, 6) : [])
      }

      setStats({
        totalExams,
        activeExams,
        totalQuestions,
        totalStudents,
        runningExams
      })
    } catch (err) {
      console.error('Teacher dashboard load error:', err)
      setError('Failed to load dashboard data')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [user])

  useEffect(() => {
    fetchDashboardData()
  }, [fetchDashboardData])

  const formatDate = (dateStr) => {
    if (!dateStr) return '—'
    const d = new Date(dateStr)
    if (Number.isNaN(d.getTime())) return '—'
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
  }

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-32 rounded-2xl bg-gradient-to-r from-indigo-100 to-blue-100" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-white border border-gray-200 p-5" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="h-72 rounded-2xl bg-white border border-gray-200" />
          <div className="h-72 rounded-2xl bg-white border border-gray-200" />
        </div>
      </div>
    )
  }

  const kpiCards = [
    {
      label: 'My Quizzes',
      value: stats.totalExams,
      sub: `${stats.activeExams} published`,
      icon: BookOpen,
      bg: 'bg-indigo-50 text-indigo-600',
      path: '/my-quizzes'
    },
    {
      label: 'My Questions',
      value: stats.totalQuestions,
      sub: 'Question bank items',
      icon: HelpCircle,
      bg: 'bg-emerald-50 text-emerald-600',
      path: '/questions'
    },
    {
      label: 'Students Attempted',
      value: stats.totalStudents,
      sub: 'Unique participants',
      icon: Users,
      bg: 'bg-blue-50 text-blue-600',
      path: '/exam-results'
    },
    {
      label: 'Live / Running Exams',
      value: stats.runningExams,
      sub: 'Currently active',
      icon: Clock,
      bg: 'bg-amber-50 text-amber-600',
      path: '/my-quizzes'
    }
  ]

  const quickActions = [
    { label: 'Create Quiz', icon: Plus, path: '/create-quiz', color: 'bg-indigo-600 text-white hover:bg-indigo-700' },
    { label: 'Add Questions', icon: FileText, path: '/questions', color: 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50' },
    { label: 'Exam Results', icon: Award, path: '/exam-results', color: 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50' },
    { label: 'Answer Keys', icon: KeyRound, path: '/answer-keys', color: 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50' },
    { label: 'Categories & Subjects', icon: Layers, path: '/categories-subjects', color: 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50' },
    { label: 'Classes & Batches', icon: GraduationCap, path: '/classes-batches-levels', color: 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50' }
  ]

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 rounded-2xl p-6 text-white shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/20 text-white mb-2">
            School Teacher Portal
          </span>
          <h1 className="text-2xl font-bold">Welcome back, {user?.name || 'Teacher'}!</h1>
          <p className="text-sm text-white/85 mt-1">
            Manage your quizzes, question bank, classes &amp; student results in one place.
          </p>
        </div>
        <div className="flex items-center gap-2.5 self-start sm:self-center">
          <button
            onClick={() => fetchDashboardData(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-medium transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={() => navigate('/create-quiz')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-indigo-700 hover:bg-indigo-50 text-sm font-semibold shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            Create Quiz
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon
          return (
            <button
              key={card.label}
              onClick={() => navigate(card.path)}
              className="text-left bg-white rounded-2xl border border-gray-200 p-5 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all flex items-center justify-between"
            >
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">{card.label}</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{card.value}</p>
                <p className="text-xs text-gray-500 mt-1">{card.sub}</p>
              </div>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${card.bg}`}>
                <Icon className="w-6 h-6" />
              </div>
            </button>
          )
        })}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Quick Actions</p>
        <div className="flex flex-wrap gap-2.5">
          {quickActions.map((action) => {
            const Icon = action.icon
            return (
              <button
                key={action.label}
                onClick={() => navigate(action.path)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${action.color}`}
              >
                <Icon className="w-4 h-4" />
                {action.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Main 2-Column Section: Recent Quizzes & Recent Results */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Recent Quizzes */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-600" />
              <h2 className="text-base font-bold text-gray-900">Recent Quizzes</h2>
            </div>
            <button
              onClick={() => navigate('/my-quizzes')}
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              View All
            </button>
          </div>

          {recentQuizzes.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-10 text-center">
              <BookOpen className="w-8 h-8 text-gray-300 mb-2" />
              <p className="text-sm text-gray-500">No quizzes created yet.</p>
              <button
                onClick={() => navigate('/create-quiz')}
                className="mt-3 text-xs font-semibold text-indigo-600 hover:underline"
              >
                + Create your first quiz
              </button>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {recentQuizzes.map((quiz) => (
                <div
                  key={quiz._id}
                  onClick={() => navigate('/my-quizzes')}
                  className="py-3 flex items-center justify-between gap-3 cursor-pointer hover:bg-gray-50 px-2 rounded-lg transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{quiz.title}</p>
                    <p className="text-xs text-gray-500 mt-0.5 truncate">
                      {quiz.subject?.name || quiz.category?.name || 'General'} • {quiz.duration || 0} mins • {quiz.totalMarks || 0} marks
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold flex-shrink-0 ${
                      quiz.isPublished !== false
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {quiz.isPublished !== false ? 'Active' : 'Draft'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Exam Results */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-emerald-600" />
              <h2 className="text-base font-bold text-gray-900">Recent Student Results</h2>
            </div>
            <button
              onClick={() => navigate('/exam-results')}
              className="text-xs font-semibold text-indigo-600 hover:underline"
            >
              View All
            </button>
          </div>

          {recentResults.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-10 text-center">
              <Award className="w-8 h-8 text-gray-300 mb-2" />
              <p className="text-sm text-gray-500">No student exam attempts yet.</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {recentResults.map((res, idx) => {
                const pct = Math.round(res.percentage ?? res.score ?? 0)
                const passed = res.status === 'Pass' || res.isPassed || pct >= 40
                return (
                  <div key={res._id || idx} className="py-3 flex items-center justify-between gap-3 px-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">
                        {res.studentName || res.student?.name || 'Student'}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {res.examTitle || res.exam?.title || 'Exam'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-sm font-bold text-gray-900">{pct}%</span>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${
                          passed ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                        }`}
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        {passed ? 'Pass' : 'Fail'}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Row: Monthly Activity Chart & Upcoming Exams */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-indigo-600" />
            <h2 className="text-base font-bold text-gray-900">Exam Activity (Monthly Attempts)</h2>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={attendanceData}>
                <defs>
                  <linearGradient id="teacherAttemptsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="present"
                  name="Attempts"
                  stroke="#6366f1"
                  strokeWidth={2}
                  fill="url(#teacherAttemptsGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm flex flex-col">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-5 h-5 text-amber-600" />
            <h2 className="text-base font-bold text-gray-900">Upcoming Exams</h2>
          </div>
          {upcomingExams.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-8 text-center">
              <Calendar className="w-8 h-8 text-gray-300 mb-2" />
              <p className="text-sm text-gray-500">No upcoming scheduled exams.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {upcomingExams.map((exam) => (
                <div key={exam._id} className="p-3 rounded-xl bg-gray-50 border border-gray-100">
                  <p className="text-sm font-semibold text-gray-900 truncate">{exam.title}</p>
                  <p className="text-xs text-gray-500 mt-1 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-amber-500" />
                    {formatDate(exam.startTime)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default TeacherDashboard
