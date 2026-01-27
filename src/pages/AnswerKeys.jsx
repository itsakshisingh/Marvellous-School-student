import {
  AlertCircle,
  ArrowLeft,
  Bell,
  CheckCircle,
  FileText,
  Plus,
  RefreshCw,
  Send,
  Trash2,
  Upload,
  X
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

const API_BASE_URL = 'https://a2.onetradebot.com/api'

const AnswerKeys = () => {
  const navigate = useNavigate()
  const token = localStorage.getItem('accessToken')

  const [exams, setExams] = useState([])
  const [loading, setLoading] = useState(true)
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [selectedExam, setSelectedExam] = useState('')
  const [file, setFile] = useState(null)
  const [publishAt, setPublishAt] = useState('')
  const [uploading, setUploading] = useState(false)
  const [answerKeys, setAnswerKeys] = useState({}) // Changed from [] to {}
  const [notificationMessage, setNotificationMessage] = useState('')
  const [sendingNotification, setSendingNotification] = useState(false)
  const [showNotifyModal, setShowNotifyModal] = useState(false)
  const [notifyExamId, setNotifyExamId] = useState('')
  const [uploadMode, setUploadMode] = useState('file') // 'file' or 'manual'
  const [manualAnswers, setManualAnswers] = useState([{ question: '', correctAnswer: '' }])
  const [examQuestions, setExamQuestions] = useState([])
  const [loadingQuestions, setLoadingQuestions] = useState(false)

  useEffect(() => {
    fetchExams()
  }, [])

  useEffect(() => {
    if (exams.length > 0) {
      fetchAnswerKeys()
    }
  }, [exams])

  const fetchExams = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/exams/list`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        // Filter only teacher's own exams
        const userId = getCurrentUserId()
        const teacherExams = data.filter(exam => exam.createdBy === userId)
        setExams(teacherExams)
      }
    } catch (err) {
      console.error('Error fetching exams:', err)
    } finally {
      setLoading(false)
    }
  }

  const fetchAnswerKeys = async () => {
    try {
      // Fetch answer keys for all teacher's exams
      const promises = exams.map(exam =>
        fetch(`${API_BASE_URL}/answer-key/${exam._id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
          .then(res => {
            if (res.ok) return res.json()
            return null
          })
          .catch(() => null)
      )

      const results = await Promise.all(promises)
      const keysMap = {}

      results.forEach((answerKey, index) => {
        if (answerKey) {
          keysMap[exams[index]._id] = answerKey
        }
      })

      console.log('Answer keys loaded:', keysMap)
      setAnswerKeys(keysMap)
    } catch (err) {
      console.error('Error fetching answer keys:', err)
    }
  }

  const getCurrentUserId = () => {
    try {
      const token = localStorage.getItem('accessToken')
      if (!token) return null
      const payload = JSON.parse(atob(token.split('.')[1]))
      return payload.userId || payload.id
    } catch (err) {
      return null
    }
  }

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0]
    if (selectedFile) {
      // Check file size (5MB limit)
      const maxSizeInMB = 5
      const maxSizeInBytes = maxSizeInMB * 1024 * 1024

      console.log('File selected:', selectedFile.name)
      console.log('File size:', selectedFile.size, 'bytes')
      console.log('File size in MB:', (selectedFile.size / (1024 * 1024)).toFixed(2), 'MB')
      console.log('Max allowed:', maxSizeInBytes, 'bytes')

      if (selectedFile.size > maxSizeInBytes) {
        alert(`File is too large. Please upload a file smaller than ${maxSizeInMB}MB.`)
        e.target.value = '' // Clear the input
        setFile(null)
        return
      }

      // Validate file type
      const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.ms-excel', 'image/jpeg', 'image/png']
      if (!allowedTypes.includes(selectedFile.type)) {
        alert('Please upload PDF, Excel, or Image files only')
        e.target.value = '' // Clear the input
        setFile(null)
        return
      }

      console.log('✅ File validation passed')
      setFile(selectedFile)
    }
  }

  const fetchExamQuestions = async (examId) => {
    try {
      setLoadingQuestions(true)
      const res = await fetch(`${API_BASE_URL}/exams/details/${examId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (res.ok) {
        const exam = await res.json()
        console.log('Fetched exam details:', exam)
        // questions should be populated array of question objects
        const questions = exam.questions || []
        console.log('Questions:', questions)
        setExamQuestions(questions)

        if (questions.length === 0) {
          alert('This exam has no questions. Please add questions first.')
        }
      } else {
        console.error('Failed to fetch exam details:', res.status)
        alert('Failed to fetch exam questions')
      }
    } catch (err) {
      console.error('Error fetching questions:', err)
      alert('Error loading questions. Please try again.')
    } finally {
      setLoadingQuestions(false)
    }
  }

  const addAnswerRow = () => {
    setManualAnswers([...manualAnswers, { question: '', correctAnswer: '' }])
  }

  const removeAnswerRow = (index) => {
    const updated = manualAnswers.filter((_, i) => i !== index)
    setManualAnswers(updated)
  }

  const updateAnswerRow = (index, field, value) => {
    const updated = [...manualAnswers]
    updated[index][field] = value
    setManualAnswers(updated)
  }

  const handleUpload = async () => {
    if (!selectedExam) {
      alert('Please select an exam')
      return
    }

    if (uploadMode === 'file' && !file && !publishAt) {
      alert('Please either upload a file or set a release date')
      return
    }

    if (uploadMode === 'manual' && manualAnswers.some(a => !a.question || !a.correctAnswer)) {
      alert('Please fill all question and answer fields')
      return
    }

    try {
      setUploading(true)

      if (uploadMode === 'manual') {
        // Send as JSON
        const res = await fetch(`${API_BASE_URL}/answer-key/upload`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            exam: selectedExam,
            answers: manualAnswers.map(answer => ({
              question: answer.question,
              answer: answer.correctAnswer  // Map correctAnswer to answer for API consistency
            })),
            publishAt: publishAt || undefined
          })
        })

        if (res.ok) {
          alert('Answer key uploaded successfully!')
          setShowUploadModal(false)
          setSelectedExam('')
          setManualAnswers([{ question: '', correctAnswer: '' }])
          setPublishAt('')
          fetchAnswerKeys()
        } else {
          const error = await res.json()
          alert(`Upload failed: ${error.message}`)
        }
      } else {
        // Send as FormData (file upload)
        const formData = new FormData()
        formData.append('exam', selectedExam)
        if (file) {
          formData.append('file', file)
        }
        if (publishAt) {
          formData.append('publishAt', publishAt)
        }

        const res = await fetch(`${API_BASE_URL}/answer-key/upload`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          },
          body: formData
        })

        if (res.ok) {
          const data = await res.json()
          if (file) {
            alert('Answer key uploaded successfully!')
          } else {
            alert('Answer key release date scheduled successfully!')
          }

          setShowUploadModal(false)
          setSelectedExam('')
          setFile(null)
          setPublishAt('')
          fetchAnswerKeys()
        } else {
          // Handle different types of errors
          if (res.status === 413 || res.headers.get('content-type')?.includes('text/html')) {
            // File too large or server error page
            alert('File is too large. Please upload a file smaller than 5MB.')
          } else {
            const error = await res.json()
            alert(`Upload failed: ${error.message}`)
          }
        }
      }
    } catch (err) {
      console.error('Upload error:', err)
      alert('Failed to upload answer key')
    } finally {
      setUploading(false)
    }
  }

  const sendNotificationToStudents = async (examId) => {
    try {
      setSendingNotification(true)

      // Find selected exam details
      const exam = exams.find(e => e._id === examId)
      if (!exam) return

      // Get students who attempted this exam
      const studentsRes = await fetch(`${API_BASE_URL}/exam/by-exam/${examId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (!studentsRes.ok) return

      const attempts = await studentsRes.json()
      const studentIds = [...new Set(attempts.map(a => a.user?._id).filter(Boolean))]

      // Prepare message
      const subject = `Answer Key Released: ${exam.title}`
      const message = notificationMessage ||
        `The answer key for "${exam.title}" has been ${publishAt ? `scheduled for release on ${new Date(publishAt).toLocaleString()}` : 'released'}. Check the exam section for details.`

      // Send message to each student
      const notifications = studentIds.map(studentId =>
        fetch(`${API_BASE_URL}/messages/send`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            receiver: studentId,
            subject: subject,
            message: message
          })
        })
      )

      await Promise.all(notifications)
      alert(`Notifications sent to ${studentIds.length} student(s)!`)
    } catch (err) {
      console.error('Error sending notifications:', err)
    } finally {
      setSendingNotification(false)
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => navigate('/teacher-dashboard')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Answer Keys</h1>
            <p className="text-sm text-gray-600">Upload and manage exam answer keys</p>
          </div>
        </div>
        <button
          onClick={() => setShowUploadModal(true)}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>Upload Answer Key</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl p-6 card-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Exams</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{exams.length}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-lg">
              <FileText className="w-8 h-8 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 card-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Answer Keys Uploaded</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{Object.keys(answerKeys).length}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 card-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pending Upload</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{exams.length - Object.keys(answerKeys).length}</p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-lg">
              <AlertCircle className="w-8 h-8 text-yellow-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Exams List */}
      <div className="bg-white rounded-xl card-shadow">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Your Exams</h2>
          <p className="text-sm text-gray-600 mt-1">Manage answer keys for your exams</p>
        </div>

        {loading ? (
          <div className="p-12 text-center">
            <RefreshCw className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-3" />
            <p className="text-gray-600">Loading exams...</p>
          </div>
        ) : exams.length === 0 ? (
          <div className="p-12 text-center">
            <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Exams Found</h3>
            <p className="text-gray-600">Create an exam first to upload answer keys</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Exam Title
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Questions
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {exams.map(exam => {
                  const hasAnswerKey = !!answerKeys[exam._id]

                  return (
                    <tr key={exam._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                            <FileText className="w-5 h-5 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{exam.title}</p>
                            <p className="text-sm text-gray-500">{exam.examType?.name || 'General'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
                          {exam.category?.name || 'No Category'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="font-semibold text-gray-900">{exam.questions?.length || 0}</span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        {hasAnswerKey ? (
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Uploaded
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            Not Uploaded
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center space-x-2">
                          <button
                            onClick={() => {
                              setNotifyExamId(exam._id)
                              setShowNotifyModal(true)
                            }}
                            className="text-green-600 hover:text-green-800 transition-colors font-medium text-sm flex items-center space-x-1"
                          >
                            <Bell className="w-4 h-4" />
                            <span>Notify</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-gray-900">Upload Answer Key</h3>
                <button
                  onClick={() => setShowUploadModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Select Exam */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Exam *
                </label>
                <select
                  value={selectedExam}
                  onChange={(e) => {
                    setSelectedExam(e.target.value)
                    if (uploadMode === 'manual' && e.target.value) {
                      fetchExamQuestions(e.target.value)
                    }
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                >
                  <option value="">-- Select Exam --</option>
                  {exams.map(exam => (
                    <option key={exam._id} value={exam._id}>
                      {exam.title} ({exam.category?.name || 'No Category'})
                    </option>
                  ))}
                </select>
              </div>

              {/* Upload Mode Tabs */}
              <div className="border-b border-gray-200">
                <div className="flex space-x-1">
                  <button
                    onClick={() => setUploadMode('file')}
                    className={`px-4 py-2 font-medium text-sm transition-colors ${uploadMode === 'file'
                        ? 'border-b-2 border-blue-600 text-blue-600'
                        : 'text-gray-500 hover:text-gray-700'
                      }`}
                  >
                    <Upload className="w-4 h-4 inline mr-2" />
                    File Upload
                  </button>
                  <button
                    onClick={() => setUploadMode('manual')}
                    className={`px-4 py-2 font-medium text-sm transition-colors ${uploadMode === 'manual'
                        ? 'border-b-2 border-blue-600 text-blue-600'
                        : 'text-gray-500 hover:text-gray-700'
                      }`}
                  >
                    <FileText className="w-4 h-4 inline mr-2" />
                    Manual Entry
                  </button>
                </div>
              </div>

              {/* File Upload Mode */}
              {uploadMode === 'file' && (
                <>
                  {/* File Upload */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Upload File (PDF, Excel, Image) - Optional
                    </label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors">
                      <input
                        type="file"
                        onChange={handleFileChange}
                        accept=".pdf,.xlsx,.xls,.jpg,.jpeg,.png"
                        className="hidden"
                        id="file-upload"
                      />
                      <label
                        htmlFor="file-upload"
                        className="cursor-pointer"
                      >
                        <Upload className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                        <p className="text-sm text-gray-600 mb-1">
                          {file ? `${file.name} (${(file.size / (1024 * 1024)).toFixed(2)}MB)` : 'Click to upload or drag and drop'}
                        </p>
                        <p className="text-xs text-gray-500">
                          PDF, Excel or Image (Max 5MB) - You can set release date first
                        </p>
                      </label>
                    </div>
                  </div>
                </>
              )}

              {/* Manual Entry Mode */}
              {uploadMode === 'manual' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <label className="block text-sm font-medium text-gray-700">
                      Answer Key Entries
                    </label>
                    <button
                      onClick={addAnswerRow}
                      className="flex items-center space-x-1 px-3 py-1 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Row</span>
                    </button>
                  </div>

                  <div className="max-h-96 overflow-y-auto space-y-3">
                    {loadingQuestions ? (
                      <div className="text-center py-8">
                        <RefreshCw className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-2" />
                        <p className="text-sm text-gray-600">Loading questions...</p>
                      </div>
                    ) : examQuestions.length === 0 ? (
                      <div className="text-center py-8">
                        <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                        <p className="text-sm text-gray-600">No questions found. Please select an exam.</p>
                      </div>
                    ) : (
                      manualAnswers.map((answer, index) => (
                        <div key={index} className="flex items-start space-x-2 p-3 bg-gray-50 rounded-lg">
                          <div className="flex-1 space-y-2">
                            <select
                              value={answer.question}
                              onChange={(e) => updateAnswerRow(index, 'question', e.target.value)}
                              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            >
                              <option value="">Select Question</option>
                              {examQuestions.map((q, qIndex) => {
                                const questionText = q.question || q.questionText || q.text || `Question ${qIndex + 1}`;
                                return (
                                  <option key={q._id} value={q._id}>
                                    {questionText.length > 100 ? questionText.substring(0, 100) + '...' : questionText}
                                  </option>
                                );
                              })}
                            </select>
                            <input
                              type="text"
                              value={answer.correctAnswer}
                              onChange={(e) => updateAnswerRow(index, 'correctAnswer', e.target.value)}
                              placeholder="Correct Answer (e.g., A, 4, True)"
                              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            />
                          </div>
                          {manualAnswers.length > 1 && (
                            <button
                              onClick={() => removeAnswerRow(index)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* Publish Date (Optional) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Release Date (Optional)
                </label>
                <input
                  type="datetime-local"
                  value={publishAt}
                  onChange={(e) => setPublishAt(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
                <p className="text-xs text-gray-500 mt-1">
                  You can schedule release date first, then upload file later
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-3 pt-4 border-t border-gray-200">
                <button
                  onClick={() => setShowUploadModal(false)}
                  className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                  disabled={uploading}
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpload}
                  disabled={uploading || !selectedExam || (uploadMode === 'file' && !file && !publishAt) || (uploadMode === 'manual' && manualAnswers.some(a => !a.question || !a.correctAnswer))}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  {uploading ? (
                    <span className="flex items-center justify-center">
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      Processing...
                    </span>
                  ) : (
                    <span>
                      {uploadMode === 'manual' ? 'Submit Answer Key' : file ? 'Upload Answer Key' : 'Schedule Release Date'}
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Notify Students Modal */}
      {showNotifyModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Bell className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900">Notify Students</h3>
                    <p className="text-sm text-gray-600 mt-1">Send notification to students who attempted this exam</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setShowNotifyModal(false)
                    setNotifyExamId('')
                    setNotificationMessage('')
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4">
              {/* Exam Info */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  <strong>Exam:</strong> {exams.find(e => e._id === notifyExamId)?.title || 'Selected Exam'}
                </p>
              </div>

              {/* Custom Message */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notification Message *
                </label>
                <textarea
                  value={notificationMessage}
                  onChange={(e) => setNotificationMessage(e.target.value)}
                  placeholder="Enter notification message for students..."
                  rows={5}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                />
                <p className="text-xs text-gray-500 mt-1">
                  This message will be sent to all students who have attempted this exam
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-3 pt-4 border-t border-gray-200">
                <button
                  onClick={() => {
                    setShowNotifyModal(false)
                    setNotifyExamId('')
                    setNotificationMessage('')
                  }}
                  className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                  disabled={sendingNotification}
                >
                  Cancel
                </button>
                <button
                  onClick={async () => {
                    if (!notificationMessage.trim()) {
                      alert('Please enter a notification message')
                      return
                    }
                    await sendNotificationToStudents(notifyExamId)
                    setShowNotifyModal(false)
                    setNotifyExamId('')
                    setNotificationMessage('')
                  }}
                  disabled={sendingNotification || !notificationMessage.trim()}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                >
                  {sendingNotification ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Send Notification</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AnswerKeys
