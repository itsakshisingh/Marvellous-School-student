import {
  AlertCircle,
  ArrowLeft,
  CheckCircle,
  Eye,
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
import { API_BASE_URL } from '../config/api';


const AnswerKeys = () => {
  const navigate = useNavigate()
  const token = localStorage.getItem('accessToken')

  const [exams, setExams] = useState([])
  const [loading, setLoading] = useState(true)
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [selectedExam, setSelectedExam] = useState('')
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [answerKeys, setAnswerKeys] = useState({})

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
      // Use the new API to fetch all answer keys
      const res = await fetch(`${API_BASE_URL}/answer-keys/all`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (res.ok) {
        const allAnswerKeys = await res.json()
        console.log('All answer keys fetched:', allAnswerKeys)

        // Create a map of exam ID to answer key
        const keysMap = {}
        allAnswerKeys.forEach(answerKey => {
          if (answerKey.exam) {
            const examId = answerKey.exam._id || answerKey.exam
            keysMap[examId] = answerKey
          }
        })

        console.log('Answer keys mapped:', keysMap)
        setAnswerKeys(keysMap)
      } else {
        console.error('Failed to fetch answer keys:', res.status)
      }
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

  const handleDeleteAnswerKey = async (examId, examTitle, fileType) => {
    if (!window.confirm(`Are you sure you want to delete the answer key for "${examTitle}"?`)) {
      return
    }

    try {
      // Use exam ID with /pdf endpoint
      const res = await fetch(`${API_BASE_URL}/answer-keys/${examId}/pdf`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (res.ok) {
        alert('Answer key deleted successfully!')
        // Refresh both lists
        await fetchExams()
        await fetchAnswerKeys()
      } else {
        const error = await res.json()
        alert(`Failed to delete: ${error.message || 'Unknown error'}`)
      }
    } catch (err) {
      console.error('Error deleting answer key:', err)
      alert('Failed to delete answer key')
    }
  }

  const handleViewAnswerKey = (answerKey) => {
    if (answerKey.file) {
      // Open file in new tab
      let cleanFile = String(answerKey.file || '').replace(/\\/g, '/').replace(/^\/+/, '')
      if (cleanFile.startsWith('src/uploads/')) {
        cleanFile = cleanFile.replace(/^src\/uploads\//, 'uploads/')
      }
      const fileUrl = `${API_BASE_URL.replace('/api', '')}/${cleanFile}`
      window.open(fileUrl, '_blank')
    } else if (answerKey.answers && answerKey.answers.length > 0) {
      // Show answers in alert or modal
      const answersText = answerKey.answers.map((ans, idx) =>
        `Q${idx + 1}: ${ans.correctAnswer}`
      ).join('\n')
      alert(`Answer Key:\n\n${answersText}`)
    } else {
      alert('No answer key data available')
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

  const handleUpload = async () => {
    if (!selectedExam) {
      alert('Please select an exam')
      return
    }

    if (!file) {
      alert('Please upload a file')
      return
    }

    try {
      setUploading(true)

      // Send as FormData (file upload)
      const formData = new FormData()
      formData.append('exam', selectedExam)
      formData.append('file', file)

      const res = await fetch(`${API_BASE_URL}/answer-keys/upload`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      })

      if (res.ok) {
        alert('Answer key uploaded successfully!')
        setShowUploadModal(false)
        setSelectedExam('')
        setFile(null)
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
    } catch (err) {
      console.error('Upload error:', err)
      alert('Failed to upload answer key')
    } finally {
      setUploading(false)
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

      {/* Stats Cards - COMMENTED OUT */}
      {/*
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
      */}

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
                          <div className="flex flex-col items-center">
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Uploaded
                            </span>
                            {answerKeys[exam._id]?.fileType && (
                              <span className="text-xs text-gray-500 mt-1">
                                {answerKeys[exam._id].fileType.toUpperCase()}
                              </span>
                            )}
                            {answerKeys[exam._id]?.answers?.length > 0 && (
                              <span className="text-xs text-blue-600 mt-1">
                                {answerKeys[exam._id].answers.length} answers
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            Not Uploaded
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center space-x-2">
                          {hasAnswerKey && answerKeys[exam._id] && (
                            <>
                              <button
                                onClick={() => handleViewAnswerKey(answerKeys[exam._id])}
                                className="text-blue-600 hover:text-blue-800 transition-colors font-medium text-sm flex items-center space-x-1"
                              >
                                <Eye className="w-4 h-4" />
                                <span>View</span>
                              </button>

                              <button
                                onClick={() => handleDeleteAnswerKey(exam._id, exam.title, answerKeys[exam._id]?.fileType)}
                                className="text-red-600 hover:text-red-800 transition-colors font-medium text-sm flex items-center space-x-1"
                              >
                                <Trash2 className="w-4 h-4" />
                                <span>Delete</span>
                              </button>
                            </>
                          )}

                          {!hasAnswerKey && (
                            <span className="text-gray-400 text-sm">No actions</span>
                          )}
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
                  onChange={(e) => setSelectedExam(e.target.value)}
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

              {/* File Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Upload File (PDF, Excel, Image) *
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
                      PDF, Excel or Image (Max 5MB)
                    </p>
                  </label>
                </div>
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
                  disabled={uploading || !selectedExam || !file}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  {uploading ? (
                    <span className="flex items-center justify-center">
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      Processing...
                    </span>
                  ) : (
                    <span>Upload Answer Key</span>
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
