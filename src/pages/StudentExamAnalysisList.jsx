import {
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  ChevronRight,
  Clock,
  RefreshCw,
  Search,
  Target,
  TrendingUp
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { API_BASE_URL } from '../config/api'

const StudentExamAnalysisList = () => {
  const navigate = useNavigate()
  const [attempts, setAttempts] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const ITEMS_PER_PAGE = 10

  const fetchHistory = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true)
      else setLoading(true)
      setError(null)

      const token = localStorage.getItem('accessToken')
      if (!token) {
        setError('Please login to view exam analysis')
        return
      }

      const res = await fetch(`${API_BASE_URL}/exam-attempts/history`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (!res.ok) throw new Error('Failed to load attempted exams')

      const raw = await res.json()
      const list = Array.isArray(raw) ? raw : (raw.attempts || raw.data || [])
      setAttempts(list)
    } catch (err) {
      console.error('Error loading exam analysis list:', err)
      setError(err.message || 'Failed to load exam analysis')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchHistory()
  }, [])

  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm])

  const filteredAttempts = useMemo(() => {
    const term = searchTerm.trim().toLowerCase()
    if (!term) return attempts
    return attempts.filter((a) =>
      (a.exam?.title || a.examTitle || '').toLowerCase().includes(term)
    )
  }, [attempts, searchTerm])

  const totalPages = Math.ceil(filteredAttempts.length / ITEMS_PER_PAGE)
  const safePage = totalPages > 0 ? Math.min(currentPage, totalPages) : 1
  const paginatedAttempts = filteredAttempts.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  )

  const summaryStats = useMemo(() => {
    if (attempts.length === 0) {
      return { total: 0, avgPct: 0, bestPct: 0, totalMinutes: 0 }
    }
    let sumPct = 0
    let bestPct = 0
    let totalSeconds = 0

    attempts.forEach((a) => {
      const s = a.summary || {}
      const pct = s.totalMarks > 0 ? (s.score / s.totalMarks) * 100 : (s.accuracy || 0)
      sumPct += pct
      if (pct > bestPct) bestPct = pct
      totalSeconds += Number(s.totalTimeTaken || 0)
    })

    return {
      total: attempts.length,
      avgPct: Math.round(sumPct / attempts.length),
      bestPct: Math.round(bestPct),
      totalMinutes: Math.round(totalSeconds / 60)
    }
  }, [attempts])

  const formatTime = (seconds) => {
    if (!seconds) return '0m 0s'
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}m ${secs}s`
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return '—'
    const d = new Date(dateStr)
    if (Number.isNaN(d.getTime())) return '—'
    return d.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 rounded-2xl p-6 text-white shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/20 text-white mb-2">
            Performance Analytics
          </span>
          <h1 className="text-2xl font-bold">My Exam Analysis</h1>
          <p className="text-sm text-white/85 mt-1">
            Select any attempted exam below to inspect detailed score, accuracy, rank &amp; question-wise breakdown.
          </p>
        </div>
        <button
          onClick={() => fetchHistory(true)}
          disabled={refreshing}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-medium transition-colors self-start sm:self-center"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Exams Analyzed</p>
            <p className="text-3xl font-bold text-gray-900 mt-1">{summaryStats.total}</p>
            <p className="text-xs text-gray-500 mt-1">Completed attempts</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <BookOpen className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Average Score</p>
            <p className="text-3xl font-bold text-blue-600 mt-1">{summaryStats.avgPct}%</p>
            <p className="text-xs text-gray-500 mt-1">Across all attempts</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Best Score</p>
            <p className="text-3xl font-bold text-emerald-600 mt-1">{summaryStats.bestPct}%</p>
            <p className="text-xs text-gray-500 mt-1">Highest percentage</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Award className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Time Spent</p>
            <p className="text-3xl font-bold text-purple-600 mt-1">{summaryStats.totalMinutes}m</p>
            <p className="text-xs text-gray-500 mt-1">Total exam time</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search attempted exam by title..."
            className="w-full pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <span className="text-xs font-medium text-gray-500">
          {filteredAttempts.length} exam attempt{filteredAttempts.length === 1 ? '' : 's'} found
        </span>
      </div>

      {/* Attempts List */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-12 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
          <span className="ml-3 text-sm text-gray-600">Loading your exam attempts...</span>
        </div>
      ) : error ? (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">{error}</div>
      ) : paginatedAttempts.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
          <BarChart3 className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-gray-900">No attempted exams found</h3>
          <p className="text-sm text-gray-500 mt-1">
            Attempt a quiz first to view detailed performance analytics here.
          </p>
          <button
            onClick={() => navigate('/browse-quizzes')}
            className="mt-4 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700"
          >
            Browse Quizzes
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {paginatedAttempts.map((attempt, idx) => {
            const id = attempt.attemptId || attempt._id
            const s = attempt.summary || {}
            const pct = s.totalMarks > 0 ? ((s.score / s.totalMarks) * 100).toFixed(1) : Number(s.accuracy || 0).toFixed(1)
            const passed = Number(pct) >= 40
            return (
              <div
                key={id || idx}
                onClick={() => navigate(`/exam-analysis/${id}`)}
                className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-gray-900 truncate">
                      {attempt.exam?.title || attempt.examTitle || 'Exam'}
                    </h3>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        passed ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                      }`}
                    >
                      {pct}%
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {formatDate(s.submittedAt || attempt.submittedAt || attempt.createdAt)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {formatTime(s.totalTimeTaken)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Target className="w-3.5 h-3.5" />
                      Accuracy: {Number(s.accuracy || 0).toFixed(1)}%
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-4 flex-shrink-0">
                  <div className="flex items-center gap-4 text-xs">
                    <div className="text-center px-3 py-1.5 rounded-xl bg-gray-50 border border-gray-100">
                      <p className="text-gray-500">Score</p>
                      <p className="font-bold text-gray-900">{s.score ?? 0} / {s.totalMarks ?? 0}</p>
                    </div>
                    <div className="text-center px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-100">
                      <p className="text-emerald-700">Correct</p>
                      <p className="font-bold text-emerald-700">{s.correctCount ?? 0}</p>
                    </div>
                    <div className="text-center px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-100">
                      <p className="text-rose-700">Wrong</p>
                      <p className="font-bold text-rose-700">{s.wrongCount ?? 0}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      navigate(`/exam-analysis/${id}`)
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 transition-colors"
                  >
                    <BarChart3 className="w-4 h-4" />
                    View Analysis
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )
          })}

          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-3 text-sm">
              <span className="text-gray-500">
                Showing {(safePage - 1) * ITEMS_PER_PAGE + 1}–{Math.min(safePage * ITEMS_PER_PAGE, filteredAttempts.length)} of {filteredAttempts.length}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={safePage === 1}
                  className="px-3 py-1.5 rounded-lg border border-gray-300 bg-white text-xs font-medium disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="text-xs font-semibold text-gray-700">
                  Page {safePage} of {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage === totalPages}
                  className="px-3 py-1.5 rounded-lg border border-gray-300 bg-white text-xs font-medium disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default StudentExamAnalysisList
