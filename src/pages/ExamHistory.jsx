import {
  ArrowLeft,
  BookOpen,
  Calendar,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  FileText,
  Filter,
  RefreshCw,
  Timer
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AnswerKeyViewer from '../components/AnswerKeyViewer'

const API_BASE_URL = 'https://a2.onetradebot.com/api'

const ExamHistory = () => {
  const navigate = useNavigate()
  const token = localStorage.getItem('accessToken')

  const [examHistory, setExamHistory] = useState([])
  const [answerKeys, setAnswerKeys] = useState({})
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all') // all, submitted, inProgress
  const [showAnswerKeyModal, setShowAnswerKeyModal] = useState(false)
  const [selectedExam, setSelectedExam] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 20

  useEffect(() => {
    fetchExamHistory()
  }, [])

  const fetchExamHistory = async () => {
    try {
      setLoading(true)

      // Fetch exam history
      const historyRes = await fetch(`${API_BASE_URL}/exam-attempts/history`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (historyRes.ok) {
        const history = await historyRes.json()
        console.log('📋 Exam history from API:', history)
        setExamHistory(history)

        // Fetch answer keys for submitted exams (those with submittedAt)
        const submittedExams = history.filter(h => h.submittedAt || h.status === 'submitted')
        console.log('✅ Submitted exams:', submittedExams.length)

        const answerKeyPromises = submittedExams.map(async (attempt) => {
          try {
            const examId = attempt.exam?._id || attempt.exam
            const res = await fetch(`${API_BASE_URL}/answer-keys/${examId}`, {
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
    } catch (err) {
      console.error('Error fetching exam history:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleViewAnswerKey = (exam) => {
    setSelectedExam(exam)
    setShowAnswerKeyModal(true)
  }

  // Helper function to check if exam has expired
  const isExamExpired = (attempt) => {
    if (attempt.status === 'submitted') return false

    const exam = attempt.exam
    const now = new Date()

    // Try to determine exam start time from multiple sources
    let examStartTime = null

    // Priority 1: Use exam's scheduled start time
    if (exam?.startTime) {
      examStartTime = new Date(exam.startTime)
    } else if (exam?.scheduledDate) {
      examStartTime = new Date(exam.scheduledDate)
    } else if (attempt.startedAt) {
      // Priority 2: Use when student actually started the exam
      examStartTime = new Date(attempt.startedAt)
    } else if (attempt.createdAt) {
      // Priority 3: Use attempt creation time
      examStartTime = new Date(attempt.createdAt)
    }

    if (examStartTime) {
      const duration = exam?.duration || 60 // Duration in minutes, default 60
      const examEndTime = new Date(examStartTime.getTime() + duration * 60000)

      // If current time is past exam end time, it's expired
      return now > examEndTime
    }

    return false
  }

  // Helper function to get display status
  const getDisplayStatus = (attempt) => {
    // If submittedAt exists, it means exam is submitted
    if (attempt.submittedAt) return 'submitted'
    if (attempt.status === 'submitted') return 'submitted'
    if (isExamExpired(attempt)) return 'expired'
    return 'started'
  }

  const filteredHistory = examHistory.filter(attempt => {
    const displayStatus = getDisplayStatus(attempt)
    if (filter === 'submitted') return displayStatus === 'submitted'
    if (filter === 'inProgress') return displayStatus === 'started'
    return true
  })

  // Pagination calculations
  const totalPages = Math.ceil(filteredHistory.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedHistory = filteredHistory.slice(startIndex, endIndex)

  // Reset to page 1 when filter changes
  useEffect(() => {
    setCurrentPage(1)
  }, [filter])

  const stats = {
    total: examHistory.length,
    submitted: examHistory.filter(h => getDisplayStatus(h) === 'submitted').length,
    inProgress: examHistory.filter(h => getDisplayStatus(h) === 'started').length
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => navigate('/user-dashboard')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Exam History</h1>
            <p className="text-sm text-gray-600">View all your exam attempts and results</p>
          </div>
        </div>
        <button
          onClick={fetchExamHistory}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl p-6 card-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Attempts</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{stats.total}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-lg">
              <BookOpen className="w-8 h-8 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 card-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Submitted</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{stats.submitted}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 card-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">In Progress</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{stats.inProgress}</p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-lg">
              <Clock className="w-8 h-8 text-yellow-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white rounded-xl p-4 card-shadow">
        <div className="flex items-center space-x-2">
          <Filter className="w-5 h-5 text-gray-600" />
          <span className="font-medium text-gray-900">Filter:</span>
          <div className="flex space-x-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg transition-colors ${filter === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
            >
              All ({stats.total})
            </button>
            <button
              onClick={() => setFilter('submitted')}
              className={`px-4 py-2 rounded-lg transition-colors ${filter === 'submitted'
                ? 'bg-green-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
            >
              Submitted ({stats.submitted})
            </button>
            <button
              onClick={() => setFilter('inProgress')}
              className={`px-4 py-2 rounded-lg transition-colors ${filter === 'inProgress'
                ? 'bg-yellow-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
            >
              In Progress ({stats.inProgress})
            </button>
          </div>
        </div>
      </div>

      {/* Exam History List */}
      <div className="bg-white rounded-xl card-shadow">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Your Exam Attempts</h2>
          <p className="text-sm text-gray-600 mt-1">
            Showing {startIndex + 1}-{Math.min(endIndex, filteredHistory.length)} of {filteredHistory.length} attempts
          </p>
        </div>

        {loading ? (
          <div className="p-12 text-center">
            <RefreshCw className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-3" />
            <p className="text-gray-600">Loading exam history...</p>
          </div>
        ) : filteredHistory.length === 0 ? (
          <div className="p-12 text-center">
            <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Exams Found</h3>
            <p className="text-gray-600">
              {filter === 'all'
                ? 'You haven\'t attempted any exams yet'
                : `No ${filter === 'submitted' ? 'submitted' : 'in-progress'} exams found`}
            </p>
          </div>
        ) : (
          <>
            <div className="divide-y divide-gray-200">
              {paginatedHistory.map((attempt, index) => {
                const examId = attempt.exam?._id || attempt.exam
                const answerKey = answerKeys[examId]
                const displayStatus = getDisplayStatus(attempt)

                return (
                  <div key={index} className="p-6 hover:bg-gray-50 transition-colors">
                    <div className="flex items-start justify-between">
                      {/* Left Side - Exam Info */}
                      <div className="flex items-start space-x-4 flex-1">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${displayStatus === 'submitted' ? 'bg-green-100' :
                          displayStatus === 'expired' ? 'bg-gray-100' :
                            'bg-blue-100'
                          }`}>
                          {displayStatus === 'submitted' ? (
                            <CheckCircle className="w-6 h-6 text-green-600" />
                          ) : displayStatus === 'expired' ? (
                            <CheckCircle className="w-6 h-6 text-gray-600" />
                          ) : (
                            <Clock className="w-6 h-6 text-blue-600" />
                          )}
                        </div>

                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-900">
                            {attempt.exam?.title || 'Exam'}
                          </h3>

                          <div className="flex items-center space-x-4 mt-2 text-sm text-gray-600">
                            <div className="flex items-center space-x-1">
                              <Calendar className="w-4 h-4" />
                              <span>
                                {displayStatus === 'submitted'
                                  ? `Submitted: ${new Date(attempt.submittedAt || attempt.updatedAt).toLocaleString()}`
                                  : `Started: ${new Date(attempt.startedAt || attempt.createdAt).toLocaleString()}`}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center space-x-4 mt-2">
                            <div className="flex items-center space-x-1 text-sm text-gray-600">
                              <BookOpen className="w-4 h-4" />
                              <span>
                                {attempt.totalQuestions
                                  ? `${attempt.attemptedQuestions || 0}/${attempt.totalQuestions} Questions Answered`
                                  : `${attempt.answers?.length || 0} Questions Answered`
                                }
                              </span>
                            </div>
                            {attempt.exam?.duration && (
                              <div className="flex items-center space-x-1 text-sm text-gray-600">
                                <Timer className="w-4 h-4" />
                                <span>{attempt.exam.duration} minutes</span>
                              </div>
                            )}
                          </div>

                          {/* Status Badge */}
                          <div className="mt-3">
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${displayStatus === 'submitted'
                              ? 'bg-green-100 text-green-700'
                              : displayStatus === 'expired'
                                ? 'bg-gray-100 text-gray-700'
                                : 'bg-blue-100 text-blue-700'
                              }`}>
                              {displayStatus === 'submitted' ? 'Submitted' :
                                displayStatus === 'expired' ? 'Completed (Not Submitted)' :
                                  'In Progress'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Right Side - Actions */}
                      <div className="flex flex-col items-end space-y-2">
                        {/* Answer Key Button */}
                        {displayStatus === 'submitted' && answerKey && (
                          <div>
                            {answerKey.notYetPublished ? (
                              <div className="px-4 py-2 bg-gray-100 rounded-lg text-center">
                                <FileText className="w-5 h-5 text-gray-400 mx-auto mb-1" />
                                <div className="text-xs text-gray-600">Available Later</div>
                              </div>
                            ) : answerKey.data ? (
                              <button
                                onClick={() => handleViewAnswerKey(attempt.exam)}
                                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
                              >
                                <Eye className="w-4 h-4" />
                                <span>Answer Key</span>
                              </button>
                            ) : null}
                          </div>
                        )}

                        {/* Resume Exam Button - show for in-progress exams */}
                        {displayStatus === 'started' && (
                          <button
                            onClick={() => navigate(`/take-quiz/${examId}`)}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
                          >
                            <Clock className="w-4 h-4" />
                            <span>Resume Exam</span>
                          </button>
                        )}

                        {/* Resume Button for Expired (Not Submitted) Exams */}
                        {displayStatus === 'expired' && (
                          <button
                            onClick={() => navigate(`/take-quiz/${examId}`)}
                            className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors flex items-center space-x-2"
                          >
                            <RefreshCw className="w-4 h-4" />
                            <span>Resume Quiz</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="p-6 border-t border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-600">
                    Page {currentPage} of {totalPages}
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                      className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Previous</span>
                    </button>
                    <button
                      onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                      disabled={currentPage === totalPages}
                      className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Answer Key Modal */}
      {showAnswerKeyModal && selectedExam && (
        <AnswerKeyViewer
          examId={selectedExam._id || selectedExam}
          examTitle={selectedExam.title || 'Exam'}
          onClose={() => {
            setShowAnswerKeyModal(false)
            setSelectedExam(null)
          }}
        />
      )}
    </div>
  )
}

export default ExamHistory
