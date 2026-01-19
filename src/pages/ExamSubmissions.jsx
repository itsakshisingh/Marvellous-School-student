import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { 
  ArrowLeft,
  Search, 
  Filter, 
  Download, 
  RefreshCw,
  Eye,
  Users,
  Clock,
  Calendar,
  Award,
  CheckCircle,
  XCircle,
  AlertCircle,
  FileText,
  Loader,
  FileQuestion
} from 'lucide-react'

const API_BASE_URL = 'https://a2.onetradebot.com/api'

const ExamSubmissions = () => {
  const { examId } = useParams()
  const navigate = useNavigate()
  const token = localStorage.getItem('accessToken')
  
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [submissions, setSubmissions] = useState([])
  const [examDetails, setExamDetails] = useState(null)
  const [selectedSubmission, setSelectedSubmission] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [showQuestionsModal, setShowQuestionsModal] = useState(false)
  const [selectedAnswers, setSelectedAnswers] = useState(null)

  useEffect(() => {
    if (examId) {
      fetchExamDetails()
      fetchSubmissions()
    }
  }, [examId])

  const fetchExamDetails = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/exams/details/${examId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        setExamDetails(data)
      }
    } catch (err) {
      console.error('Error fetching exam details:', err)
    }
  }

  const fetchSubmissions = async () => {
    try {
      setLoading(true)
      // Fetch exam attempts by exam ID
      const res = await fetch(`${API_BASE_URL}/exam/by-exam/${examId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      
      if (res.ok) {
        const data = await res.json()
        setSubmissions(data)
      } else {
        console.error('Failed to fetch submissions')
      }
    } catch (err) {
      console.error('Error:', err)
      alert('Failed to load submissions')
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status) => {
    const statusConfig = {
      submitted: { color: 'bg-green-100 text-green-700', icon: CheckCircle, label: 'Submitted' },
      started: { color: 'bg-yellow-100 text-yellow-700', icon: Clock, label: 'In Progress' },
      pending: { color: 'bg-gray-100 text-gray-700', icon: AlertCircle, label: 'Pending' }
    }
    const config = statusConfig[status] || statusConfig.submitted
    const Icon = config.icon
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1 ${config.color}`}>
        <Icon className="w-3 h-3" />
        <span>{config.label}</span>
      </span>
    )
  }

  const getGradeBadge = (percentage) => {
    if (percentage >= 90) return { grade: 'A+', color: 'bg-green-500' }
    if (percentage >= 80) return { grade: 'A', color: 'bg-green-400' }
    if (percentage >= 70) return { grade: 'B', color: 'bg-blue-400' }
    if (percentage >= 60) return { grade: 'C', color: 'bg-yellow-400' }
    if (percentage >= 50) return { grade: 'D', color: 'bg-orange-400' }
    return { grade: 'F', color: 'bg-red-500' }
  }

  const filteredSubmissions = submissions.filter(submission => {
    const matchesSearch = submission.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         submission.user?.email?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || submission.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const stats = [
    { 
      title: 'Total Submissions', 
      value: submissions.length.toString(), 
      change: `${submissions.length} students`, 
      color: 'bg-blue-500', 
      icon: Users 
    },
    { 
      title: 'Completed', 
      value: submissions.filter(s => s.status === 'submitted').length.toString(), 
      change: `${submissions.length > 0 ? Math.round((submissions.filter(s => s.status === 'submitted').length / submissions.length) * 100) : 0}% submitted`, 
      color: 'bg-green-500', 
      icon: CheckCircle 
    },
    { 
      title: 'Total Questions', 
      value: examDetails?.questions?.length?.toString() || '0', 
      change: `${examDetails?.questions?.length || 0} questions`, 
      color: 'bg-yellow-500', 
      icon: Clock 
    },
    { 
      title: 'Average Score', 
      value: submissions.length > 0 
        ? Math.round(
            submissions.reduce((sum, s) => {
              const correctCount = s.answers?.filter(answer => 
                answer.answer === answer.question?.correctAnswer
              ).length || 0
              return sum + correctCount
            }, 0) / submissions.length
          ).toString() 
        : '0', 
      change: `Out of ${submissions.length > 0 && submissions[0]?.answers?.length ? submissions[0].answers.length : examDetails?.questions?.length || 0}`, 
      color: 'bg-purple-500', 
      icon: Award 
    }
  ]

  const SubmissionDetailsModal = ({ submission, onClose }) => {
    if (!submission) return null

    // Calculate correct answers dynamically
    const correctAnswersCount = submission.answers?.filter(answer => 
      answer.answer === answer.question?.correctAnswer
    ).length || 0
    
    const totalQuestions = submission.answers?.length || 0
    const percentage = totalQuestions > 0 
      ? Math.round((correctAnswersCount / totalQuestions) * 100) 
      : 0
    const gradeInfo = getGradeBadge(percentage)

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-semibold text-gray-900">Submission Details</h3>
                <p className="text-sm text-gray-600 mt-1">{submission.user?.name}</p>
              </div>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                <XCircle className="w-6 h-6" />
              </button>
            </div>
          </div>
          
          <div className="p-6 space-y-6">
            {/* Student Info */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-semibold text-gray-900 mb-3">Student Information</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-600">Name</label>
                  <p className="font-medium text-gray-900">{submission.user?.name || 'N/A'}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-600">Email</label>
                  <p className="font-medium text-gray-900">{submission.user?.email || 'N/A'}</p>
                </div>
              </div>
            </div>

            {/* Score Details */}
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-semibold text-gray-900">Score Summary</h4>
                <div className={`${gradeInfo.color} text-white px-4 py-2 rounded-lg font-bold text-lg`}>
                  {gradeInfo.grade}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <Award className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-gray-900">{correctAnswersCount}</p>
                  <p className="text-sm text-gray-600">Correct Answers</p>
                </div>
                <div className="text-center">
                  <Target className="w-8 h-8 text-green-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-gray-900">{percentage}%</p>
                  <p className="text-sm text-gray-600">Percentage</p>
                </div>
                <div className="text-center">
                  <FileText className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-gray-900">{totalQuestions}</p>
                  <p className="text-sm text-gray-600">Total Questions</p>
                </div>
              </div>
            </div>

            {/* Additional Details */}
            <div className="grid grid-cols-2 gap-4">
              <div className="border border-gray-200 rounded-lg p-4">
                <label className="text-sm text-gray-600 flex items-center space-x-2">
                  <Calendar className="w-4 h-4" />
                  <span>Submitted At</span>
                </label>
                <p className="font-medium text-gray-900 mt-1">
                  {submission.submittedAt ? new Date(submission.submittedAt).toLocaleString() : 'Not yet submitted'}
                </p>
              </div>
              <div className="border border-gray-200 rounded-lg p-4">
                <label className="text-sm text-gray-600 flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4" />
                  <span>Status</span>
                </label>
                <div className="mt-1">
                  {getStatusBadge(submission.status)}
                </div>
              </div>
            </div>

            {/* Answers Summary */}
            {submission.answers && submission.answers.length > 0 && (
              <div className="border border-gray-200 rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-3">Answers Summary</h4>
                <p className="text-sm text-gray-600">
                  Total answers submitted: <span className="font-medium text-gray-900">{submission.answers.length}</span>
                </p>
              </div>
            )}

            <div className="flex space-x-3 pt-4 border-t border-gray-200">
              <button 
                onClick={onClose}
                className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-3 space-y-4">
      {/* Header */}
      <div className="flex flex-col space-y-3 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <div>
          <div className="flex items-center space-x-2 mb-2">
            <button
              onClick={() => navigate('/teacher-dashboard')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Exam Submissions</h1>
          </div>
          <p className="text-sm sm:text-base text-gray-600 ml-12">
            {examDetails?.title || 'Loading...'}
          </p>
        </div>
        <div className="flex flex-col space-y-2 sm:flex-row sm:space-y-0 sm:space-x-3">
          <button 
            onClick={() => fetchSubmissions()}
            disabled={loading}
            className="flex items-center justify-center space-x-2 px-3 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button className="flex items-center justify-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm">
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <div key={index} className="bg-white rounded-xl p-4 card-shadow hover:card-shadow-lg transition-all duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                  <p className="text-xs text-gray-500 mt-1">{stat.change}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl p-4 card-shadow">
        <div className="flex flex-col space-y-3 sm:flex-row sm:space-y-0 sm:space-x-3 sm:items-center">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search by student name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none w-full"
            />
          </div>
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            >
              <option value="all">All Status</option>
              <option value="submitted">Submitted</option>
              <option value="started">In Progress</option>
            </select>
          </div>
          <div className="text-sm text-gray-600">
            {filteredSubmissions.length} submission(s)
          </div>
        </div>
      </div>

      {/* Submissions List */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader className="w-8 h-8 animate-spin text-blue-600" />
          <span className="ml-3 text-gray-600">Loading submissions...</span>
        </div>
      ) : filteredSubmissions.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl">
          <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No submissions found</h3>
          <p className="text-gray-600">No students have submitted this exam yet</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl card-shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Student
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Questions Attempted
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Score
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Percentage
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Grade
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredSubmissions.map((submission) => {
                  // Calculate correct answers from answers array
                  const correctAnswersCount = submission.answers?.filter(answer => 
                    answer.answer === answer.question?.correctAnswer
                  ).length || 0
                  
                  const totalQuestions = submission.answers?.length || 0
                  const percentage = totalQuestions > 0 
                    ? Math.round((correctAnswersCount / totalQuestions) * 100) 
                    : 0
                  const gradeInfo = getGradeBadge(percentage)
                  
                  return (
                    <tr key={submission._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center">
                          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center mr-3">
                            <span className="text-blue-600 font-semibold text-sm">
                              {submission.user?.name?.charAt(0).toUpperCase() || '?'}
                            </span>
                          </div>
                          <span className="font-medium text-gray-900">{submission.user?.name || 'N/A'}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {submission.user?.email || 'N/A'}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="font-bold text-blue-600">{totalQuestions}</span>
                        <span className="text-gray-500 text-sm">/</span>
                        <span className="font-semibold text-gray-700">{submission.exam?.questions?.length || examDetails?.questions?.length || 0}</span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="font-bold text-gray-900">{correctAnswersCount}</span>
                        <span className="text-gray-500 text-sm">/{totalQuestions}</span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="font-semibold text-gray-900">{percentage}%</span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`${gradeInfo.color} text-white px-3 py-1 rounded-full text-sm font-bold`}>
                          {gradeInfo.grade}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex justify-center">
                          {getStatusBadge(submission.status)}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center space-x-2">
                          <button
                            onClick={() => { setSelectedSubmission(submission); setShowModal(true); }}
                            className="text-blue-600 hover:text-blue-800 transition-colors"
                            title="View Details"
                          >
                            <Eye className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => { setSelectedAnswers(submission); setShowQuestionsModal(true); }}
                            className="text-green-600 hover:text-green-800 transition-colors"
                            title="View Attempted Questions"
                          >
                            <FileQuestion className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Submission Details Modal */}
      {showModal && (
        <SubmissionDetailsModal 
          submission={selectedSubmission} 
          onClose={() => { setShowModal(false); setSelectedSubmission(null); }} 
        />
      )}

      {/* Attempted Questions Modal */}
      {showQuestionsModal && selectedAnswers && (
        <div className="fixed inset-0 bg-transparent flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-5xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="p-6 border-b border-gray-200 sticky top-0 bg-gray-100 z-10">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">Attempted Questions</h3>
                  <p className="text-sm text-gray-600 mt-1">{selectedAnswers.user?.name} - {selectedAnswers.user?.email}</p>
                </div>
                <button 
                  onClick={() => { setShowQuestionsModal(false); setSelectedAnswers(null); }} 
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              </div>
            </div>
            
            <div className="p-6">
              {/* Stats Summary */}
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="bg-blue-50 rounded-lg p-4 text-center">
                  <FileText className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-gray-900">{selectedAnswers.answers?.length || 0}</p>
                  <p className="text-sm text-gray-600">Questions Attempted</p>
                </div>
                <div className="bg-green-50 rounded-lg p-4 text-center">
                  <Award className="w-6 h-6 text-green-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-gray-900">
                    {selectedAnswers.answers?.filter(answer => 
                      answer.answer === answer.question?.correctAnswer
                    ).length || 0}
                  </p>
                  <p className="text-sm text-gray-600">Correct Answers</p>
                </div>
                <div className="bg-purple-50 rounded-lg p-4 text-center">
                  <Clock className="w-6 h-6 text-purple-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-gray-900">
                    {selectedAnswers.submittedAt ? new Date(selectedAnswers.submittedAt).toLocaleTimeString() : 'N/A'}
                  </p>
                  <p className="text-sm text-gray-600">Submission Time</p>
                </div>
              </div>

              {/* Questions List */}
              <div className="space-y-4">
                <h4 className="font-semibold text-gray-900 text-lg mb-4">Question & Answer Details</h4>
                {selectedAnswers.answers && selectedAnswers.answers.length > 0 ? (
                  selectedAnswers.answers.map((answer, index) => {
                    // Check if answer is correct
                    const isCorrect = answer.answer === answer.question?.correctAnswer
                    
                    return (
                      <div key={answer._id || index} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
                        <div className="flex items-start space-x-3">
                          <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-semibold">
                            {index + 1}
                          </div>
                          <div className="flex-1">
                            {/* Question Text */}
                            <div className="mb-3">
                              <p className="text-sm font-medium text-gray-500 mb-1">Question:</p>
                              <p className="text-gray-900 font-medium">
                                {answer.question?.questionText || answer.question?.text || 'Question not available'}
                              </p>
                            </div>

                            {/* All Options */}
                            {answer.question?.options && answer.question.options.length > 0 && (
                              <div className="mb-3">
                                <p className="text-sm font-medium text-gray-500 mb-2">Options:</p>
                                <div className="space-y-1">
                                  {answer.question.options.map((option, optIndex) => (
                                    <div 
                                      key={optIndex} 
                                      className={`p-2 rounded-lg border ${
                                        option === answer.answer 
                                          ? 'border-blue-500 bg-blue-50' 
                                          : 'border-gray-200 bg-white'
                                      }`}
                                    >
                                      <span className="text-sm text-gray-700">{option}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Student's Answer */}
                            <div className="bg-blue-50 rounded-lg p-3 mb-2 border border-blue-200">
                              <p className="text-sm font-medium text-blue-700 mb-1">Student's Answer:</p>
                              <p className="text-blue-900 font-semibold">
                                {answer.answer || 'No answer provided'}
                              </p>
                            </div>

                            {/* Correct Answer */}
                            {answer.question?.correctAnswer && (
                              <div className="bg-green-50 rounded-lg p-3 mb-2 border border-green-200">
                                <p className="text-sm font-medium text-green-700 mb-1">Correct Answer:</p>
                                <p className="text-green-900 font-semibold">{answer.question.correctAnswer}</p>
                              </div>
                            )}

                            {/* Is Correct Badge */}
                            <div className="mt-3 flex items-center justify-between">
                              <div>
                                {isCorrect ? (
                                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-700">
                                    <CheckCircle className="w-4 h-4 mr-1" />
                                    Correct Answer
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-700">
                                    <XCircle className="w-4 h-4 mr-1" />
                                    Incorrect Answer
                                  </span>
                                )}
                              </div>
                              {answer.question?._id && (
                                <span className="text-xs text-gray-400">ID: {answer.question._id.slice(-6)}</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })
                ) : (
                  <div className="text-center py-12">
                    <FileQuestion className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600">No questions attempted yet</p>
                  </div>
                )}
              </div>

              {/* Close Button */}
              <div className="mt-6 pt-4 border-t border-gray-200">
                <button 
                  onClick={() => { setShowQuestionsModal(false); setSelectedAnswers(null); }}
                  className="w-full px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ExamSubmissions
