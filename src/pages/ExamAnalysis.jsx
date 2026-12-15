import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Award,
  CheckCircle,
  XCircle,
  Clock,
  Target,
  TrendingUp,
  Users,
  BarChart3,
  ArrowLeft,
  Loader,
  AlertCircle,
  Trophy,
  Calendar,
  PieChart
} from 'lucide-react'
import {
  PieChart as RechartsPie,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  RadialBarChart,
  RadialBar
} from 'recharts'
import { API_BASE_URL } from '../config/api';


const ExamAnalysis = () => {
  const { attemptId } = useParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [analysisData, setAnalysisData] = useState(null)

  useEffect(() => {
    fetchAnalysisData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attemptId])

  const fetchAnalysisData = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('accessToken')

      if (!token) {
        setError('Please login to view analysis')
        return
      }

      // Fetch exam attempt history
      const response = await fetch(`${API_BASE_URL}/exam-attempts/history`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error('Failed to fetch exam analysis')
      }

      const raw = await response.json()
      const attempts = Array.isArray(raw) ? raw : (raw.attempts || raw.data || [])
      console.log('All attempts:', attempts)

      // Find the specific attempt
      let attempt;
      if (attemptId === 'latest') {
        // Get the most recent attempt
        attempt = attempts.sort((a, b) => new Date(b.submittedAt || b.createdAt) - new Date(a.submittedAt || a.createdAt))[0]
        console.log('Using latest attempt:', attempt)
      } else {
        attempt = attempts.find(a => a.attemptId === attemptId || a._id === attemptId)
      }

      if (!attempt) {
        setError('Exam attempt not found')
        return
      }

      console.log('Found attempt:', attempt)

      // Transform data for display
      const summary = attempt.summary || {}
      const exam = attempt.exam || {}

      const analysis = {
        attemptId: attempt.attemptId || attempt._id,
        examTitle: exam.title || 'Exam',
        examId: exam._id,
        submittedAt: summary.submittedAt || attempt.submittedAt,
        score: summary.score || 0,
        totalMarks: summary.totalMarks || 0,
        percentage: summary.totalMarks > 0 ? ((summary.score / summary.totalMarks) * 100).toFixed(2) : 0,
        correctCount: summary.correctCount || 0,
        wrongCount: summary.wrongCount || 0,
        unattemptedQuestions: summary.unattemptedQuestions || 0,
        totalQuestions: summary.totalQuestions || 0,
        attemptedQuestions: summary.attemptedQuestions || 0,
        accuracy: summary.accuracy || 0,
        totalTimeTaken: summary.totalTimeTaken || 0,
        rank: summary.rank || 0,
        totalParticipants: summary.totalParticipants || 0,
        answers: attempt.answers || []
      }

      setAnalysisData(analysis)
      setError(null)
    } catch (err) {
      console.error('Error fetching analysis:', err)
      setError(err.message || 'Failed to load exam analysis')
    } finally {
      setLoading(false)
    }
  }

  const formatTime = (seconds) => {
    if (!seconds) return '0m 0s'
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}m ${secs}s`
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return date.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getPerformanceColor = (percentage) => {
    if (percentage >= 80) return 'text-green-600'
    if (percentage >= 60) return 'text-blue-600'
    if (percentage >= 40) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getPerformanceBg = (percentage) => {
    if (percentage >= 80) return 'bg-green-50 border-green-200'
    if (percentage >= 60) return 'bg-blue-50 border-blue-200'
    if (percentage >= 40) return 'bg-yellow-50 border-yellow-200'
    return 'bg-red-50 border-red-200'
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-12 h-12 animate-spin text-blue-500 mx-auto mb-4" />
          <p className="text-gray-600">Loading exam analysis...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-xl font-semibold text-gray-900 mb-2">Error</h1>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => navigate('/my-results')}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Go to My Results
          </button>
        </div>
      </div>
    )
  }

  if (!analysisData) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 pb-8">
      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Header Card */}
        <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-2xl p-8 text-white shadow-2xl relative overflow-hidden">
          {/* Decorative circles */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full -ml-24 -mb-24"></div>
          
          <div className="relative z-10">
            <button
              onClick={() => navigate('/my-results')}
              className="flex items-center space-x-2 text-white/90 hover:text-white mb-6 transition-colors bg-white/10 px-4 py-2 rounded-lg hover:bg-white/20"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="font-medium">Back to Results</span>
            </button>
            
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              <div className="flex-1">
                <h1 className="text-4xl font-bold mb-3 flex items-center gap-3">
                  <Trophy className="w-10 h-10" />
                  {analysisData.examTitle}
                </h1>
                <div className="flex flex-wrap items-center gap-4 text-white/90">
                  <div className="flex items-center space-x-2 bg-white/10 px-3 py-1.5 rounded-lg">
                    <Calendar className="w-4 h-4" />
                    <span className="text-sm font-medium">{formatDate(analysisData.submittedAt)}</span>
                  </div>
                  <div className="flex items-center space-x-2 bg-white/10 px-3 py-1.5 rounded-lg">
                    <Clock className="w-4 h-4" />
                    <span className="text-sm font-medium">Time: {formatTime(analysisData.totalTimeTaken)}</span>
                  </div>
                </div>
              </div>
              
              <div className="text-center md:text-right">
                <div className="inline-block bg-white/20 backdrop-blur-sm rounded-2xl px-8 py-6 border-2 border-white/30">
                  <div className={`text-6xl font-black mb-2 ${
                    analysisData.percentage >= 80 ? 'text-green-300' :
                    analysisData.percentage >= 60 ? 'text-blue-300' :
                    analysisData.percentage >= 40 ? 'text-yellow-300' : 'text-red-300'
                  }`}>
                    {analysisData.percentage}%
                  </div>
                  <div className="text-white/90 text-sm font-semibold uppercase tracking-wider">Overall Score</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Performance Metrics with Visual Bars */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Correct Answers */}
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all border border-green-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">Correct Answers</h3>
              <div className="bg-green-500 p-3 rounded-xl shadow-md">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
            </div>
            <div className="text-5xl font-black text-green-600 mb-2">{analysisData.correctCount}</div>
            <div className="text-sm text-gray-600 font-medium mb-4">
              {analysisData.totalQuestions > 0 
                ? `${((analysisData.correctCount / analysisData.totalQuestions) * 100).toFixed(1)}% of total`
                : '0% of total'}
            </div>
            {/* Progress Bar */}
            <div className="w-full bg-green-200 rounded-full h-4 overflow-hidden shadow-inner">
              <div 
                className="bg-gradient-to-r from-green-500 to-emerald-600 h-4 rounded-full transition-all duration-1000 ease-out shadow-lg"
                style={{ 
                  width: `${analysisData.totalQuestions > 0 ? (analysisData.correctCount / analysisData.totalQuestions) * 100 : 0}%` 
                }}
              />
            </div>
          </div>

          {/* Wrong Answers */}
          <div className="bg-gradient-to-br from-red-50 to-rose-50 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all border border-red-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">Wrong Answers</h3>
              <div className="bg-red-500 p-3 rounded-xl shadow-md">
                <XCircle className="w-6 h-6 text-white" />
              </div>
            </div>
            <div className="text-5xl font-black text-red-600 mb-2">{analysisData.wrongCount}</div>
            <div className="text-sm text-gray-600 font-medium mb-4">
              {analysisData.totalQuestions > 0 
                ? `${((analysisData.wrongCount / analysisData.totalQuestions) * 100).toFixed(1)}% of total`
                : '0% of total'}
            </div>
            {/* Progress Bar */}
            <div className="w-full bg-red-200 rounded-full h-4 overflow-hidden shadow-inner">
              <div 
                className="bg-gradient-to-r from-red-500 to-rose-600 h-4 rounded-full transition-all duration-1000 ease-out shadow-lg"
                style={{ 
                  width: `${analysisData.totalQuestions > 0 ? (analysisData.wrongCount / analysisData.totalQuestions) * 100 : 0}%` 
                }}
              />
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart - Question Distribution */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center space-x-3 mb-4">
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-2.5 rounded-xl shadow-sm">
              <PieChart className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">Question Distribution</h3>
              <p className="text-xs text-gray-500">Score: {analysisData.score} / {analysisData.totalMarks} marks</p>
            </div>
          </div>
          {(() => {
            const pieData = [
              { name: 'Correct', value: analysisData.correctCount, color: '#10b981' },
              { name: 'Wrong', value: analysisData.wrongCount, color: '#ef4444' },
              { name: 'Unattempted', value: analysisData.unattemptedQuestions, color: '#9ca3af' }
            ].filter(d => d.value > 0)
            if (pieData.length === 0) {
              return <div className="h-[260px] flex items-center justify-center text-sm text-gray-400">No question data</div>
            }
            return (
              <ResponsiveContainer width="100%" height={260}>
                <RechartsPie>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={95}
                    paddingAngle={pieData.length > 1 ? 3 : 0}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </RechartsPie>
              </ResponsiveContainer>
            )
          })()}
        </div>

        {/* Bar Chart - Performance Comparison */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center space-x-3 mb-4">
            <div className="bg-gradient-to-br from-blue-500 to-cyan-600 p-2.5 rounded-xl shadow-sm">
              <BarChart3 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">Performance Overview</h3>
              <p className="text-xs text-gray-500">
                Rank: {analysisData.rank ? `#${analysisData.rank} of ${analysisData.totalParticipants}` : '—'} • Accuracy: {Number(analysisData.accuracy || 0).toFixed(1)}%
              </p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart
              data={[
                {
                  name: 'Questions',
                  Correct: analysisData.correctCount,
                  Wrong: analysisData.wrongCount,
                  Unattempted: analysisData.unattemptedQuestions
                }
              ]}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Bar dataKey="Correct" fill="#10b981" radius={[8, 8, 0, 0]} />
              <Bar dataKey="Wrong" fill="#ef4444" radius={[8, 8, 0, 0]} />
              <Bar dataKey="Unattempted" fill="#9ca3af" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Additional Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Accuracy with Radial Chart */}
        <div className="bg-white rounded-xl p-6 shadow-md">
          <div className="flex items-center space-x-3 mb-4">
            <Target className="w-6 h-6 text-blue-600" />
            <h3 className="text-lg font-semibold text-gray-900">Accuracy</h3>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-3xl font-bold text-blue-600">{analysisData.accuracy.toFixed(2)}%</div>
              <div className="text-sm text-gray-600 mt-1">
                Based on attempted questions
              </div>
            </div>
            <div className="w-32 h-32">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart
                  cx="50%"
                  cy="50%"
                  innerRadius="60%"
                  outerRadius="100%"
                  barSize={15}
                  data={[{ name: 'Accuracy', value: analysisData.accuracy, fill: '#3b82f6' }]}
                  startAngle={90}
                  endAngle={-270}
                >
                  <RadialBar
                    minAngle={15}
                    background
                    clockWise
                    dataKey="value"
                  />
                  <text
                    x="50%"
                    y="50%"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="text-2xl font-bold"
                    fill="#3b82f6"
                  >
                    {analysisData.accuracy.toFixed(0)}%
                  </text>
                </RadialBarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Question Stats */}
        <div className="bg-white rounded-xl p-6 shadow-md">
          <div className="flex items-center space-x-3 mb-4">
            <BarChart3 className="w-6 h-6 text-purple-600" />
            <h3 className="text-lg font-semibold text-gray-900">Question Statistics</h3>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Total Questions</span>
              <span className="font-semibold text-gray-900">{analysisData.totalQuestions}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Attempted</span>
              <span className="font-semibold text-green-600">{analysisData.attemptedQuestions}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Unattempted</span>
              <span className="font-semibold text-gray-600">{analysisData.unattemptedQuestions}</span>
            </div>
            <div className="pt-3 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Attempt Rate</span>
                <span className="font-semibold text-blue-600">
                  {analysisData.totalQuestions > 0 
                    ? `${((analysisData.attemptedQuestions / analysisData.totalQuestions) * 100).toFixed(1)}%`
                    : '0%'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Performance Insights */}
      <div className="bg-white rounded-xl p-6 shadow-md">
        <div className="flex items-center space-x-3 mb-4">
          <TrendingUp className="w-6 h-6 text-indigo-600" />
          <h3 className="text-lg font-semibold text-gray-900">Performance Insights</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-blue-50 rounded-lg">
            <div className="text-sm text-gray-600 mb-1">Strengths</div>
            <div className="font-semibold text-gray-900">
              {analysisData.percentage >= 80 
                ? 'Excellent performance! Keep it up!'
                : analysisData.percentage >= 60
                ? 'Good understanding of concepts'
                : 'Room for improvement'}
            </div>
          </div>
          <div className="p-4 bg-orange-50 rounded-lg">
            <div className="text-sm text-gray-600 mb-1">Areas to Improve</div>
            <div className="font-semibold text-gray-900">
              {analysisData.wrongCount > analysisData.correctCount
                ? 'Focus on concept clarity'
                : analysisData.unattemptedQuestions > 5
                ? 'Work on time management'
                : 'Practice more questions'}
            </div>
          </div>
        </div>
      </div>

      {/* Question-by-Question Review */}
      {Array.isArray(analysisData.answers) && analysisData.answers.length > 0 && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900">Question-wise Review</h3>
            <span className="text-xs text-gray-500">{analysisData.answers.length} answered</span>
          </div>
          <div className="space-y-3">
            {analysisData.answers.map((ans, idx) => (
              <div
                key={ans.questionId || idx}
                className={`p-4 rounded-xl border ${
                  ans.isCorrect ? 'bg-emerald-50/50 border-emerald-200' : 'bg-rose-50/50 border-rose-200'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-gray-900">
                      Q{idx + 1}. {ans.questionText || 'Question'}
                    </p>
                    <p className="text-xs text-gray-600 mt-1">
                      Your Answer:{' '}
                      <span className="font-semibold text-gray-900">
                        {Array.isArray(ans.studentAnswer) ? ans.studentAnswer.join(', ') : (ans.studentAnswer || '—')}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-xs text-gray-500">{ans.timeTaken || 0}s</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        ans.isCorrect ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {ans.isCorrect ? `+${ans.marksObtained || 0} Correct` : 'Wrong'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex items-center justify-center gap-4">
        <button
          onClick={() => navigate('/my-results')}
          className="flex items-center space-x-2 bg-gray-600 text-white px-6 py-3 rounded-lg hover:bg-gray-700 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Results</span>
        </button>
        <button
          onClick={() => navigate('/browse-quizzes')}
          className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Award className="w-5 h-5" />
          <span>Take More Exams</span>
        </button>
      </div>
      </div>
    </div>
  )
}

export default ExamAnalysis
