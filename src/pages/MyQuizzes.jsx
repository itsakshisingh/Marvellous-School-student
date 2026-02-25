import {
  AlertCircle,
  Award,
  BookOpen,
  Calendar,
  CheckCircle,
  Clock,
  Edit,
  Filter,
  Loader,
  Plus,
  Search,
  Target,
  Trash2,
  TrendingUp,
  Users,
  XCircle
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

const API_BASE_URL = 'https://marv.bhoomi.cloud/api'

const MyQuizzes = () => {
  const navigate = useNavigate()
  const token = localStorage.getItem('accessToken')

  const [quizzes, setQuizzes] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [selectedQuiz, setSelectedQuiz] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showAssignModal, setShowAssignModal] = useState(false)
  const [showLevelsModal, setShowLevelsModal] = useState(false)
  const [showAssignToLevelModal, setShowAssignToLevelModal] = useState(false)
  const [availableQuestions, setAvailableQuestions] = useState([])
  const [categories, setCategories] = useState([])
  const [subcategories, setSubcategories] = useState([])
  const [subjects, setSubjects] = useState([])
  const [categoryFilterAssign, setCategoryFilterAssign] = useState('')
  const [subjectFilterAssign, setSubjectFilterAssign] = useState('')
  const [selectedQuestions, setSelectedQuestions] = useState([])
  const [assignLoading, setAssignLoading] = useState(false)
  const [examLevels, setExamLevels] = useState([])
  const [selectedLevel, setSelectedLevel] = useState(null)
  const [showLevelForm, setShowLevelForm] = useState(false)
  const [levelFormData, setLevelFormData] = useState({
    name: '',
    order: 1,
    passPercentage: 40
  })
  const [editFormData, setEditFormData] = useState({
    title: '',
    description: '',
    duration: '',
    totalMarks: '',
    fee: '',
    negativeMarking: '',
    maxAttempts: 1,
    freeAttempts: 0,
    attemptFee: 0,
    showInstantResult: false,
    isMock: false,
    levelsEnabled: false,
    totalLevels: 1,
    category: '',
    subcategory: '',
    subject: '',
    status: '',
    scheduledDate: '',
    scheduledTime: '',
    cameraRequired: false,
    microphoneRequired: false
  })

  // Get current user ID from token
  const getCurrentUserId = () => {
    if (!token) return null
    try {
      const payload = JSON.parse(atob(token.split('.')[1]))
      return payload.id
    } catch (e) {
      return null
    }
  }

  const currentUserId = getCurrentUserId()

  // Fetch exams from API
  useEffect(() => {
    fetchMyQuizzes()
  }, [])

  const fetchMyQuizzes = async () => {
    try {
      setLoading(true)
      const res = await fetch(`${API_BASE_URL}/exams/list`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (res.ok) {
        const data = await res.json()
        // Filter exams created by current user
        const myExams = data.filter(exam =>
          exam.createdBy === currentUserId || exam.createdBy?._id === currentUserId
        )
        setQuizzes(myExams)
      } else {
        console.error('Failed to fetch exams')
      }
    } catch (err) {
      console.error('Error fetching exams:', err)
    } finally {
      setLoading(false)
    }
  }

  // Delete exam
  const handleDelete = async (examId) => {
    if (!window.confirm('Are you sure you want to delete this exam?')) return

    try {
      const res = await fetch(`${API_BASE_URL}/exams/delete/${examId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (res.ok) {
        alert('Exam deleted successfully!')
        fetchMyQuizzes() // Refresh list
      } else {
        const error = await res.json()
        alert('Failed to delete: ' + error.message)
      }
    } catch (err) {
      alert('Error: ' + err.message)
    }
  }

  // Toggle publish status
  const handleTogglePublish = async (examId, currentStatus) => {
    try {
      const endpoint = currentStatus ? 'unpublish' : 'publish'
      const res = await fetch(`${API_BASE_URL}/exams/${endpoint}/${examId}`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (res.ok) {
        alert(`Exam ${currentStatus ? 'unpublished' : 'published'} successfully!`)
        fetchMyQuizzes() // Refresh list
      } else {
        const error = await res.json()
        alert('Failed to update: ' + error.message)
      }
    } catch (err) {
      alert('Error: ' + err.message)
    }
  }

  // ============= LEVEL MANAGEMENT APIs =============

  // Fetch exam levels
  const fetchExamLevels = async (examId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/exam-levels/exam/${examId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        setExamLevels(Array.isArray(data) ? data : [])
      }
    } catch (err) {
      console.error('Error fetching exam levels:', err)
    }
  }

  // Create level
  const handleCreateLevel = async (examId) => {
    if (!levelFormData.name.trim()) {
      alert('Please enter level name')
      return
    }

    try {
      const res = await fetch(`${API_BASE_URL}/exam-levels/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          exam: examId,
          name: levelFormData.name,
          order: levelFormData.order,
          passPercentage: levelFormData.passPercentage
        })
      })

      if (res.ok) {
        alert('Level created successfully!')
        setShowLevelForm(false)
        setLevelFormData({ name: '', order: 1, passPercentage: 40 })
        fetchExamLevels(examId)
      } else {
        const error = await res.json()
        alert('Failed to create level: ' + error.message)
      }
    } catch (err) {
      alert('Error: ' + err.message)
    }
  }

  // Update level
  const handleUpdateLevel = async (levelId) => {
    try {
      const res = await fetch(`${API_BASE_URL}/exam-levels/update/${levelId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: levelFormData.name,
          passPercentage: levelFormData.passPercentage
        })
      })

      if (res.ok) {
        alert('Level updated successfully!')
        setShowLevelForm(false)
        setSelectedLevel(null)
        setLevelFormData({ name: '', order: 1, passPercentage: 40 })
        fetchExamLevels(selectedQuiz._id)
      } else {
        const error = await res.json()
        alert('Failed to update level: ' + error.message)
      }
    } catch (err) {
      alert('Error: ' + err.message)
    }
  }

  // Delete level
  const handleDeleteLevel = async (levelId) => {
    if (!window.confirm('Are you sure you want to delete this level?')) return

    try {
      const res = await fetch(`${API_BASE_URL}/exam-levels/delete/${levelId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (res.ok) {
        alert('Level deleted successfully!')
        fetchExamLevels(selectedQuiz._id)
      } else {
        const error = await res.json()
        alert('Failed to delete level: ' + error.message)
      }
    } catch (err) {
      alert('Error: ' + err.message)
    }
  }

  // Assign questions to level
  const handleAssignQuestionsToLevel = async (levelId) => {
    if (selectedQuestions.length === 0) {
      alert('Please select at least one question')
      return
    }

    try {
      setAssignLoading(true)
      const res = await fetch(`${API_BASE_URL}/exam-levels/assign-questions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          levelId: levelId,
          questions: selectedQuestions,
          order: 1
        })
      })

      if (res.ok) {
        alert(`${selectedQuestions.length} questions assigned to level successfully!`)
        setSelectedQuestions([])
        setShowAssignToLevelModal(false)
        fetchExamLevels(selectedQuiz._id)
      } else {
        const error = await res.json()
        alert('Failed to assign questions: ' + error.message)
      }
    } catch (err) {
      alert('Error: ' + err.message)
    } finally {
      setAssignLoading(false)
    }
  }

  // Open assign questions to level modal
  const openAssignToLevelModal = (level) => {
    setSelectedLevel(level)
    // Pre-select already assigned questions to this level
    const assignedIds = level.questions?.map(q => typeof q === 'object' ? q._id : q) || []
    setSelectedQuestions(assignedIds)
    setShowAssignToLevelModal(true)
    fetchCategories()
    fetchQuestions()
    setCategoryFilterAssign('')
    setSubjectFilterAssign('')
  }

  // Open levels modal
  const openLevelsModal = (quiz) => {
    setSelectedQuiz(quiz)
    setShowLevelsModal(true)
    fetchExamLevels(quiz._id)
  }

  // ============= END LEVEL MANAGEMENT APIs =============

  // Fetch categories
  const fetchCategories = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/categories/list`, {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        setCategories(Array.isArray(data) ? data : [])
      }
    } catch (err) {
      console.error('Error fetching categories:', err)
    }
  }

  // Fetch subcategories by category
  const fetchSubcategories = async (categoryId = '') => {
    try {
      if (!categoryId) {
        setSubcategories([])
        return
      }
      console.log('Fetching subcategories for categoryId:', categoryId)
      const res = await fetch(`${API_BASE_URL}/sub-categories/by-category/${categoryId}`, {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        console.log('Subcategories fetched:', data)
        setSubcategories(Array.isArray(data) ? data : [])
      } else {
        console.error('Failed to fetch subcategories, status:', res.status)
      }
    } catch (err) {
      console.error('Error fetching subcategories:', err)
      setSubcategories([])
    }
  }

  // Fetch subjects (by subcategory or category)
  const fetchSubjects = async (subcategoryId = '', categoryId = '') => {
    try {
      if (!subcategoryId || !categoryId) {
        console.log('Subcategory or category missing, clearing subjects')
        setSubjects([])
        return
      }

      const url = `${API_BASE_URL}/subjects/by-category-sub/${categoryId}/${subcategoryId}`
      console.log('Fetching subjects from URL:', url)
      const res = await fetch(url, {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        console.log('Subjects fetched:', data)
        console.log('Number of subjects:', Array.isArray(data) ? data.length : 0)
        setSubjects(Array.isArray(data) ? data : [])
      } else {
        console.error('Failed to fetch subjects, status:', res.status)
        const errorText = await res.text()
        console.error('Error response:', errorText)
        setSubjects([])
      }
    } catch (err) {
      console.error('Error fetching subjects:', err)
      setSubjects([])
    }
  }

  // Fetch available questions for assignment with filters
  const fetchQuestions = async (categoryId = '', subjectId = '') => {
    try {
      let url = `${API_BASE_URL}/questions/filter?`;
      if (categoryId) url += `category=${categoryId}&`;
      if (subjectId) url += `subject=${subjectId}&`;
      const res = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        setAvailableQuestions(Array.isArray(data) ? data : [])
      }
    } catch (err) {
      console.error('Error fetching questions:', err)
    }
  }

  // Open assign questions modal
  const openAssignModal = (quiz) => {
    setSelectedQuiz(quiz)
    // Pre-select already assigned questions
    const assignedIds = quiz.questions?.map(q => typeof q === 'object' ? q._id : q) || []
    setSelectedQuestions(assignedIds)
    setShowAssignModal(true)
    fetchCategories()
    fetchSubjects()
    fetchQuestions()
    setCategoryFilterAssign('')
    setSubjectFilterAssign('')
  }

  // Toggle question selection
  const toggleQuestionSelection = (questionId) => {
    setSelectedQuestions(prev => {
      if (prev.includes(questionId)) {
        return prev.filter(id => id !== questionId)
      } else {
        return [...prev, questionId]
      }
    })
  }

  // Assign questions to exam
  const handleAssignQuestions = async () => {
    if (selectedQuestions.length === 0) {
      alert('Please select at least one question')
      return
    }

    try {
      setAssignLoading(true)
      const res = await fetch(`${API_BASE_URL}/exams/assign-questions/${selectedQuiz._id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ questions: selectedQuestions })
      })

      if (res.ok) {
        alert(`${selectedQuestions.length} questions assigned successfully!`)
        setShowAssignModal(false)
        setSelectedQuestions([])
        fetchMyQuizzes() // Refresh list
      } else {
        const error = await res.json()
        alert('Failed to assign questions: ' + error.message)
      }
    } catch (err) {
      alert('Error: ' + err.message)
    } finally {
      setAssignLoading(false)
    }
  }

  // Update exam details
  const handleUpdate = async (examId, updateData) => {
    try {
      const res = await fetch(`${API_BASE_URL}/exams/update/${examId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updateData)
      })

      if (res.ok) {
        alert('Exam updated successfully!')
        setShowEditModal(false)
        fetchMyQuizzes() // Refresh list
        return true
      } else {
        const error = await res.json()
        alert('Failed to update: ' + error.message)
        return false
      }
    } catch (err) {
      alert('Error: ' + err.message)
      return false
    }
  }

  // Open edit modal
  const openEditModal = async (quiz) => {
    setSelectedQuiz(quiz)
    const categoryId = quiz.category?._id || quiz.category || ''
    const subcategoryId = quiz.subcategory?._id || quiz.subcategory || quiz.subCategory?._id || quiz.subCategory || ''

    console.log('Opening edit modal for quiz:', quiz.title)
    console.log('Category ID:', categoryId)
    console.log('Subcategory ID:', subcategoryId)
    console.log('Full quiz object:', quiz)
    console.log('Quiz status:', quiz.status)
    console.log('Quiz startTime:', quiz.startTime)
    console.log('Quiz scheduledDate:', quiz.scheduledDate)

    // Extract date and time from startTime or scheduledDate if exists
    let schedDate = ''
    let schedTime = ''
    const dateField = quiz.startTime || quiz.scheduledDate
    if (dateField) {
      const dateObj = new Date(dateField)
      // Get local date and time (not UTC)
      const year = dateObj.getFullYear()
      const month = String(dateObj.getMonth() + 1).padStart(2, '0')
      const day = String(dateObj.getDate()).padStart(2, '0')
      const hours = String(dateObj.getHours()).padStart(2, '0')
      const minutes = String(dateObj.getMinutes()).padStart(2, '0')

      schedDate = `${year}-${month}-${day}`
      schedTime = `${hours}:${minutes}`

      console.log('Parsed schedule date:', schedDate)
      console.log('Parsed schedule time:', schedTime)
    }

    // Determine status - if startTime/scheduledDate exists and status is not explicitly set, use 'scheduled'
    let examStatus = quiz.status
    if (!examStatus) {
      if (dateField) {
        examStatus = 'scheduled'
      } else if (quiz.isPublished) {
        examStatus = 'published'
      } else {
        examStatus = 'draft'
      }
    }

    console.log('Final status to set:', examStatus)

    setEditFormData({
      title: quiz.title || '',
      description: quiz.description || '',
      instructions: quiz.instructions || '',
      duration: quiz.duration || '',
      totalMarks: quiz.totalMarks || 0,
      fee: quiz.fee || 0,
      negativeMarking: quiz.negativeMarking || 0,
      maxAttempts: quiz.maxAttempts || 1,
      freeAttempts: quiz.freeAttempts || 0,
      attemptFee: quiz.attemptFee || 0,
      showInstantResult: quiz.showInstantResult || false,
      isMock: quiz.isMock || false,
      levelsEnabled: quiz.levelsEnabled || false,
      totalLevels: quiz.totalLevels || 1,
      subject: quiz.subject?._id || quiz.subject || '',
      category: categoryId,
      subcategory: subcategoryId,
      status: examStatus,
      scheduledDate: schedDate,
      scheduledTime: schedTime,
      cameraRequired: quiz.cameraRequired || false,
      microphoneRequired: quiz.microphoneRequired || false
    })
    setShowEditModal(true)

    // Fetch categories first
    console.log('Fetching categories...')
    await fetchCategories()

    // If category exists, fetch subcategories
    if (categoryId) {
      console.log('Fetching subcategories for category:', categoryId)
      await fetchSubcategories(categoryId)
    }

    // If subcategory exists, fetch subjects
    if (subcategoryId) {
      console.log('Fetching subjects for subcategory:', subcategoryId)
      await fetchSubjects(subcategoryId, categoryId)
    }
  }

  // Handle form submission
  const handleEditSubmit = (e) => {
    e.preventDefault()
    if (selectedQuiz) {
      // Combine date and time for startTime if status is scheduled
      let updateData = { ...editFormData }

      if (editFormData.status === 'scheduled' && editFormData.scheduledDate && editFormData.scheduledTime) {
        // Create a proper date object from local date/time and convert to ISO
        const localDateTime = new Date(`${editFormData.scheduledDate}T${editFormData.scheduledTime}:00`)
        // Convert to ISO string (this will be in UTC)
        updateData.startTime = localDateTime.toISOString()
        // Also send as scheduledDate for backwards compatibility
        updateData.scheduledDate = updateData.startTime
      } else if (editFormData.status !== 'scheduled') {
        // If not scheduled, remove both fields
        updateData.startTime = null
        updateData.scheduledDate = null
      }

      // Remove scheduledTime as it's only for UI
      delete updateData.scheduledTime

      console.log('Updating exam with data:', updateData)
      handleUpdate(selectedQuiz._id, updateData)
    }
  }

  const stats = [
    { title: 'Total Quizzes', value: quizzes.length.toString(), change: 'All exams', color: 'bg-blue-500', icon: BookOpen },
    { title: 'Active Quizzes', value: quizzes.filter(q => q.status === 'active' || q.isPublished).length.toString(), change: 'Published', color: 'bg-green-500', icon: CheckCircle },
    { title: 'Draft Quizzes', value: quizzes.filter(q => q.status === 'draft' || !q.isPublished).length.toString(), change: 'Unpublished', color: 'bg-yellow-500', icon: AlertCircle },
    { title: 'Total Questions', value: quizzes.reduce((sum, q) => sum + (q.questions?.length || 0), 0).toString(), change: 'Questions', color: 'bg-purple-500', icon: Target }
  ]

  const getStatusBadge = (status) => {
    const statusConfig = {
      active: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
      published: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
      draft: { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: AlertCircle },
      pending: { bg: 'bg-gray-100', text: 'text-gray-800', icon: Clock },
      scheduled: { bg: 'bg-blue-100', text: 'text-blue-800', icon: Calendar },
      completed: { bg: 'bg-blue-100', text: 'text-blue-800', icon: XCircle }
    }
    const config = statusConfig[status] || statusConfig['draft']
    const Icon = config.icon
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
        <Icon className="w-3 h-3 mr-1" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    )
  }

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Easy': return 'text-green-600 bg-green-50'
      case 'Medium': return 'text-yellow-600 bg-yellow-50'
      case 'Hard': return 'text-red-600 bg-red-50'
      default: return 'text-gray-600 bg-gray-50'
    }
  }

  const filteredQuizzes = quizzes.filter(quiz => {
    const title = quiz.title || ''
    const categoryName = quiz.category?.name || quiz.category || ''

    const matchesSearch = title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      categoryName.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || quiz.status === statusFilter ||
      (statusFilter === 'active' && quiz.isPublished) ||
      (statusFilter === 'draft' && !quiz.isPublished)
    const matchesCategory = categoryFilter === 'all' ||
      categoryName.toLowerCase() === categoryFilter.toLowerCase()
    return matchesSearch && matchesStatus && matchesCategory
  })

  const QuizDetailsModal = ({ quiz, onClose }) => {
    if (!quiz) return null

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-gray-900">{quiz.title}</h3>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                <XCircle className="w-6 h-6" />
              </button>
            </div>
          </div>

          <div className="p-6 space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-600">Category</label>
                  <p className="text-gray-900">{quiz.category}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Questions</label>
                  <p className="text-gray-900">{quiz.questions}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Duration</label>
                  <p className="text-gray-900">{quiz.duration}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Difficulty</label>
                  <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(quiz.difficulty)}`}>
                    {quiz.difficulty}
                  </span>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-600">Participants</label>
                  <p className="text-gray-900">{quiz.participants}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Average Score</label>
                  <p className="text-gray-900">{quiz.avgScore}%</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Pass Rate</label>
                  <p className="text-gray-900">{quiz.passRate}%</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Top Score</label>
                  <p className="text-gray-900">{quiz.topScore}%</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <Users className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                <p className="font-semibold text-blue-600">{quiz.totalAttempts}</p>
                <p className="text-xs text-gray-600">Total Attempts</p>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <TrendingUp className="w-6 h-6 text-green-600 mx-auto mb-2" />
                <p className="font-semibold text-green-600">{quiz.passRate}%</p>
                <p className="text-xs text-gray-600">Pass Rate</p>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <Award className="w-6 h-6 text-purple-600 mx-auto mb-2" />
                <p className="font-semibold text-purple-600">{quiz.topScore}%</p>
                <p className="text-xs text-gray-600">Highest Score</p>
              </div>
            </div>

            <div className="flex space-x-3">
              <button className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                Edit Quiz
              </button>
              <button className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                View Results
              </button>
              <button className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors">
                Duplicate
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
          <h1 className="text-2xl font-bold text-gray-900">My Quizzes</h1>
          <p className="text-gray-600 mt-1">Manage and track your quiz collection</p>
        </div>
        <div className="flex items-center space-x-3 mt-4 sm:mt-0">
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

      {/* Search and Filters */}
      {/* <div className="bg-white rounded-xl p-6 card-shadow">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search quizzes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none w-64"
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
                <option value="active">Active</option>
                <option value="draft">Draft</option>
                <option value="completed">Completed</option>
              </select>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option value="all">All Categories</option>
                <option value="mathematics">Mathematics</option>
                <option value="physics">Physics</option>
                <option value="chemistry">Chemistry</option>
                <option value="english">English</option>
              </select>
            </div>
          </div>
          <div className="text-sm text-gray-600">
            {filteredQuizzes.length} quiz(es) found
          </div>
        </div>
      </div> */}

      {/* Quizzes Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader className="w-8 h-8 animate-spin text-blue-600" />
          <span className="ml-3 text-gray-600">Loading your quizzes...</span>
        </div>
      ) : filteredQuizzes.length === 0 ? (
        <div className="text-center py-20">
          <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No quizzes found</h3>
          <p className="text-gray-600 mb-6">Create your first quiz to get started</p>
          <button
            onClick={() => navigate('/create-quiz')}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create Quiz
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredQuizzes.map((quiz) => (
            <div key={quiz._id} className="bg-white rounded-xl p-6 card-shadow hover:card-shadow-lg transition-all duration-200">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 mb-1">{quiz.title}</h3>
                  <p className="text-sm text-gray-600">{quiz.category?.name || 'N/A'}</p>
                </div>
                <div className="flex items-center space-x-2">
                  {getStatusBadge(quiz.status || (quiz.isPublished ? 'active' : 'draft'))}
                </div>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Questions:</span>
                  <span className="font-medium">{quiz.questions?.length || 0}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Duration:</span>
                  <span className="font-medium">{quiz.duration} min</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Fee:</span>
                  <span className="font-medium">₹{quiz.fee || 0}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Subject:</span>
                  <span className="font-medium">{quiz.subject?.name || 'N/A'}</span>
                </div>
              </div>

              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <Calendar className="w-3 h-3 text-gray-400" />
                  <span className="text-xs text-gray-500">
                    {(quiz.startTime || quiz.scheduledDate)
                      ? `Start: ${new Date(quiz.startTime || quiz.scheduledDate).toLocaleDateString()} ${new Date(quiz.startTime || quiz.scheduledDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                      : `Created: ${new Date(quiz.createdAt).toLocaleDateString()} ${new Date(quiz.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                    }
                    {quiz.endTime && (
                      <span className="ml-2">
                        | End: {new Date(quiz.endTime).toLocaleDateString()} {new Date(quiz.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    )}
                  </span>
                </div>
                <span className={`text-xs font-medium px-2 py-1 rounded ${quiz.isPublished
                  ? 'bg-green-100 text-green-700'
                  : 'bg-yellow-100 text-yellow-700'
                  }`}>
                  {quiz.isPublished ? '✓ Published' : '○ Draft'}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {quiz.levelsEnabled && (
                  <button
                    onClick={() => openLevelsModal(quiz)}
                    className="flex items-center justify-center px-2 py-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors text-xs"
                    title="Manage Levels"
                  >
                    <Target className="w-3 h-3 mr-1" />
                    Levels
                  </button>
                )}
                <button
                  onClick={() => navigate(`/exam-submissions/${quiz._id}`)}
                  className="flex items-center justify-center px-2 py-2 bg-purple-50 text-purple-600 rounded-lg hover:bg-purple-100 transition-colors text-xs"
                  title="View Submissions"
                >
                  <Users className="w-3 h-3 mr-1" />
                  Results
                </button>
                <button
                  onClick={() => openEditModal(quiz)}
                  className="flex items-center justify-center px-2 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors text-xs"
                  title="Edit Exam"
                >
                  <Edit className="w-3 h-3 mr-1" />
                  Edit
                </button>
              </div>
              
              <button
                onClick={() => handleDelete(quiz._id)}
                className="w-full mt-2 flex items-center justify-center px-2 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors text-xs font-medium"
                title="Delete Exam"
              >
                <Trash2 className="w-3 h-3 mr-1" />
                Delete Exam
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-gray-900">Edit Exam</h3>
                <button
                  onClick={() => setShowEditModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              </div>
            </div>

            <form onSubmit={handleEditSubmit} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Exam Title *
                </label>
                <input
                  type="text"
                  value={editFormData.title}
                  onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={editFormData.description}
                  onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  rows="2"
                  placeholder="Enter exam description"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category *
                </label>
                <select
                  value={editFormData.category}
                  onChange={(e) => {
                    const categoryId = e.target.value
                    setEditFormData({ ...editFormData, category: categoryId, subcategory: '', subject: '' })
                    fetchSubcategories(categoryId)
                    setSubjects([])
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  required
                >
                  <option value="">Select Category</option>
                  {categories.map(cat => (
                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Sub Category *
                </label>
                <select
                  value={editFormData.subcategory}
                  onChange={(e) => {
                    const subcategoryId = e.target.value
                    setEditFormData({ ...editFormData, subcategory: subcategoryId, subject: '' })
                    fetchSubjects(subcategoryId, editFormData.category)
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  required
                  disabled={!editFormData.category}
                >
                  <option value="">Select Sub Category</option>
                  {subcategories.map(sub => (
                    <option key={sub._id} value={sub._id}>{sub.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Subject *
                </label>
                <select
                  value={editFormData.subject}
                  onChange={(e) => setEditFormData({ ...editFormData, subject: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  required
                  disabled={!editFormData.subcategory}
                >
                  <option value="">Select Subject</option>
                  {subjects.map(sub => (
                    <option key={sub._id} value={sub._id}>{sub.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    ⏱️ Duration (minutes) *
                  </label>
                  <input
                    type="number"
                    value={editFormData.duration}
                    onChange={(e) => setEditFormData({ ...editFormData, duration: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    min="5"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    📊 Total Marks
                  </label>
                  <input
                    type="number"
                    value={editFormData.totalMarks}
                    onChange={(e) => setEditFormData({ ...editFormData, totalMarks: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    min="1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    ➖ Negative Marking
                  </label>
                  <input
                    type="number"
                    value={editFormData.negativeMarking}
                    onChange={(e) => setEditFormData({ ...editFormData, negativeMarking: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    min="0"
                    step="0.25"
                  />
                </div>
              </div>

              {/* Payment Model Selection */}
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-5 bg-gradient-to-br from-blue-50 to-purple-50">
                <h3 className="text-base font-semibold text-gray-900 mb-2 flex items-center gap-2">
                  💳 Payment Configuration
                </h3>
                <p className="text-xs text-gray-600 mb-3">
                  Choose one payment model for this exam:
                </p>

                {/* Option 1: One-time Fee */}
                {(!editFormData.maxAttempts || editFormData.maxAttempts === 0 || editFormData.maxAttempts === 1) && 
                 (!editFormData.freeAttempts || editFormData.freeAttempts === 0) && 
                 (!editFormData.attemptFee || editFormData.attemptFee === 0) && (
                  <div className="bg-white rounded-lg p-3 border-2 border-blue-300 shadow-sm">
                    <div className="flex items-start gap-2 mb-2">
                      <div className="w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold">
                        1
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-sm text-gray-900 mb-1">One-Time Exam Fee</h4>
                        <p className="text-xs text-gray-600 mb-2">
                          Student pays once to access the exam
                        </p>
                        <div>
                          <label className="block text-xs font-medium text-gray-700 mb-1">
                            Exam Fee (₹)
                          </label>
                          <input
                            type="number"
                            value={editFormData.fee}
                            onChange={(e) => setEditFormData({ ...editFormData, fee: parseInt(e.target.value) || 0 })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm"
                            min="0"
                            placeholder="e.g., 100"
                          />
                        </div>
                      </div>
                    </div>
                    <div className="bg-blue-50 rounded p-2 text-xs text-blue-700">
                      <strong>Example:</strong> Fee = ₹100 → Pay once, attempt as per max attempts
                    </div>
                  </div>
                )}

                {/* Option 2: Per-Attempt Fee Model */}
                {(!editFormData.fee || editFormData.fee === 0) && (
                  <div className="bg-white rounded-lg p-3 border-2 border-green-300 shadow-sm">
                    <div className="flex items-start gap-2 mb-2">
                      <div className="w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold">
                        2
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-sm text-gray-900 mb-1">Per-Attempt Payment Model</h4>
                        <p className="text-xs text-gray-600 mb-2">
                          Offer free attempts, then charge per attempt
                        </p>
                        
                        <div className="space-y-2">
                          {!editFormData.isMock && (
                            <div>
                              <label className="block text-xs font-medium text-gray-700 mb-1">
                                Maximum Attempts
                              </label>
                              <input
                                type="number"
                                value={editFormData.maxAttempts}
                                onChange={(e) => setEditFormData({ ...editFormData, maxAttempts: parseInt(e.target.value) || 1 })}
                                className="w-full px-2 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none text-sm"
                                min="1"
                                placeholder="999 for unlimited"
                              />
                            </div>
                          )}

                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="block text-xs font-medium text-gray-700 mb-1">
                                🎁 Free Attempts
                              </label>
                              <input
                                type="number"
                                value={editFormData.freeAttempts}
                                onChange={(e) => setEditFormData({ ...editFormData, freeAttempts: parseInt(e.target.value) || 0 })}
                                className="w-full px-2 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none text-sm"
                                min="0"
                                placeholder="e.g., 3"
                              />
                            </div>

                            <div>
                              <label className="block text-xs font-medium text-gray-700 mb-1">
                                💵 Fee (₹)
                              </label>
                              <input
                                type="number"
                                value={editFormData.attemptFee}
                                onChange={(e) => setEditFormData({ ...editFormData, attemptFee: parseInt(e.target.value) || 0 })}
                                className="w-full px-2 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none text-sm"
                                min="0"
                                placeholder="e.g., 50"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="bg-green-50 rounded p-2 text-xs text-green-700">
                      <strong>Example:</strong> Free=3, Fee=₹50 → First 3 free, then ₹50/attempt
                    </div>
                  </div>
                )}

                {/* Status field moved here */}
                <div className="mt-3">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Status *
                  </label>
                  <select
                    value={editFormData.status}
                    onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    required
                  >
                    <option value="draft">Draft</option>
                    <option value="scheduled">Scheduled</option>
                    <option value="published">Published</option>
                  </select>
                </div>
              </div>

              {/* Checkbox Options */}
              <div className="p-3 bg-gray-50 rounded-lg">
                <div>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editFormData.isMock}
                      onChange={(e) => {
                        const isMock = e.target.checked
                        setEditFormData({ 
                          ...editFormData, 
                          isMock,
                          // When isMock is true, set unlimited attempts
                          maxAttempts: isMock ? 999 : 1
                        })
                      }}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm font-medium text-gray-700">Mock Exam</span>
                  </label>
                  {editFormData.isMock && (
                    <p className="text-xs text-gray-500 mt-1 ml-6">Unlimited attempts enabled for mock exam</p>
                  )}
                </div>

                {/* Level System */}
                <div className="border-t border-gray-200 pt-3 mt-3">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editFormData.levelsEnabled}
                      onChange={(e) => setEditFormData({ ...editFormData, levelsEnabled: e.target.checked })}
                      className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                    />
                    <span className="text-sm font-medium text-gray-700">📊 Enable Level System</span>
                  </label>
                  <p className="text-xs text-gray-500 mt-1 ml-6">
                    Divide exam into multiple levels
                  </p>
                  
                  {editFormData.levelsEnabled && (
                    <div className="ml-6 mt-3">
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Total Levels
                      </label>
                      <input
                        type="number"
                        value={editFormData.totalLevels}
                        onChange={(e) => setEditFormData({ ...editFormData, totalLevels: parseInt(e.target.value) || 1 })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
                        min="1"
                        max="10"
                        placeholder="e.g., 3"
                      />
                      <p className="text-xs text-gray-500 mt-1">Number of levels (1-10)</p>
                    </div>
                  )}
                </div>
              </div>

              {editFormData.status === 'scheduled' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Schedule Date *
                    </label>
                    <input
                      type="date"
                      value={editFormData.scheduledDate}
                      onChange={(e) => setEditFormData({ ...editFormData, scheduledDate: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      min={new Date().toISOString().split('T')[0]}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Schedule Time *
                    </label>
                    <input
                      type="time"
                      value={editFormData.scheduledTime}
                      onChange={(e) => setEditFormData({ ...editFormData, scheduledTime: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      required
                    />
                  </div>
                </>
              )}

              {/* Proctoring Settings */}
              <div className="border-t border-gray-200 pt-4">
                <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <span className="text-lg">🎥</span>
                  Proctoring Settings
                </h4>
                <div className="space-y-3">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editFormData.cameraRequired || false}
                      onChange={(e) => setEditFormData({ ...editFormData, cameraRequired: e.target.checked })}
                      className="w-4 h-4 text-red-600 border-gray-300 rounded focus:ring-red-500"
                    />
                    <span className="text-sm font-medium text-gray-700">Camera Required</span>
                  </label>
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editFormData.microphoneRequired || false}
                      onChange={(e) => setEditFormData({ ...editFormData, microphoneRequired: e.target.checked })}
                      className="w-4 h-4 text-red-600 border-gray-300 rounded focus:ring-red-500"
                    />
                    <span className="text-sm font-medium text-gray-700">Microphone Required</span>
                  </label>
                </div>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Update Exam
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quiz Details Modal */}
      {showModal && (
        <QuizDetailsModal
          quiz={selectedQuiz}
          onClose={() => { setShowModal(false); setSelectedQuiz(null) }}
        />
      )}
      {/* Assign Questions Modal */}
      {showAssignModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">Assign Questions</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {selectedQuiz?.title} - Select questions to assign
                  </p>
                </div>
                <button
                  onClick={() => { setShowAssignModal(false); setSelectedQuestions([]); }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-hidden flex">
              {/* Left side - Available Questions */}
              <div className="flex-1 border-r border-gray-200 overflow-y-auto">
                <div className="p-6">
                  {/* Filters */}
                  <div className="flex flex-col space-y-4 mb-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                      <select
                        value={categoryFilterAssign}
                        onChange={e => {
                          setCategoryFilterAssign(e.target.value)
                          setSubjectFilterAssign('')
                          fetchSubjects(e.target.value)
                          fetchQuestions(e.target.value, '')
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      >
                        <option value="">All Categories</option>
                        {categories.map(cat => (
                          <option key={cat._id} value={cat._id}>{cat.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                      <select
                        value={subjectFilterAssign}
                        onChange={e => {
                          setSubjectFilterAssign(e.target.value)
                          fetchQuestions(categoryFilterAssign, e.target.value)
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      >
                        <option value="">All Subjects</option>
                        {subjects.map(sub => (
                          <option key={sub._id} value={sub._id}>{sub.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {availableQuestions.length === 0 ? (
                    <div className="text-center py-12">
                      <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-600 mb-4">No questions available</p>
                      <p className="text-sm text-gray-500">Create questions first to assign them to exams</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {availableQuestions.map((question) => (
                        <div
                          key={question._id}
                          className={`p-4 border-2 rounded-lg transition-all ${selectedQuestions.includes(question._id)
                            ? 'border-green-500 bg-green-50'
                            : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                            }`}
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex flex-wrap items-center gap-2 mb-2">
                                <span className={`px-2 py-1 rounded text-xs font-medium ${question.type === 'mcq_multi' ? 'bg-blue-100 text-blue-800' :
                                  question.type === 'mcq_single' ? 'bg-blue-100 text-blue-800' :
                                    question.type === 'mcq' ? 'bg-blue-100 text-blue-800' :
                                      question.type === 'true_false' ? 'bg-green-100 text-green-800' :
                                        question.type === 'numerical' ? 'bg-purple-100 text-purple-800' :
                                          question.type === 'descriptive' ? 'bg-orange-100 text-orange-800' :
                                            'bg-yellow-100 text-yellow-800'
                                  }`}>
                                  {question.type.toUpperCase().replace('_', ' ')}
                                </span>
                                <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs font-medium">
                                  {question.category?.name || 'N/A'}
                                </span>
                                {/* Difficulty Badge */}
                                {question.difficulty && (
                                  <span className={`px-2 py-1 rounded text-xs font-semibold ${question.difficulty === 'easy'
                                    ? 'bg-green-100 text-green-700'
                                    : question.difficulty === 'medium'
                                      ? 'bg-yellow-100 text-yellow-700'
                                      : question.difficulty === 'hard'
                                        ? 'bg-red-100 text-red-700'
                                        : 'bg-gray-100 text-gray-700'
                                    }`}>
                                    {question.difficulty === 'easy' && '🟢 Easy'}
                                    {question.difficulty === 'medium' && '🟡 Medium'}
                                    {question.difficulty === 'hard' && '🔴 Hard'}
                                    {!['easy', 'medium', 'hard'].includes(question.difficulty) && question.difficulty}
                                  </span>
                                )}
                                {/* Time Limit Badge */}
                                {question.timeLimit !== undefined && question.timeLimit !== null && (
                                  <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-semibold">
                                    ⏱️ {question.timeLimit}s
                                  </span>
                                )}
                                {/* Marks Badge */}
                                {(question.marks !== undefined && question.marks !== null) && (
                                  <span className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-xs font-semibold">
                                    ⭐ {question.marks} {question.marks === 1 ? 'Mark' : 'Marks'}
                                  </span>
                                )}
                                {/* Negative Marks Badge */}
                                {(question.negativeMarks !== undefined && question.negativeMarks !== null && question.negativeMarks > 0) && (
                                  <span className="px-2 py-1 bg-red-100 text-red-700 rounded text-xs font-semibold">
                                    ➖ {question.negativeMarks} Negative
                                  </span>
                                )}
                              </div>
                              <p className="text-gray-900 font-medium mb-2 line-clamp-2">
                                {question.questionText}
                              </p>
                              <div className="flex items-center space-x-3 text-xs text-gray-500">
                                <span>Subject: {question.subject?.name || 'N/A'}</span>
                                <span>•</span>
                                <span>{question.options?.length || 0} options</span>
                              </div>
                            </div>
                            <button
                              onClick={() => toggleQuestionSelection(question._id)}
                              className={`px-3 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-colors flex-shrink-0 ${selectedQuestions.includes(question._id)
                                ? 'bg-green-600 text-white hover:bg-green-700'
                                : 'bg-blue-500 text-white hover:bg-blue-600'
                                }`}
                            >
                              {selectedQuestions.includes(question._id) ? 'Added ✓' : 'Add'}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Right side - Selected Questions */}
              <div className="w-80 bg-gray-50 border-l border-gray-200 overflow-y-auto">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-semibold text-gray-900">Selected Questions</h4>
                    <span className="bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded-full">
                      {selectedQuestions.length}
                    </span>
                  </div>

                  {selectedQuestions.length === 0 ? (
                    <div className="text-center py-8">
                      <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-500 text-sm">No questions selected</p>
                      <p className="text-gray-400 text-xs mt-1">Click "Add" to select questions</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {selectedQuestions.map((questionId) => {
                        const question = availableQuestions.find(q => q._id === questionId)
                        return question ? (
                          <div
                            key={questionId}
                            className="p-3 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-900 line-clamp-2">
                                  {question.questionText}
                                </p>
                                <p className="text-xs text-gray-600 mt-1">
                                  {question.category?.name}
                                </p>
                              </div>
                              <button
                                onClick={() => toggleQuestionSelection(questionId)}
                                className="flex-shrink-0 p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded transition-colors"
                                title="Remove question"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ) : null
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-200 bg-gray-50 flex space-x-3">
              <button
                onClick={() => { setShowAssignModal(false); setSelectedQuestions([]); }}
                disabled={assignLoading}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleAssignQuestions}
                disabled={assignLoading || selectedQuestions.length === 0}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {assignLoading ? (
                  <>
                    <Loader className="w-4 h-4 mr-2 animate-spin" />
                    Assigning...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Assign {selectedQuestions.length} Question(s)
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Levels Management Modal */}
      {showLevelsModal && selectedQuiz && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">Manage Levels</h3>
                  <p className="text-sm text-gray-600 mt-1">{selectedQuiz.title}</p>
                </div>
                <button
                  onClick={() => {
                    setShowLevelsModal(false)
                    setShowLevelForm(false)
                    setSelectedLevel(null)
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {/* Add Level Button */}
              {!showLevelForm && (
                <button
                  onClick={() => {
                    setShowLevelForm(true)
                    setLevelFormData({ name: '', order: examLevels.length + 1, passPercentage: 40 })
                  }}
                  className="mb-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Level
                </button>
              )}

              {/* Level Form */}
              {showLevelForm && (
                <div className="bg-gray-50 rounded-lg p-4 mb-4">
                  <h4 className="font-semibold text-gray-900 mb-4">
                    {selectedLevel ? 'Edit Level' : 'New Level'}
                  </h4>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Level Name *</label>
                      <input
                        type="text"
                        value={levelFormData.name}
                        onChange={(e) => setLevelFormData({ ...levelFormData, name: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        placeholder="e.g., Level 1 - Easy"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Order</label>
                      <input
                        type="number"
                        value={levelFormData.order}
                        onChange={(e) => setLevelFormData({ ...levelFormData, order: parseInt(e.target.value) || 1 })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        min="1"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Pass Percentage</label>
                      <input
                        type="number"
                        value={levelFormData.passPercentage}
                        onChange={(e) => setLevelFormData({ ...levelFormData, passPercentage: parseInt(e.target.value) || 0 })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        min="0"
                        max="100"
                      />
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => {
                          if (selectedLevel) {
                            handleUpdateLevel(selectedLevel._id)
                          } else {
                            handleCreateLevel(selectedQuiz._id)
                          }
                        }}
                        className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                      >
                        {selectedLevel ? 'Update' : 'Create'} Level
                      </button>
                      <button
                        onClick={() => {
                          setShowLevelForm(false)
                          setSelectedLevel(null)
                          setLevelFormData({ name: '', order: 1, passPercentage: 40 })
                        }}
                        className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Levels List */}
              <div className="space-y-3">
                {examLevels.length === 0 ? (
                  <div className="text-center py-12">
                    <Target className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-600">No levels created yet</p>
                    <p className="text-sm text-gray-500 mt-1">Click "Add Level" to create levels for this exam</p>
                  </div>
                ) : (
                  examLevels.sort((a, b) => a.order - b.order).map((level) => (
                    <div key={level._id} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h4 className="font-semibold text-gray-900">{level.name}</h4>
                          <p className="text-sm text-gray-600">
                            Order: {level.order} | Pass: {level.passPercentage}% | Questions: {level.questions?.length || 0}
                          </p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => {
                              setSelectedLevel(level)
                              setLevelFormData({
                                name: level.name,
                                order: level.order,
                                passPercentage: level.passPercentage
                              })
                              setShowLevelForm(true)
                            }}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Edit Level"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteLevel(level._id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete Level"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <button
                        onClick={() => openAssignToLevelModal(level)}
                        className="w-full px-3 py-2 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors text-sm font-medium"
                      >
                        Assign Questions to this Level
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 bg-gray-50">
              <button
                onClick={() => {
                  setShowLevelsModal(false)
                  setShowLevelForm(false)
                  setSelectedLevel(null)
                }}
                className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Assign Questions to Level Modal */}
      {showAssignToLevelModal && selectedLevel && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">Assign Questions to Level</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {selectedLevel.name} - Select questions to assign
                  </p>
                </div>
                <button
                  onClick={() => { setShowAssignToLevelModal(false); setSelectedQuestions([]); setSelectedLevel(null); }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-hidden flex">
              {/* Left side - Available Questions */}
              <div className="flex-1 border-r border-gray-200 overflow-y-auto">
                <div className="p-6">
                  {/* Filters */}
                  <div className="flex flex-col space-y-4 mb-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                      <select
                        value={categoryFilterAssign}
                        onChange={e => {
                          setCategoryFilterAssign(e.target.value)
                          setSubjectFilterAssign('')
                          fetchSubcategories(e.target.value)
                          fetchQuestions(e.target.value, '')
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      >
                        <option value="">All Categories</option>
                        {categories.map(cat => (
                          <option key={cat._id} value={cat._id}>{cat.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                      <select
                        value={subjectFilterAssign}
                        onChange={e => {
                          setSubjectFilterAssign(e.target.value)
                          fetchQuestions(categoryFilterAssign, e.target.value)
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      >
                        <option value="">All Subjects</option>
                        {subjects.map(sub => (
                          <option key={sub._id} value={sub._id}>{sub.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {availableQuestions.length === 0 ? (
                    <div className="text-center py-12">
                      <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-600 mb-4">No questions available</p>
                      <p className="text-sm text-gray-500">Create questions first to assign them to levels</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {availableQuestions.map((question) => (
                        <div
                          key={question._id}
                          className={`p-4 border-2 rounded-lg transition-all ${selectedQuestions.includes(question._id)
                            ? 'border-green-500 bg-green-50'
                            : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                            }`}
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex flex-wrap items-center gap-2 mb-2">
                                <span className={`px-2 py-1 rounded text-xs font-medium ${question.type === 'mcq_multi' ? 'bg-blue-100 text-blue-800' :
                                  question.type === 'mcq_single' ? 'bg-blue-100 text-blue-800' :
                                    question.type === 'mcq' ? 'bg-blue-100 text-blue-800' :
                                      question.type === 'true_false' ? 'bg-green-100 text-green-800' :
                                        question.type === 'numerical' ? 'bg-purple-100 text-purple-800' :
                                          question.type === 'descriptive' ? 'bg-orange-100 text-orange-800' :
                                            'bg-yellow-100 text-yellow-800'
                                  }`}>
                                  {question.type.toUpperCase().replace('_', ' ')}
                                </span>
                                <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs font-medium">
                                  {question.category?.name || 'N/A'}
                                </span>
                                {/* Difficulty Badge */}
                                {question.difficulty && (
                                  <span className={`px-2 py-1 rounded text-xs font-semibold ${question.difficulty === 'easy'
                                    ? 'bg-green-100 text-green-700'
                                    : question.difficulty === 'medium'
                                      ? 'bg-yellow-100 text-yellow-700'
                                      : question.difficulty === 'hard'
                                        ? 'bg-red-100 text-red-700'
                                        : 'bg-gray-100 text-gray-700'
                                    }`}>
                                    {question.difficulty === 'easy' && '🟢 Easy'}
                                    {question.difficulty === 'medium' && '🟡 Medium'}
                                    {question.difficulty === 'hard' && '🔴 Hard'}
                                    {!['easy', 'medium', 'hard'].includes(question.difficulty) && question.difficulty}
                                  </span>
                                )}
                                {/* Time Limit Badge */}
                                {question.timeLimit !== undefined && question.timeLimit !== null && (
                                  <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-semibold">
                                    ⏱️ {question.timeLimit}s
                                  </span>
                                )}
                                {/* Marks Badge */}
                                {(question.marks !== undefined && question.marks !== null) && (
                                  <span className="px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-xs font-semibold">
                                    ⭐ {question.marks} {question.marks === 1 ? 'Mark' : 'Marks'}
                                  </span>
                                )}
                                {/* Negative Marks Badge */}
                                {(question.negativeMarks !== undefined && question.negativeMarks !== null && question.negativeMarks > 0) && (
                                  <span className="px-2 py-1 bg-red-100 text-red-700 rounded text-xs font-semibold">
                                    ➖ {question.negativeMarks} Negative
                                  </span>
                                )}
                              </div>
                              <p className="text-gray-900 font-medium mb-2 line-clamp-2">
                                {question.questionText}
                              </p>
                              <div className="flex items-center space-x-3 text-xs text-gray-500">
                                <span>Subject: {question.subject?.name || 'N/A'}</span>
                                <span>•</span>
                                <span>{question.options?.length || 0} options</span>
                              </div>
                            </div>
                            <button
                              onClick={() => toggleQuestionSelection(question._id)}
                              className={`px-3 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-colors flex-shrink-0 ${selectedQuestions.includes(question._id)
                                ? 'bg-green-600 text-white hover:bg-green-700'
                                : 'bg-blue-500 text-white hover:bg-blue-600'
                                }`}
                            >
                              {selectedQuestions.includes(question._id) ? 'Added ✓' : 'Add'}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Right side - Selected Questions */}
              <div className="w-80 bg-gray-50 border-l border-gray-200 overflow-y-auto">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-semibold text-gray-900">Selected Questions</h4>
                    <span className="bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded-full">
                      {selectedQuestions.length}
                    </span>
                  </div>

                  {selectedQuestions.length === 0 ? (
                    <div className="text-center py-8">
                      <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-500 text-sm">No questions selected</p>
                      <p className="text-gray-400 text-xs mt-1">Click "Add" to select questions</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {selectedQuestions.map((questionId) => {
                        const question = availableQuestions.find(q => q._id === questionId)
                        return question ? (
                          <div
                            key={questionId}
                            className="p-3 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-900 line-clamp-2">
                                  {question.questionText}
                                </p>
                                <p className="text-xs text-gray-600 mt-1">
                                  {question.category?.name}
                                </p>
                              </div>
                              <button
                                onClick={() => toggleQuestionSelection(questionId)}
                                className="flex-shrink-0 p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded transition-colors"
                                title="Remove question"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ) : null
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-200 bg-gray-50 flex space-x-3">
              <button
                onClick={() => { setShowAssignToLevelModal(false); setSelectedQuestions([]); setSelectedLevel(null); }}
                disabled={assignLoading}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleAssignQuestionsToLevel(selectedLevel._id)}
                disabled={assignLoading || selectedQuestions.length === 0}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {assignLoading ? (
                  <>
                    <Loader className="w-4 h-4 mr-2 animate-spin" />
                    Assigning...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Assign {selectedQuestions.length} Question(s) to Level
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default MyQuizzes