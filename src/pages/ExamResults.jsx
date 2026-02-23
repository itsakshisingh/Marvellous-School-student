import { useState, useEffect } from 'react'
import {
  Search,
  RefreshCw,
  Eye,
  BarChart3,
  TrendingUp,
  Users,
  Clock,
  Award,
  CheckCircle,
  Send,
  Loader,
  Trophy,
  Download,
  Calculator,
  FileText,
  Flag,
  Bookmark
} from 'lucide-react'

const API_BASE_URL = 'https://marv.bhoomi.cloud/api'

const ExamResults = () => {
  const token = localStorage.getItem('accessToken')

  const [searchTerm, setSearchTerm] = useState('')
  const [selectedResult, setSelectedResult] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [showLeaderboard, setShowLeaderboard] = useState(false)

  // Data states
  const [myExams, setMyExams] = useState([])
  const [selectedExam, setSelectedExam] = useState(null)
  const [examResults, setExamResults] = useState([])
  const [rawApiData, setRawApiData] = useState(null) // Store raw API response
  const [leaderboard, setLeaderboard] = useState([])
  const [analytics, setAnalytics] = useState(null)

  // Loading states
  const [loading, setLoading] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const [evaluating, setEvaluating] = useState(false)

  // Fetch teacher's exams on mount
  useEffect(() => {
    fetchMyExams()
    fetchAnalytics()
  }, [])

  // Fetch exam results when exam is selected
  useEffect(() => {
    if (selectedExam) {
      fetchExamResults(selectedExam._id)
    }
  }, [selectedExam])

  // Fetch teacher's exams
  const fetchMyExams = async () => {
    try {
      setLoading(true)
      // Use the new API endpoint for teacher's exams
      const res = await fetch(`${API_BASE_URL}/exams/my-exams`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (res.ok) {
        const data = await res.json()
        console.log('📚 My exams from API:', data)
        setMyExams(data)
        if (data.length > 0 && !selectedExam) {
          setSelectedExam(data[0])
        }
      }
    } catch (err) {
      console.error('Error fetching exams:', err)
    } finally {
      setLoading(false)
    }
  }

  // Fetch exam results
  const fetchExamResults = async (examId) => {
    try {
      setLoading(true)
      // Use the correct attempts-summary API endpoint
      const res = await fetch(`${API_BASE_URL}/exam-attempts/${examId}/attempts-summary`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (res.ok) {
        const data = await res.json()
        console.log('📊 Exam attempts summary from API:', data)

        // Store raw API data for detailed view
        setRawApiData(data)

        // API returns: { exam: {...}, summary: {...}, students: [...] }
        const studentsArray = data.students || []

        // Transform to match the table format - use rank from API
        const transformedResults = studentsArray.map((student, index) => ({
          _id: `${student.studentId}_${index}`,
          student: {
            name: student.name,
            email: student.email,
            _id: student.studentId
          },
          score: student.score,
          totalMarks: student.totalMarks,
          accuracy: student.accuracy,
          status: student.status,
          rank: student.rank,
          createdAt: student.submittedAt || student.startedAt,
          submittedAt: student.submittedAt,
          startedAt: student.startedAt,
          // Store full student data for modal
          fullData: student
        }))

        console.log('📋 Transformed results:', transformedResults)
        setExamResults(transformedResults)
      } else {
        console.error('❌ API error:', res.status, res.statusText)
        setExamResults([])
        setRawApiData(null)
      }
    } catch (err) {
      console.error('💥 Error fetching results:', err)
      setExamResults([])
      setRawApiData(null)
    } finally {
      setLoading(false)
    }
  }

  // Fetch leaderboard
  const fetchLeaderboard = async (examId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/results/leaderboard/${examId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (res.ok) {
        const data = await res.json()
        setLeaderboard(Array.isArray(data) ? data : [])
        setShowLeaderboard(true)
      }
    } catch (err) {
      console.error('Error fetching leaderboard:', err)
      alert('Failed to load leaderboard')
    }
  }

  // Fetch analytics
  const fetchAnalytics = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/results/analytics`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (res.ok) {
        const data = await res.json()
        setAnalytics(data)
      }
    } catch (err) {
      console.error('Error fetching analytics:', err)
    }
  }

  // Publish results
  const handlePublishResults = async (examId) => {
    if (!confirm('Are you sure you want to publish results for this exam? Students will be able to see their results.')) {
      return
    }

    try {
      setPublishing(true)
      const res = await fetch(`${API_BASE_URL}/results/publish/${examId}`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (res.ok) {
        alert('Results published successfully! Students can now view their results.')
        fetchExamResults(examId)
      } else {
        const error = await res.json()
        alert(error.message || 'Failed to publish results')
      }
    } catch (err) {
      console.error('Error publishing results:', err)
      alert('Error publishing results: ' + err.message)
    } finally {
      setPublishing(false)
    }
  }

  // Evaluate results
  const handleEvaluateResults = async () => {
    if (!selectedExam) return

    try {
      setEvaluating(true)
      const res = await fetch(`${API_BASE_URL}/results/evaluate`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ examId: selectedExam._id })
      })

      if (res.ok) {
        alert('Results evaluated successfully!')
        fetchExamResults(selectedExam._id)
      } else {
        const error = await res.json()
        alert(error.message || 'Failed to evaluate results')
      }
    } catch (err) {
      console.error('Error evaluating results:', err)
      alert('Error evaluating results: ' + err.message)
    } finally {
      setEvaluating(false)
    }
  }

  // Recalculate results
  const handleRecalculateResults = async () => {
    if (!selectedExam) return

    if (!confirm('Are you sure you want to recalculate all results for this exam?')) {
      return
    }

    try {
      setEvaluating(true)
      const res = await fetch(`${API_BASE_URL}/results/recalculate`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ examId: selectedExam._id })
      })

      if (res.ok) {
        alert('Results recalculated successfully!')
        fetchExamResults(selectedExam._id)
      } else {
        const error = await res.json()
        alert(error.message || 'Failed to recalculate results')
      }
    } catch (err) {
      console.error('Error recalculating results:', err)
      alert('Error recalculating results: ' + err.message)
    } finally {
      setEvaluating(false)
    }
  }

  // Export results to CSV
  const handleExportResults = () => {
    if (examResults.length === 0) {
      alert('No results to export')
      return
    }

    const csvContent = [
      ['Student Name', 'Email', 'Score', 'Rank', 'Submitted At'].join(','),
      ...examResults.map(result => [
        result.student?.name || 'N/A',
        result.student?.email || 'N/A',
        result.score || 0,
        result.rank || 'N/A',
        result.createdAt ? new Date(result.createdAt).toLocaleString() : 'N/A'
      ].join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `exam-results-${selectedExam?.title || 'export'}.csv`
    a.click()
  }

  const filteredResults = examResults.filter(result => {
    const studentName = result.student?.name?.toLowerCase() || ''
    const studentEmail = result.student?.email?.toLowerCase() || ''
    const search = searchTerm.toLowerCase()
    return studentName.includes(search) || studentEmail.includes(search)
  })

  const getScoreColor = (score) => {
    if (score >= 90) return 'text-green-600'
    if (score >= 75) return 'text-blue-600'
    if (score >= 60) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getStatusBadge = (status) => {
    const styles = {
      published: 'bg-green-100 text-green-700',
      pending: 'bg-yellow-100 text-yellow-700',
      evaluated: 'bg-blue-100 text-blue-700',
      draft: 'bg-gray-100 text-gray-700'
    }
    return styles[status] || styles.draft
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Exam Results Management</h1>
          <p className="text-gray-600 mt-1">View, evaluate, and publish exam results</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => { fetchMyExams(); if (selectedExam) fetchExamResults(selectedExam._id) }}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Exam Selector */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div className="flex-1 w-full">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Exam
            </label>
            <select
              value={selectedExam?._id || ''}
              onChange={(e) => {
                const exam = myExams.find(ex => ex._id === e.target.value)
                setSelectedExam(exam)
              }}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            >
              <option value="">Select an exam</option>
              {myExams.map(exam => (
                <option key={exam._id} value={exam._id}>
                  {exam.title} - {exam.category?.name || 'No Category'} - {exam.subject?.name || ''}
                </option>
              ))}
            </select>
          </div>

          {selectedExam && (
            <div className="flex gap-2 flex-wrap">
            </div>
          )}
        </div>
      </div>

      {/* Exam Info Card - Commented out
      {selectedExam && (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Exam Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Category</p>
              <p className="font-semibold text-gray-900">{selectedExam.category?.name || 'N/A'}</p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Subject</p>
              <p className="font-semibold text-gray-900">{selectedExam.subject?.name || 'N/A'}</p>
            </div>
            <div className="p-4 bg-purple-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Duration</p>
              <p className="font-semibold text-gray-900">{selectedExam.duration} minutes</p>
            </div>
            <div className="p-4 bg-yellow-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Total Questions</p>
              <p className="font-semibold text-gray-900">{selectedExam.questions?.length || 0}</p>
            </div>
            <div className="p-4 bg-orange-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Total Marks</p>
              <p className="font-semibold text-gray-900">{selectedExam.totalMarks || 0}</p>
            </div>
            <div className="p-4 bg-red-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Negative Marking</p>
              <p className="font-semibold text-gray-900">{selectedExam.negativeMarking || 0}</p>
            </div>
            <div className="p-4 bg-indigo-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Fee</p>
              <p className="font-semibold text-gray-900">₹{selectedExam.fee || 0}</p>
            </div>
            <div className="p-4 bg-pink-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Max Attempts</p>
              <p className="font-semibold text-gray-900">{selectedExam.maxAttempts || 'Unlimited'}</p>
            </div>
            <div className="p-4 bg-teal-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Status</p>
              <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${selectedExam.status === 'published' ? 'bg-green-100 text-green-700' :
                selectedExam.status === 'scheduled' ? 'bg-blue-100 text-blue-700' :
                  'bg-gray-100 text-gray-700'
                }`}>
                {selectedExam.status || 'N/A'}
              </span>
            </div>
            <div className="p-4 bg-cyan-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Start Time</p>
              <p className="font-semibold text-gray-900 text-sm">
                {selectedExam.startTime ? new Date(selectedExam.startTime).toLocaleString() : 'N/A'}
              </p>
            </div>
            <div className="p-4 bg-lime-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Levels</p>
              <p className="font-semibold text-gray-900">
                {selectedExam.levelsEnabled ? `${selectedExam.totalLevels} Level(s)` : 'Disabled'}
              </p>
            </div>
            <div className="p-4 bg-amber-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-1">Type</p>
              <p className="font-semibold text-gray-900">{selectedExam.isMock ? 'Mock Test' : 'Regular Exam'}</p>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-gray-200">
            <h4 className="text-sm font-semibold text-gray-700 mb-3">Exam Settings</h4>
            <div className="flex flex-wrap gap-2">
              {selectedExam.fullscreenRequired && (
                <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                  Fullscreen Required
                </span>
              )}
              {selectedExam.showInstantResult && (
                <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                  Instant Results
                </span>
              )}
              {selectedExam.cameraRequired && (
                <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
                  Camera Required
                </span>
              )}
              {selectedExam.microphoneRequired && (
                <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-medium">
                  Microphone Required
                </span>
              )}
              {selectedExam.tabSwitchLimit > 0 && (
                <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium">
                  Tab Switch Limit: {selectedExam.tabSwitchLimit}
                </span>
              )}
              {selectedExam.isPublished && (
                <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                  Published
                </span>
              )}
            </div>
          </div>
        </div>
      )}
      */}

      {/* Attempts Summary Cards */}
      {/* {examResults.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Attempts</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{examResults.length}</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <FileText className="w-8 h-8 text-blue-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Submitted</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {examResults.filter(r => r.status === 'submitted').length}
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Average Score</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {(() => {
                    // Only consider submitted results with valid scores
                    const submittedResults = examResults.filter(r =>
                      r.status === 'submitted' &&
                      r.score != null &&
                      r.totalMarks != null &&
                      r.totalMarks > 0
                    );

                    if (submittedResults.length === 0) return '0%';

                    const avgScore = submittedResults.reduce((sum, r) => {
                      const percentage = (r.score / r.totalMarks) * 100;
                      return sum + (isNaN(percentage) ? 0 : percentage);
                    }, 0) / submittedResults.length;

                    return isNaN(avgScore) ? '0%' : `${avgScore.toFixed(1)}%`;
                  })()}
                </p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <Award className="w-8 h-8 text-purple-600" />
              </div>
            </div>
          </div>
        </div>
      )} */}

      {/* Analytics Cards - Commented out
      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200">
            <div className="flex items-center justify-between mb-2">
              <BarChart3 className="w-8 h-8 text-blue-600" />
              <TrendingUp className="w-5 h-5 text-blue-500" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{analytics.totalExams || 0}</p>
            <p className="text-sm text-gray-600">Total Exams</p>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 border border-green-200">
            <div className="flex items-center justify-between mb-2">
              <Users className="w-8 h-8 text-green-600" />
              <CheckCircle className="w-5 h-5 text-green-500" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{analytics.totalStudents || 0}</p>
            <p className="text-sm text-gray-600">Total Students</p>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6 border border-purple-200">
            <div className="flex items-center justify-between mb-2">
              <Award className="w-8 h-8 text-purple-600" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{analytics.avgScore?.toFixed(1) || 0}%</p>
            <p className="text-sm text-gray-600">Average Score</p>
          </div>

          <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-xl p-6 border border-yellow-200">
            <div className="flex items-center justify-between mb-2">
              <Clock className="w-8 h-8 text-yellow-600" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{analytics.publishedResults || 0}</p>
            <p className="text-sm text-gray-600">Published Results</p>
          </div>
        </div>
      )}
      */}

      {/* Results Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <h2 className="text-lg font-semibold text-gray-900">
              Exam Results {selectedExam && `- ${selectedExam.title}`}
            </h2>
            <div className="flex items-center gap-3 w-full md:w-auto">
              <div className="relative flex-1 md:flex-initial">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none w-full md:w-64"
                />
              </div>
              <button
                onClick={handleExportResults}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <Download className="w-4 h-4" />
                Export
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader className="w-8 h-8 animate-spin text-blue-600" />
            </div>
          ) : filteredResults.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">No results found</p>
              {!selectedExam && <p className="text-sm text-gray-400 mt-2">Please select an exam first</p>}
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Rank
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Student
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Score
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Submitted At
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredResults.map((result, index) => (
                  <tr key={result._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-lg font-bold text-gray-900">#{result.rank}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-gray-900">{result.student?.name}</p>
                        <p className="text-sm text-gray-500">{result.student?.email}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`text-lg font-bold ${getScoreColor((result.score / result.totalMarks) * 100)}`}>
                        {result.score}/{result.totalMarks}
                      </span>
                      <span className="text-sm text-gray-500 ml-2">
                        ({result.totalMarks > 0 ? ((result.score / result.totalMarks) * 100).toFixed(1) : 0}%)
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(result.createdAt).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => { setSelectedResult(result); setShowModal(true) }}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <Eye className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Leaderboard Modal */}
      {showLeaderboard && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <Trophy className="w-6 h-6 text-yellow-500" />
                Leaderboard
              </h3>
              <button
                onClick={() => setShowLeaderboard(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                ✕
              </button>
            </div>
            <div className="p-6">
              {leaderboard.length === 0 ? (
                <p className="text-center text-gray-500 py-8">No leaderboard data available</p>
              ) : (
                <div className="space-y-3">
                  {leaderboard.map((entry, index) => (
                    <div
                      key={entry._id}
                      className={`flex items-center justify-between p-4 rounded-lg ${index === 0 ? 'bg-yellow-50 border-2 border-yellow-300' :
                        index === 1 ? 'bg-gray-50 border-2 border-gray-300' :
                          index === 2 ? 'bg-orange-50 border-2 border-orange-300' :
                            'bg-gray-50'
                        }`}
                    >
                      <div className="flex items-center gap-4">
                        <span className="text-2xl font-bold text-gray-700">#{entry.rank}</span>
                        <div>
                          <p className="font-semibold text-gray-900">{entry.student?.name}</p>
                          <p className="text-sm text-gray-500">{entry.student?.email}</p>
                        </div>
                      </div>
                      <span className={`text-xl font-bold ${getScoreColor((entry.score / entry.totalMarks) * 100)}`}>
                        {entry.score}/{entry.totalMarks} ({entry.accuracy}%)
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Result Details Modal */}
      {showModal && selectedResult && selectedResult.fullData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-4 flex items-center justify-between rounded-t-2xl">
              <h3 className="text-xl font-bold text-white">Complete Exam Result Details</h3>
              <button
                onClick={() => { setShowModal(false); setSelectedResult(null) }}
                className="text-white hover:text-gray-200 text-2xl"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Student Info Section */}
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 border-2 border-blue-200">
                <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Users className="w-5 h-5 text-blue-600" />
                  Student Information
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Student Name</p>
                    <p className="font-semibold text-gray-900">{selectedResult.fullData.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Email</p>
                    <p className="font-semibold text-gray-900">{selectedResult.fullData.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Student ID</p>
                    <p className="font-semibold text-gray-900 text-xs break-all">{selectedResult.fullData.studentId}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Attempt ID</p>
                    <p className="font-semibold text-gray-900 text-xs break-all">{selectedResult.fullData.attemptId}</p>
                  </div>
                </div>
              </div>

              {/* Score & Performance Section */}
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 border-2 border-green-200">
                <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-green-600" />
                  Performance Metrics
                </h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                    <p className="text-sm text-gray-600 mb-1">Score</p>
                    <p className={`text-2xl font-bold ${getScoreColor((selectedResult.fullData.score / selectedResult.fullData.totalMarks) * 100)}`}>
                      {selectedResult.fullData.score}/{selectedResult.fullData.totalMarks}
                    </p>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                    <p className="text-sm text-gray-600 mb-1">Accuracy</p>
                    <p className="text-2xl font-bold text-blue-600">{selectedResult.fullData.accuracy}%</p>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                    <p className="text-sm text-gray-600 mb-1">Rank</p>
                    <p className="text-2xl font-bold text-purple-600">#{selectedResult.fullData.rank || 'N/A'}</p>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                    <p className="text-sm text-gray-600 mb-1">Status</p>
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${selectedResult.fullData.status === 'submitted' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {selectedResult.fullData.status}
                    </span>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                    <p className="text-sm text-gray-600 mb-1">Correct</p>
                    <p className="text-2xl font-bold text-green-600">{selectedResult.fullData.correctCount}</p>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                    <p className="text-sm text-gray-600 mb-1">Wrong</p>
                    <p className="text-2xl font-bold text-red-600">{selectedResult.fullData.wrongCount}</p>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                    <p className="text-sm text-gray-600 mb-1">Attempt #</p>
                    <p className="text-2xl font-bold text-orange-600">{selectedResult.fullData.attemptCount}</p>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                    <p className="text-sm text-gray-600 mb-1">Level</p>
                    <p className="text-2xl font-bold text-indigo-600">{selectedResult.fullData.currentLevel}</p>
                  </div>
                </div>
              </div>

              {/* Timing Information */}
              <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-6 border-2 border-yellow-200">
                <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-yellow-600" />
                  Timing Details
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Started At</p>
                    <p className="font-semibold text-gray-900 text-sm">
                      {new Date(selectedResult.fullData.startedAt).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Submitted At</p>
                    <p className="font-semibold text-gray-900 text-sm">
                      {new Date(selectedResult.fullData.submittedAt).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Total Time Taken</p>
                    <p className="font-semibold text-gray-900">{selectedResult.fullData.totalTimeTaken} seconds</p>
                  </div>
                </div>
              </div>

              {/* Proctoring & Monitoring */}
              <div className="bg-gradient-to-r from-red-50 to-pink-50 rounded-xl p-6 border-2 border-red-200">
                <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Eye className="w-5 h-5 text-red-600" />
                  Proctoring Alerts
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                    <p className="text-sm text-gray-600 mb-1">Tab Switches</p>
                    <p className={`text-2xl font-bold ${selectedResult.fullData.tabSwitchCount > 0 ? 'text-red-600' : 'text-green-600'}`}>
                      {selectedResult.fullData.tabSwitchCount}
                    </p>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                    <p className="text-sm text-gray-600 mb-1">Camera Off Count</p>
                    <p className={`text-2xl font-bold ${selectedResult.fullData.cameraOffCount > 0 ? 'text-red-600' : 'text-green-600'}`}>
                      {selectedResult.fullData.cameraOffCount}
                    </p>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                    <p className="text-sm text-gray-600 mb-1">Total Warnings</p>
                    <p className={`text-2xl font-bold ${selectedResult.fullData.warnings > 0 ? 'text-red-600' : 'text-green-600'}`}>
                      {selectedResult.fullData.warnings}
                    </p>
                  </div>
                </div>
              </div>

              {/* Question-wise Breakdown */}
              {selectedResult.fullData.answers && selectedResult.fullData.answers.length > 0 && (
                <div className="bg-gradient-to-r from-indigo-50 to-blue-50 rounded-xl p-6 border-2 border-indigo-200">
                  <h4 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-indigo-600" />
                    Question-wise Answer Details ({selectedResult.fullData.answers.length} Questions)
                  </h4>
                  <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                    {selectedResult.fullData.answers.map((answer, index) => (
                      <div
                        key={index}
                        className={`p-4 rounded-lg border-2 ${answer.isCorrect
                          ? 'bg-green-50 border-green-300'
                          : 'bg-red-50 border-red-300'
                          }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="font-bold text-gray-900">Q{index + 1}:</span>
                              <span className={`px-2 py-1 rounded-full text-xs font-bold ${answer.isCorrect ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'}`}>
                                {answer.isCorrect ? '✓ CORRECT' : '✗ WRONG'}
                              </span>
                              <span className="px-2 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
                                <Clock className="w-3 h-3 inline mr-1" />
                                {answer.timeTaken}s
                              </span>
                              <span className="px-2 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-800">
                                {answer.marksObtained} marks
                              </span>
                            </div>
                            <p className="text-sm font-medium text-gray-900 mb-2">
                              {answer.questionText}
                            </p>
                            <div className="space-y-1">
                              <p className="text-sm">
                                <span className="font-semibold text-gray-700">Student Answer:</span>{' '}
                                <span className={`font-bold ${answer.isCorrect ? 'text-green-700' : 'text-red-700'}`}>
                                  {answer.studentAnswer || 'Not answered'}
                                </span>
                              </p>
                              {answer.options && answer.options.length > 0 && (
                                <div className="text-xs text-gray-600 mt-2">
                                  <span className="font-semibold">Options: </span>
                                  {answer.options.map((opt, i) => (
                                    <span key={i} className="inline-block mr-2">
                                      {String.fromCharCode(65 + i)}) {opt.text}
                                    </span>
                                  ))}
                                </div>
                              )}
                              {answer.isBookmarked && (
                                <span className="inline-block px-2 py-1 rounded text-xs bg-yellow-100 text-yellow-800 mt-1">
                                  <Bookmark className="w-3 h-3 inline mr-1" />
                                  Bookmarked
                                </span>
                              )}
                              {answer.isReported && (
                                <span className="inline-block px-2 py-1 rounded text-xs bg-red-100 text-red-800 mt-1 ml-2">
                                  <Flag className="w-3 h-3 inline mr-1" />
                                  Reported
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Close Button */}
              <div className="flex justify-end pt-4">
                <button
                  onClick={() => { setShowModal(false); setSelectedResult(null) }}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 font-semibold shadow-lg"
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

export default ExamResults
