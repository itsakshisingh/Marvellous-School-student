import { CheckCircle, Clock, Edit, Loader, Save, Trash2, Upload, Users, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

const API_BASE_URL = 'https://marv.bhoomi.cloud/api'

const CreateQuiz = () => {
  const navigate = useNavigate()
  const token = localStorage.getItem('accessToken')

  // Decode token to get user role
  const getUserRole = () => {
    if (!token) return null
    try {
      const payload = JSON.parse(atob(token.split('.')[1]))
      return payload.role
    } catch {
      return null
    }
  }

  const userRole = getUserRole()

  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [categories, setCategories] = useState([])
  const [subjects, setSubjects] = useState([])
  const [subCategories, setSubCategories] = useState([])
  const [batches, setBatches] = useState([])
  const [levels, setLevels] = useState([])
  const [classes, setClasses] = useState([])
  const [createdExamId, setCreatedExamId] = useState(null)
  const [showSuccessModal, setShowSuccessModal] = useState(false)

  // CRUD Modals
  const [showCategoryModal, setShowCategoryModal] = useState(false)
  const [showSubjectModal, setShowSubjectModal] = useState(false)
  const [showSubCategoryModal, setShowSubCategoryModal] = useState(false)
  const [, setModalMode] = useState('create') // 'create' or 'edit'
  const [editingItem, setEditingItem] = useState(null)
  const [newItemName, setNewItemName] = useState('')
  const [selectedCategoryForSubject, setSelectedCategoryForSubject] = useState('')
  const [selectedCategoryForSubCategory, setSelectedCategoryForSubCategory] = useState('')

  const [quizData, setQuizData] = useState({
    title: '',
    description: '',
    instructions: '',
    category: '',
    subCategory: '',
    subject: '',
    duration: '',
    totalMarks: '',
    negativeMarking: '',
    fee: '',
    isMock: true,
    maxAttempts: '',
    showInstantResult: false,
    freeAttempts: '',
    attemptFee: '',
    startTime: '',
    endTime: '',
    levelsEnabled: false,
    totalLevels: 1,
    // New eligibility fields
    minAge: '',
    maxAge: '',
    allowedClasses: [],
    batches: [],
    level: '',
    isCommonExam: false,
    // Proctoring fields
    cameraRequired: false,
    microphoneRequired: false
  })

  const [questions, setQuestions] = useState([
    {
      id: Date.now(),
      questionText: '',
      type: 'mcq',
      options: [
        { text: '' },
        { text: '' },
        { text: '' },
        { text: '' }
      ],
      correctAnswer: '',
      marks: 1,
    }
  ])

  // Fetch Categories and Subjects on mount
  useEffect(() => {
    fetchCategories()
    fetchSubjects()
    fetchBatches()
    fetchLevels()
    fetchClasses()
  }, [])

  // Fetch subcategories when category changes
  useEffect(() => {
    if (quizData.category) {
      fetchSubCategories(quizData.category)
    } else {
      setSubCategories([])
      setSubjects([])
    }
  }, [quizData.category])

  // Fetch all subcategories when modal opens
  useEffect(() => {
    if (showSubCategoryModal && categories.length > 0) {
      fetchAllSubCategories()
    }
  }, [showSubCategoryModal])

  const fetchCategories = async () => {
    try {
      console.log('Fetching categories...')
      const res = await fetch(`${API_BASE_URL}/categories/list`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      console.log('Categories response status:', res.status)

      if (res.ok) {
        const data = await res.json()
        console.log('Categories fetched:', data)
        setCategories(data)
      } else {
        const error = await res.json()
        console.error('Failed to fetch categories:', error)
        alert('Failed to load categories. Please refresh the page.')
      }
    } catch (err) {
      console.error('Error fetching categories:', err)
      alert('Error loading categories: ' + err.message)
    }
  }

  const fetchSubjects = async () => {
    try {
      console.log('🔍 Fetching subjects...')

      // For now, initialize with empty array since subjects need category/subcategory
      // They will be loaded when category and subcategory are selected
      setAllSubjects([])
      setSubjects([])
      console.log('✅ Subjects initialized - will load when category/subcategory selected')

    } catch (error) {
      console.error('❌ Error initializing subjects:', error)
    }
  }

  const fetchBatches = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/batches`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        setBatches(data)
      }
    } catch (err) {
      console.error('Error fetching batches:', err)
    }
  }

  const fetchLevels = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/levels`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        setLevels(data)
      }
    } catch (err) {
      console.error('Error fetching levels:', err)
    }
  }

  const fetchClasses = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/classes`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        setClasses(data)
      }
    } catch (err) {
      console.error('Error fetching classes:', err)
    }
  }

  const fetchSubjectsByCategoryAndSubCategory = async (categoryId, subCategoryId) => {
    if (!categoryId || !subCategoryId) {
      setSubjects([])
      return
    }

    try {
      console.log('🔍 Fetching subjects for category and subcategory...')
      const res = await fetch(`${API_BASE_URL}/subjects/by-category-sub/${categoryId}/${subCategoryId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (res.ok) {
        const data = await res.json()
        console.log('✅ Subjects loaded:', data.length)
        console.log('📦 Subjects data:', data)
        setSubjects(data)
      } else {
        console.error('❌ Failed to fetch subjects:', res.status)
        setSubjects([])
      }
    } catch (error) {
      console.error('❌ Error fetching subjects:', error)
      setSubjects([])
    }
  }

  const fetchSubCategories = async (categoryId) => {
    if (!categoryId) {
      setSubCategories([])
      return
    }

    try {
      console.log('🔍 Fetching subcategories for category:', categoryId)
      const res = await fetch(`${API_BASE_URL}/sub-categories/by-category/${categoryId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      console.log('📊 SubCategories response status:', res.status)

      if (res.ok) {
        const data = await res.json()
        console.log('✅ SubCategories loaded:', data.length)
        console.log('📦 SubCategories data:', data)
        setSubCategories(data)
      } else {
        console.error('❌ Failed to fetch subcategories:', res.status)
        setSubCategories([])
      }
    } catch (err) {
      console.error('❌ Error fetching subcategories:', err)
      setSubCategories([])
    }
  }

  // Alias for consistency with category onChange handler
  const fetchSubCategoriesByCategory = fetchSubCategories

  const fetchAllSubCategories = async () => {
    try {
      // Fetch subcategories for all categories
      const allSubs = []
      for (const cat of categories) {
        const res = await fetch(`${API_BASE_URL}/subcategories/by-category/${cat._id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        if (res.ok) {
          const data = await res.json()
          allSubs.push(...data)
        }
      }
      setSubCategories(allSubs)
    } catch (err) {
      console.error('Error fetching all subcategories:', err)
    }
  }

  // ============= CATEGORY CRUD =============
  const handleCreateCategory = async () => {
    if (!newItemName.trim()) {
      alert('Please enter category name')
      return
    }

    try {
      const res = await fetch(`${API_BASE_URL}/categories/create`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name: newItemName.trim() })
      })

      if (res.ok) {
        alert('Category created successfully!')
        setShowCategoryModal(false)
        setNewItemName('')
        fetchCategories()
      } else {
        const error = await res.json()
        alert(error.message || 'Failed to create category')
      }
    } catch (err) {
      alert('Error creating category: ' + err.message)
    }
  }

  const handleUpdateCategory = async () => {
    if (!newItemName.trim()) {
      alert('Please enter category name')
      return
    }

    try {
      const res = await fetch(`${API_BASE_URL}/categories/update/${editingItem._id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name: newItemName.trim() })
      })

      if (res.ok) {
        alert('Category updated successfully!')
        setShowCategoryModal(false)
        setEditingItem(null)
        setNewItemName('')
        fetchCategories()
      } else {
        const error = await res.json()
        alert(error.message || 'Failed to update category')
      }
    } catch (err) {
      alert('Error updating category: ' + err.message)
    }
  }

  const handleDeleteCategory = async (id) => {
    if (!confirm('Are you sure you want to delete this category?')) return

    try {
      const res = await fetch(`${API_BASE_URL}/categories/delete/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (res.ok) {
        alert('Category deleted successfully!')
        fetchCategories()
      } else {
        const error = await res.json()
        alert(error.message || 'Failed to delete category')
      }
    } catch (err) {
      alert('Error deleting category: ' + err.message)
    }
  }

  // ============= SUBJECT CRUD =============
  const handleCreateSubject = async () => {
    if (!newItemName.trim()) {
      alert('Please enter subject name')
      return
    }
    if (!selectedCategoryForSubject) {
      alert('Please select a category')
      return
    }

    try {
      const res = await fetch(`${API_BASE_URL}/subjects/create`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: newItemName.trim(),
          category: selectedCategoryForSubject
        })
      })

      if (res.ok) {
        alert('Subject created successfully!')
        setShowSubjectModal(false)
        setNewItemName('')
        setSelectedCategoryForSubject('')
        fetchSubjects()
      } else {
        const error = await res.json()
        alert(error.message || 'Failed to create subject')
      }
    } catch (err) {
      alert('Error creating subject: ' + err.message)
    }
  }

  const handleUpdateSubject = async () => {
    if (!newItemName.trim()) {
      alert('Please enter subject name')
      return
    }

    try {
      const res = await fetch(`${API_BASE_URL}/subjects/update/${editingItem._id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: newItemName.trim(),
          category: selectedCategoryForSubject
        })
      })

      if (res.ok) {
        alert('Subject updated successfully!')
        setShowSubjectModal(false)
        setEditingItem(null)
        setNewItemName('')
        setSelectedCategoryForSubject('')
        fetchSubjects()
      } else {
        const error = await res.json()
        alert(error.message || 'Failed to update subject')
      }
    } catch (err) {
      alert('Error updating subject: ' + err.message)
    }
  }

  const handleDeleteSubject = async (id) => {
    if (!confirm('Are you sure you want to delete this subject?')) return

    try {
      const res = await fetch(`${API_BASE_URL}/subjects/delete/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (res.ok) {
        alert('Subject deleted successfully!')
        fetchSubjects()
      } else {
        const error = await res.json()
        alert(error.message || 'Failed to delete subject')
      }
    } catch (err) {
      alert('Error deleting subject: ' + err.message)
    }
  }

  // ============= SUBCATEGORY CRUD =============
  const handleCreateSubCategory = async () => {
    if (!newItemName.trim()) {
      alert('Please enter subcategory name')
      return
    }
    if (!selectedCategoryForSubCategory) {
      alert('Please select a category')
      return
    }

    try {
      const res = await fetch(`${API_BASE_URL}/subcategories/create`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: newItemName.trim(),
          category: selectedCategoryForSubCategory
        })
      })

      if (res.ok) {
        alert('Subcategory created successfully!')
        setShowSubCategoryModal(false)
        setNewItemName('')
        setSelectedCategoryForSubCategory('')
        if (quizData.category) {
          fetchSubCategories(quizData.category)
        }
      } else {
        const error = await res.json()
        alert(error.message || 'Failed to create subcategory')
      }
    } catch (err) {
      alert('Error creating subcategory: ' + err.message)
    }
  }

  const handleUpdateSubCategory = async () => {
    if (!newItemName.trim()) {
      alert('Please enter subcategory name')
      return
    }

    try {
      const res = await fetch(`${API_BASE_URL}/subcategories/update/${editingItem._id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: newItemName.trim(),
          category: selectedCategoryForSubCategory || editingItem.category
        })
      })

      if (res.ok) {
        alert('Subcategory updated successfully!')
        setShowSubCategoryModal(false)
        setEditingItem(null)
        setNewItemName('')
        setSelectedCategoryForSubCategory('')
        fetchAllSubCategories()
      } else {
        const error = await res.json()
        alert(error.message || 'Failed to update subcategory')
      }
    } catch (err) {
      alert('Error updating subcategory: ' + err.message)
    }
  }

  const handleDeleteSubCategory = async (id) => {
    if (!confirm('Are you sure you want to delete this subcategory?')) return

    try {
      const res = await fetch(`${API_BASE_URL}/subcategories/delete/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (res.ok) {
        alert('Subcategory deleted successfully!')
        if (quizData.category) {
          fetchSubCategories(quizData.category)
        }
      } else {
        const error = await res.json()
        alert(error.message || 'Failed to delete subcategory')
      }
    } catch (err) {
      alert('Error deleting subcategory: ' + err.message)
    }
  }

  const addQuestion = () => {
    const newQuestion = {
      id: Date.now(),
      questionText: '',
      type: 'mcq',
      options: [
        { text: '' },
        { text: '' },
        { text: '' },
        { text: '' }
      ],
      correctAnswer: '',
      marks: 1,
    }
    setQuestions([...questions, newQuestion])
  }

  const removeQuestion = (id) => {
    if (questions.length > 1) {
      setQuestions(questions.filter(q => q.id !== id))
    }
  }

  const updateQuestion = (id, field, value) => {
    setQuestions(questions.map(q =>
      q.id === id ? { ...q, [field]: value } : q
    ))
  }

  const updateOption = (questionId, optionIndex, value) => {
    setQuestions(questions.map(q =>
      q.id === questionId
        ? {
          ...q,
          options: q.options.map((opt, idx) =>
            idx === optionIndex ? { text: value } : opt
          )
        }
        : q
    ))
  }

  // Create Exam (Step 1)
  const createExam = async () => {
    try {
      // Debug token - MUST SEE THIS
      if (!token) {
        alert('❌ No token found! Please login again.')
        navigate('/login')
        return
      }

      let userRoleFromToken = null
      try {
        const tokenParts = token.split('.')
        const payload = JSON.parse(atob(tokenParts[1]))
        userRoleFromToken = payload.role
        console.log('🔑 Token:', token.substring(0, 50) + '...')
        console.log('👤 Token payload:', payload)
        console.log('🎭 User role:', payload.role)

        // Alert for debugging
        if (!['admin', 'teacher', 'super_admin'].includes(payload.role)) {
          alert(`⚠️ Access Denied!\n\nYour role: ${payload.role}\nRequired: admin or teacher\n\nPlease login with teacher/admin account to create exams.`)
          return
        }
      } catch (e) {
        console.error('❌ Failed to decode token:', e)
        alert('Invalid token! Please login again.')
        navigate('/login')
        return
      }

      console.log('Creating exam with data:', {
        title: quizData.title,
        category: quizData.category,
        subCategory: quizData.subCategory,
        subject: quizData.subject,
        duration: quizData.duration,
        fee: quizData.fee,
        negativeMarking: quizData.negativeMarking,
        maxAttempts: quizData.maxAttempts,
        totalMarks: quizData.totalMarks,
        levelsEnabled: quizData.levelsEnabled,
        totalLevels: quizData.totalLevels
      })

      const res = await fetch(`${API_BASE_URL}/exams/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: quizData.title,
          category: quizData.category,
          subject: quizData.subject,
          subCategory: quizData.subCategory,
          duration: parseInt(quizData.duration) || 0,
          fee: parseFloat(quizData.fee) || 0,
          negativeMarking: parseFloat(quizData.negativeMarking) || 0,
          maxAttempts: parseInt(quizData.maxAttempts) || 1,
          totalMarks: parseInt(quizData.totalMarks) || 0,
          isMock: quizData.isMock,
          freeAttempts: parseInt(quizData.freeAttempts) || 0,
          attemptFee: parseFloat(quizData.attemptFee) || 0,
          startTime: quizData.startTime,
          endTime: quizData.endTime,
          instructions: quizData.instructions || undefined,
          levelsEnabled: quizData.levelsEnabled,
          totalLevels: quizData.levelsEnabled ? parseInt(quizData.totalLevels) || 1 : undefined,
          // New eligibility fields
          minAge: quizData.minAge ? parseInt(quizData.minAge) : undefined,
          maxAge: quizData.maxAge ? parseInt(quizData.maxAge) : undefined,
          allowedClasses: quizData.allowedClasses.length > 0 ? quizData.allowedClasses : undefined,
          batches: quizData.batches.length > 0 ? quizData.batches : undefined,
          level: quizData.level || undefined,
          isCommonExam: quizData.isCommonExam,
          // Proctoring fields
          cameraRequired: quizData.cameraRequired,
          microphoneRequired: quizData.microphoneRequired
        })
      })

      if (!res.ok) {
        const error = await res.json()
        console.error('Exam creation failed:', error)
        throw new Error(error.message || 'Failed to create exam')
      }

      const exam = await res.json()
      console.log('Exam created successfully:', exam)
      return exam._id
    } catch (err) {
      console.error('Error in createExam:', err)
      throw err
    }
  }

  // Create Questions (Step 2)
  const createQuestions = async (examId) => {
    const questionIds = []

    for (const q of questions) {
      try {
        console.log('Creating question:', {
          questionText: q.questionText,
          type: q.type,
          options: q.options,
          correctAnswer: q.correctAnswer,
        })

        const res = await fetch(`${API_BASE_URL}/questions/create`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            questionText: q.questionText,
            type: q.type,
            options: q.options,
            correctAnswer: q.correctAnswer,
            category: quizData.category,
            subject: quizData.subject,
            marks: q.marks,
          })
        })

        if (res.ok) {
          const question = await res.json()
          console.log('Question created:', question._id)
          questionIds.push(question._id)
        } else {
          const error = await res.json()
          console.error('Question creation failed:', error)
        }
      } catch (err) {
        console.error('Failed to create question:', err)
      }
    }

    console.log('Total questions created:', questionIds.length)
    return questionIds
  }

  // Assign Questions to Exam (Step 3)
  const assignQuestions = async (examId, questionIds) => {
    try {
      console.log('Assigning questions to exam:', examId, questionIds)

      const res = await fetch(`${API_BASE_URL}/exams/assign-questions/${examId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ questions: questionIds })
      })

      if (!res.ok) {
        const error = await res.json()
        console.error('Failed to assign questions:', error)
        throw new Error(error.message || 'Failed to assign questions')
      }

      const result = await res.json()
      console.log('Questions assigned successfully:', result)
    } catch (err) {
      console.error('Error in assignQuestions:', err)
      throw err
    }
  }

  // Schedule Exam (Optional)
  const scheduleExam = async (examId) => {
    if (!quizData.startTime) return

    try {
      console.log('Scheduling exam:', examId, 'at', quizData.startTime)

      const res = await fetch(`${API_BASE_URL}/exams/schedule/${examId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ startTime: quizData.startTime })
      })

      if (res.ok) {
        console.log('Exam scheduled successfully')
      } else {
        const error = await res.json()
        console.error('Scheduling failed:', error)
      }
    } catch (err) {
      console.error('Failed to schedule exam:', err)
    }
  }

  // Save as Draft
  const handleSaveDraft = async () => {
    if (!quizData.title || !quizData.category) {
      alert('Please fill in at least Title and Category')
      return
    }

    if (!token) {
      alert('Please login first')
      navigate('/login')
      return
    }

    setSubmitting(true)

    try {
      console.log('Starting save as draft process...')

      const examId = await createExam()
      console.log('Exam created with ID:', examId)

      const questionIds = await createQuestions(examId)
      console.log('Questions created:', questionIds)

      if (questionIds.length > 0) {
        await assignQuestions(examId, questionIds)
      }

      if (quizData.startTime) {
        await scheduleExam(examId)
      }

      alert('✅ Quiz saved as draft successfully!')
      navigate('/my-quizzes')

    } catch (err) {
      console.error('Save draft error:', err)
      alert('Error: ' + err.message)
    } finally {
      setSubmitting(false)
    }
  }

  // Publish Quiz
  const handlePublish = async () => {
    // Validation
    if (!quizData.title || !quizData.category || !quizData.subCategory || !quizData.subject) {
      alert('Please fill in all required fields (Title, Category, SubCategory, Subject)')
      return
    }

    if (questions.some(q => !q.questionText || q.options.some(opt => !opt.text))) {
      alert('Please complete all questions and options')
      return
    }

    if (!token) {
      alert('Please login first')
      navigate('/login')
      return
    }

    setSubmitting(true)

    try {
      console.log('Starting publish process...')

      // Step 1: Create Exam
      const examId = await createExam()
      console.log('Step 1 complete - Exam ID:', examId)

      // Step 2: Create Questions
      const questionIds = await createQuestions(examId)
      console.log('Step 2 complete - Questions:', questionIds.length)

      // Step 3: Assign Questions
      if (questionIds.length > 0) {
        await assignQuestions(examId, questionIds)
        console.log('Step 3 complete - Questions assigned')
      }

      // Step 4: Schedule (if provided)
      if (quizData.startTime) {
        await scheduleExam(examId)
        console.log('Step 4 complete - Exam scheduled')
      }

      // Step 5: Publish
      console.log('Publishing exam...')
      const publishRes = await fetch(`${API_BASE_URL}/exams/publish/${examId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (!publishRes.ok) {
        const error = await publishRes.json()
        console.error('Publish failed:', error)
        throw new Error(error.message || 'Failed to publish exam')
      }

      console.log('Exam published successfully!')
      setCreatedExamId(examId)
      setShowSuccessModal(true)

    } catch (err) {
      console.error('Publish error:', err)
      alert('Error: ' + err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Role Debug Info */}
      {userRole && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 sm:p-4">
          <p className="text-xs sm:text-sm">
            <span className="font-semibold">Logged in as:</span>{' '}
            <span className="text-blue-700 uppercase">{userRole}</span>
            {!['admin', 'teacher', 'super_admin'].includes(userRole) && (
              <span className="ml-2 text-red-600 font-semibold block sm:inline mt-1 sm:mt-0">⚠️ This role cannot create exams!</span>
            )}
          </p>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Create Quiz</h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1">Design engaging quizzes for your students</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={handleSaveDraft}
            disabled={submitting}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 text-sm sm:text-base"
          >
            {submitting ? (
              <>
                <Loader className="w-4 h-4 animate-spin" />
                <span className="hidden sm:inline">Saving...</span>
                <span className="sm:hidden">Save</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span className="hidden sm:inline">Submit</span>
                <span className="sm:hidden">Save</span>
              </>
            )}
          </button>
        </div>
      </div>

      <form onSubmit={(e) => e.preventDefault()} className="space-y-6">
        {/* Basic Exam Details Section */}
        <div className="bg-white rounded-xl p-6 card-shadow border-2 border-blue-100">
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-blue-100">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center">
              <Edit className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Basic Exam Details</h2>
              <p className="text-sm text-gray-500">Enter the fundamental information about your exam</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Quiz Title - Full Width */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                📝 Quiz Title *
              </label>
              <input
                type="text"
                value={quizData.title}
                onChange={(e) => setQuizData({ ...quizData, title: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                placeholder="e.g., Mathematics Final Exam 2024"
                required
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                📚 Category *
              </label>
              <select
                value={quizData.category}
                onChange={(e) => {
                  const categoryId = e.target.value
                  setQuizData({ ...quizData, category: categoryId, subCategory: '', subject: '' })
                  setSubjects([])
                  if (categoryId) {
                    fetchSubCategoriesByCategory(categoryId)
                  } else {
                    setSubCategories([])
                  }
                }}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-white"
                required
              >
                <option value="">Select category</option>
                {categories.map(cat => (
                  <option key={cat._id} value={cat._id}>{cat.name}</option>
                ))}
              </select>
            </div>

            {/* SubCategory */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                📂 SubCategory *
                {!quizData.category && <span className="text-xs text-gray-500 font-normal">(Select category first)</span>}
              </label>
              <select
                value={quizData.subCategory}
                onChange={(e) => {
                  const subCategoryId = e.target.value
                  setQuizData({ ...quizData, subCategory: subCategoryId, subject: '' })
                  if (quizData.category && subCategoryId) {
                    fetchSubjectsByCategoryAndSubCategory(quizData.category, subCategoryId)
                  } else {
                    setSubjects([])
                  }
                }}
                className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all ${
                  !quizData.category ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'
                }`}
                required
                disabled={!quizData.category}
              >
                <option value="">
                  {!quizData.category
                    ? 'Select category first'
                    : subCategories.length === 0
                      ? 'No subcategories available'
                      : 'Select subcategory'}
                </option>
                {subCategories.map(subCat => (
                  <option key={subCat._id} value={subCat._id}>{subCat.name}</option>
                ))}
              </select>
              {quizData.category && subCategories.length > 0 && (
                <p className="text-xs text-green-600 mt-1">✓ {subCategories.length} subcategories available</p>
              )}
            </div>

            {/* Subject */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                📖 Subject *
                {(!quizData.category || !quizData.subCategory) && <span className="text-xs text-gray-500 font-normal">(Select category & subcategory first)</span>}
              </label>
              <select
                value={quizData.subject}
                onChange={(e) => setQuizData({ ...quizData, subject: e.target.value })}
                className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all ${
                  !quizData.category || !quizData.subCategory ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'
                }`}
                required
                disabled={!quizData.category || !quizData.subCategory}
              >
                <option value="">
                  {!quizData.category || !quizData.subCategory
                    ? 'Select category and subcategory first'
                    : subjects.length === 0
                      ? 'No subjects available'
                      : 'Select subject'}
                </option>
                {subjects.map(sub => (
                  <option key={sub._id} value={sub._id}>{sub.name}</option>
                ))}
              </select>
              {quizData.category && quizData.subCategory && subjects.length > 0 && (
                <p className="text-xs text-green-600 mt-1">✓ {subjects.length} subjects available</p>
              )}
            </div>

            {/* Duration */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                ⏱️ Duration (minutes) *
              </label>
              <input
                type="number"
                value={quizData.duration}
                onChange={(e) => setQuizData({ ...quizData, duration: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                min="5"
                max="300"
                placeholder="e.g., 60"
                required
              />
              <p className="text-xs text-gray-500 mt-1">Recommended: 30-120 minutes</p>
            </div>

            {/* Negative Marking */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                ➖ Negative Marking
              </label>
              <input
                type="number"
                value={quizData.negativeMarking}
                onChange={(e) => setQuizData({ ...quizData, negativeMarking: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                min="0"
                step="0.25"
                placeholder="e.g., 0.25"
              />
              <p className="text-xs text-gray-500 mt-1">Marks deducted for wrong answers (0 = no penalty)</p>
            </div>

            {/* Exam Instructions - Full Width */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                📋 Exam Instructions
              </label>
              <textarea
                value={quizData.instructions}
                onChange={(e) => setQuizData({ ...quizData, instructions: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-none"
                rows="5"
                placeholder="Enter exam instructions (optional - leave empty to use default instructions)"
              />
              <p className="text-xs text-gray-500 mt-1">
                💡 Optional - If left empty, default instructions will be used automatically
              </p>
            </div>
          </div>
        </div>

            {/* Payment Model Selection */}
            <div className="col-span-2 border-2 border-dashed border-gray-300 rounded-xl p-6 bg-gradient-to-br from-blue-50 to-purple-50">
              <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                💳 Payment Configuration
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                Choose one payment model for this exam:
              </p>

              {/* Option 1: One-time Fee */}
              {(!quizData.maxAttempts || quizData.maxAttempts === '0' || quizData.maxAttempts === '1') && 
               (!quizData.freeAttempts || quizData.freeAttempts === '0') && 
               (!quizData.attemptFee || quizData.attemptFee === '0') && (
                <div className="bg-white rounded-lg p-4 border-2 border-blue-300 shadow-sm">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center flex-shrink-0 font-bold">
                      1
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 mb-1">One-Time Exam Fee</h4>
                      <p className="text-xs text-gray-600 mb-3">
                        Student pays once to access the exam (regardless of attempts)
                      </p>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Exam Fee (₹)
                        </label>
                        <input
                          type="number"
                          value={quizData.fee}
                          onChange={(e) => setQuizData({ ...quizData, fee: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                          min="0"
                          placeholder="Enter one-time fee (e.g., 100)"
                        />
                        <p className="text-xs text-gray-500 mt-1">💡 Leave as 0 for free exam</p>
                      </div>
                    </div>
                  </div>
                  <div className="bg-blue-50 rounded p-2 text-xs text-blue-700">
                    <strong>Example:</strong> Fee = ₹100 → Student pays ₹100 once, can attempt as per max attempts setting
                  </div>
                </div>
              )}

              {/* Option 2: Per-Attempt Fee Model */}
              {(!quizData.fee || quizData.fee === '0') && (
                <div className="bg-white rounded-lg p-4 border-2 border-green-300 shadow-sm">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-8 h-8 bg-green-500 text-white rounded-full flex items-center justify-center flex-shrink-0 font-bold">
                      2
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 mb-1">Per-Attempt Payment Model</h4>
                      <p className="text-xs text-gray-600 mb-3">
                        Flexible pricing: offer free attempts, then charge per attempt
                      </p>
                      
                      <div className="space-y-3">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Maximum Attempts
                          </label>
                          <input
                            type="number"
                            value={quizData.maxAttempts}
                            onChange={(e) => setQuizData({ ...quizData, maxAttempts: e.target.value })}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                            min="1"
                            placeholder="Enter maximum attempts (999 for unlimited)"
                          />
                          <p className="text-xs text-gray-500 mt-1">Total attempts allowed (999 = unlimited)</p>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
                              🎁 Free Attempts
                            </label>
                            <input
                              type="number"
                              value={quizData.freeAttempts}
                              onChange={(e) => setQuizData({ ...quizData, freeAttempts: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                              min="0"
                              placeholder="e.g., 3"
                            />
                            <p className="text-xs text-gray-500 mt-1">Free attempts count</p>
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
                              💵 Attempt Fee (₹)
                            </label>
                            <input
                              type="number"
                              value={quizData.attemptFee}
                              onChange={(e) => setQuizData({ ...quizData, attemptFee: e.target.value })}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                              min="0"
                              placeholder="e.g., 50"
                            />
                            <p className="text-xs text-gray-500 mt-1">Fee per paid attempt</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="bg-green-50 rounded p-2 text-xs text-green-700 space-y-1">
                    <div><strong>Example 1:</strong> Free=3, Fee=₹50, Max=999 → First 3 free, then ₹50 per attempt</div>
                    <div><strong>Example 2:</strong> Free=0, Fee=₹100, Max=999 → All attempts cost ₹100 each</div>
                    <div><strong>Example 3:</strong> Free=5, Fee=₹0, Max=5 → 5 free attempts, no more allowed</div>
                  </div>
                </div>
              )}

              {/* Info message when switching */}
              {quizData.fee && quizData.fee !== '0' && (
                <div className="mt-3 bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-xs text-yellow-800">
                  ℹ️ <strong>One-time fee model active.</strong> To use per-attempt pricing, set fee to 0 first.
                </div>
              )}
              {(quizData.maxAttempts && quizData.maxAttempts !== '0' && quizData.maxAttempts !== '1') || 
               (quizData.freeAttempts && quizData.freeAttempts !== '0') || 
               (quizData.attemptFee && quizData.attemptFee !== '0') ? (
                <div className="mt-3 bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-xs text-yellow-800">
                  ℹ️ <strong>Per-attempt model active.</strong> To use one-time fee, clear all attempt fields first.
                </div>
              ) : null}
            </div>

            {/* Exam Configuration Section */}
            <div className="col-span-2 border-2 border-indigo-100 rounded-xl p-5 bg-gradient-to-br from-indigo-50 to-blue-50">
              <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
                ⚙️ Exam Configuration
              </h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    📊 Total Marks
                  </label>
                  <input
                    type="number"
                    value={quizData.totalMarks}
                    onChange={(e) => setQuizData({ ...quizData, totalMarks: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none bg-white"
                    min="0"
                    placeholder="e.g., 100"
                  />
                  <p className="text-xs text-gray-500 mt-1">Total marks for this exam</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    📅 Start Date & Time
                  </label>
                  <input
                    type="datetime-local"
                    value={quizData.startTime}
                    onChange={(e) => setQuizData({ ...quizData, startTime: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none bg-white"
                  />
                  <p className="text-xs text-gray-500 mt-1">When exam becomes available (optional)</p>
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    🏁 End Date & Time
                  </label>
                  <input
                    type="datetime-local"
                    value={quizData.endTime}
                    onChange={(e) => setQuizData({ ...quizData, endTime: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none bg-white"
                  />
                  <p className="text-xs text-gray-500 mt-1">When exam closes (optional)</p>
                </div>
              </div>
            </div>

          {/* Eligibility Section */}
          <div className="bg-white rounded-xl p-6 border-2 border-purple-100 shadow-sm">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-purple-100">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-500 rounded-lg flex items-center justify-center">
                <Users className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Eligibility & Visibility Settings
                </h3>
                <p className="text-sm text-gray-500">Control who can see and attempt this exam</p>
              </div>
            </div>
            {/* Common Exam Toggle - Prominent */}
            <div className="mb-6 p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border border-purple-200">
              <label className="flex items-start space-x-3 cursor-pointer group">
                <div className="flex items-center h-6">
                  <input
                    type="checkbox"
                    checked={quizData.isCommonExam}
                    onChange={(e) => {
                      const isChecked = e.target.checked
                      setQuizData({ 
                        ...quizData, 
                        isCommonExam: isChecked,
                        // Disable camera and mic when common exam is enabled
                        cameraRequired: isChecked ? false : quizData.cameraRequired,
                        microphoneRequired: isChecked ? false : quizData.microphoneRequired
                      })
                    }}
                    className="w-5 h-5 text-purple-600 border-gray-300 rounded focus:ring-purple-500 focus:ring-2"
                  />
                </div>
                <div className="flex-1">
                  <span className="text-sm font-semibold text-gray-900 group-hover:text-purple-600 transition-colors">
                    🌐 Common Exam (Visible to All Students)
                  </span>
                  <p className="text-xs text-gray-600 mt-1">
                    When enabled, this exam will be visible to all students regardless of age, class, batch, or level filters below
                  </p>
                </div>
              </label>
            </div>

            {/* Show filters only when Common Exam is NOT checked */}
            {!quizData.isCommonExam && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Age Range Section */}
                  <div className="md:col-span-2">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                        <span className="text-blue-600 text-sm font-bold">📅</span>
                      </div>
                      <h4 className="text-sm font-semibold text-gray-700">Age Range Filter</h4>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Minimum Age
                        </label>
                        <input
                          type="number"
                          value={quizData.minAge}
                          onChange={(e) => setQuizData({ ...quizData, minAge: e.target.value })}
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                          min="5"
                          max="100"
                          placeholder="e.g., 12"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Maximum Age
                        </label>
                        <input
                          type="number"
                          value={quizData.maxAge}
                          onChange={(e) => setQuizData({ ...quizData, maxAge: e.target.value })}
                          className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                          min="5"
                          max="100"
                          placeholder="e.g., 16"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Allowed Classes */}
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                        <span className="text-green-600 text-sm font-bold">📚</span>
                      </div>
                      <h4 className="text-sm font-semibold text-gray-700">Allowed Classes</h4>
                    </div>
                    <select
                      multiple
                      value={quizData.allowedClasses}
                      onChange={(e) => {
                        const selected = Array.from(e.target.selectedOptions, option => option.value)
                        setQuizData({ ...quizData, allowedClasses: selected })
                      }}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                      size="5"
                    >
                      {classes.length === 0 ? (
                        <option disabled>No classes available</option>
                      ) : (
                        classes.map(cls => (
                          <option key={cls._id} value={cls._id} className="py-2">
                            {cls.name}
                          </option>
                        ))
                      )}
                    </select>
                    <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                      <span className="font-medium">💡 Tip:</span> Hold Ctrl (Windows) or Cmd (Mac) to select multiple
                    </p>
                  </div>

                  {/* Batches */}
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                        <span className="text-orange-600 text-sm font-bold">📦</span>
                      </div>
                      <h4 className="text-sm font-semibold text-gray-700">Batches</h4>
                    </div>
                    <select
                      multiple
                      value={quizData.batches}
                      onChange={(e) => {
                        const selected = Array.from(e.target.selectedOptions, option => option.value)
                        setQuizData({ ...quizData, batches: selected })
                      }}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                      size="5"
                    >
                      {batches.length === 0 ? (
                        <option disabled>No batches available</option>
                      ) : (
                        batches.map(batch => (
                          <option key={batch._id} value={batch._id} className="py-2">
                            {batch.name}
                          </option>
                        ))
                      )}
                    </select>
                    <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                      <span className="font-medium">💡 Tip:</span> Hold Ctrl (Windows) or Cmd (Mac) to select multiple
                    </p>
                  </div>

                  {/* Level */}
                  <div className="md:col-span-2">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                        <span className="text-purple-600 text-sm font-bold">📊</span>
                      </div>
                      <h4 className="text-sm font-semibold text-gray-700">Difficulty Level</h4>
                    </div>
                    <select
                      value={quizData.level}
                      onChange={(e) => setQuizData({ ...quizData, level: e.target.value })}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
                    >
                      <option value="">Select Level (Optional)</option>
                      {levels.map(level => (
                        <option key={level._id} value={level._id}>
                          {level.name}
                        </option>
                      ))}
                    </select>
                    <p className="text-xs text-gray-500 mt-2">
                      Choose the difficulty level for this exam (Beginner, Intermediate, Advanced, etc.)
                    </p>
                  </div>
                </div>

                {/* Summary Info */}
                {(quizData.allowedClasses.length > 0 || quizData.batches.length > 0 || quizData.level || quizData.minAge || quizData.maxAge) && (
                  <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <p className="text-sm font-medium text-blue-900 mb-2">📋 Eligibility Summary:</p>
                    <ul className="text-xs text-blue-700 space-y-1">
                      {quizData.minAge && <li>✓ Minimum age: {quizData.minAge} years</li>}
                      {quizData.maxAge && <li>✓ Maximum age: {quizData.maxAge} years</li>}
                      {quizData.allowedClasses.length > 0 && <li>✓ {quizData.allowedClasses.length} class(es) selected</li>}
                      {quizData.batches.length > 0 && <li>✓ {quizData.batches.length} batch(es) selected</li>}
                      {quizData.level && <li>✓ Difficulty level set</li>}
                    </ul>
                  </div>
                )}
              </>
            )}

            {/* Show message when Common Exam is checked */}
            {quizData.isCommonExam && (
              <div className="p-6 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border-2 border-green-200 text-center">
                <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-3xl">✓</span>
                </div>
                <h4 className="text-lg font-semibold text-green-900 mb-2">
                  Common Exam Mode Enabled
                </h4>
                <p className="text-sm text-green-700">
                  This exam will be visible to all students. No additional filters are needed.
                </p>
              </div>
            )}
          </div>

          {/* Proctoring Settings - Only show when NOT Common Exam */}
          {!quizData.isCommonExam && (
            <div className="bg-gradient-to-r from-red-50 to-orange-50 rounded-xl p-6 border-2 border-red-200">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-red-500 rounded-lg flex items-center justify-center">
                  <span className="text-white text-xl">🎥</span>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Proctoring Settings</h3>
                  <p className="text-sm text-gray-600">Enable camera and microphone monitoring during exam</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white rounded-lg p-4 border border-red-200">
                  <label className="flex items-start cursor-pointer">
                    <input
                      type="checkbox"
                      checked={quizData.cameraRequired}
                      onChange={(e) => setQuizData({ ...quizData, cameraRequired: e.target.checked })}
                      className="w-5 h-5 text-red-600 border-gray-300 rounded focus:ring-2 focus:ring-red-500 mt-0.5"
                    />
                    <div className="ml-3">
                      <span className="text-sm font-semibold text-gray-900">Camera Required</span>
                      <p className="text-xs text-gray-600 mt-1">Students must enable camera during exam</p>
                    </div>
                  </label>
                </div>

                <div className="bg-white rounded-lg p-4 border border-red-200">
                  <label className="flex items-start cursor-pointer">
                    <input
                      type="checkbox"
                      checked={quizData.microphoneRequired}
                      onChange={(e) => setQuizData({ ...quizData, microphoneRequired: e.target.checked })}
                      className="w-5 h-5 text-red-600 border-gray-300 rounded focus:ring-2 focus:ring-red-500 mt-0.5"
                    />
                    <div className="ml-3">
                      <span className="text-sm font-semibold text-gray-900">Microphone Required</span>
                      <p className="text-xs text-gray-600 mt-1">Students must enable microphone during exam</p>
                    </div>
                  </label>
                </div>
              </div>

              {(quizData.cameraRequired || quizData.microphoneRequired) && (
                <div className="mt-4 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                  <p className="text-xs text-yellow-800 flex items-start gap-2">
                    <span className="text-base">⚠️</span>
                    <span>
                      <strong>Note:</strong> Proctoring will be enabled for this exam. Students will need to grant camera
                      {quizData.microphoneRequired && ' and microphone'} permissions to take this exam.
                    </span>
                  </p>
                </div>
              )}
            </div>
          )}

        {/* Summary */}
        {/* <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 sm:p-6 card-shadow border border-blue-100">
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4 flex items-center gap-2">
            <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
            Quiz Summary
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6">
            <div className="text-center bg-white rounded-lg p-3 sm:p-4 shadow-sm">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                <Clock className="w-5 h-5 sm:w-6 sm:h-6 text-green-600" />
              </div>
              <p className="text-xl sm:text-2xl font-bold text-gray-900">{quizData.duration}</p>
              <p className="text-xs sm:text-sm text-gray-600">Minutes</p>
            </div>
            <div className="text-center bg-white rounded-lg p-3 sm:p-4 shadow-sm">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                <Upload className="w-5 h-5 sm:w-6 sm:h-6 text-purple-600" />
              </div>
              <p className="text-xl sm:text-2xl font-bold text-gray-900">{quizData.negativeMarking}</p>
              <p className="text-xs sm:text-sm text-gray-600">Negative Marking</p>
            </div>
            <div className="text-center bg-white rounded-lg p-3 sm:p-4 shadow-sm">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-yellow-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                <Users className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-600" />
              </div>
              <p className="text-xl sm:text-2xl font-bold text-gray-900">₹{quizData.fee}</p>
              <p className="text-xs sm:text-sm text-gray-600">Entry Fee</p>
            </div>
          </div>
        </div> */}
      </form>

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 transform animate-scale-in">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Quiz Published!</h3>
              <p className="text-gray-600">
                Your quiz has been successfully created and published.
              </p>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => navigate(`/exam-details/${createdExamId}`)}
                className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                View Quiz Details
              </button>
              <button
                onClick={() => {
                  setShowSuccessModal(false)
                  navigate('/my-quizzes')
                }}
                className="w-full px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
              >
                Back to My Quizzes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Category Management Modal */}
      {showCategoryModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-800">Manage Categories</h3>
              <button
                onClick={() => {
                  setShowCategoryModal(false)
                  setModalMode('create')
                  setEditingItem(null)
                  setNewItemName('')
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Create/Edit Form */}
              <div className="bg-blue-50 rounded-lg p-4">
                <h4 className="font-semibold text-gray-800 mb-3">
                  {editingItem ? 'Edit Category' : 'Create New Category'}
                </h4>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newItemName}
                    onChange={(e) => setNewItemName(e.target.value)}
                    placeholder="Enter category name"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                  <button
                    onClick={editingItem ? handleUpdateCategory : handleCreateCategory}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    {editingItem ? 'Update' : 'Create'}
                  </button>
                  {editingItem && (
                    <button
                      onClick={() => {
                        setEditingItem(null)
                        setNewItemName('')
                      }}
                      className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>

              {/* Categories List */}
              <div>
                <h4 className="font-semibold text-gray-800 mb-3">Existing Categories</h4>
                <div className="space-y-2">
                  {categories.map(cat => (
                    <div key={cat._id} className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
                      <span className="text-gray-800">{cat.name}</span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setEditingItem(cat)
                            setNewItemName(cat.name)
                          }}
                          className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteCategory(cat._id)}
                          className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {categories.length === 0 && (
                    <p className="text-gray-500 text-center py-4">No categories yet</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Subject Management Modal */}
      {showSubjectModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-800">Manage Subjects</h3>
              <button
                onClick={() => {
                  setShowSubjectModal(false)
                  setModalMode('create')
                  setEditingItem(null)
                  setNewItemName('')
                  setSelectedCategoryForSubject('')
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Create/Edit Form */}
              <div className="bg-green-50 rounded-lg p-4">
                <h4 className="font-semibold text-gray-800 mb-3">
                  {editingItem ? 'Edit Subject' : 'Create New Subject'}
                </h4>
                <div className="space-y-3">
                  <select
                    value={selectedCategoryForSubject}
                    onChange={(e) => setSelectedCategoryForSubject(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                  >
                    <option value="">Select Category</option>
                    {categories.map(cat => (
                      <option key={cat._id} value={cat._id}>{cat.name}</option>
                    ))}
                  </select>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newItemName}
                      onChange={(e) => setNewItemName(e.target.value)}
                      placeholder="Enter subject name"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                    />
                    <button
                      onClick={editingItem ? handleUpdateSubject : handleCreateSubject}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    >
                      {editingItem ? 'Update' : 'Create'}
                    </button>
                    {editingItem && (
                      <button
                        onClick={() => {
                          setEditingItem(null)
                          setNewItemName('')
                          setSelectedCategoryForSubject('')
                        }}
                        className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Subjects List */}
              <div>
                <h4 className="font-semibold text-gray-800 mb-3">Existing Subjects</h4>
                <div className="space-y-2">
                  {allSubjects.map(sub => (
                    <div key={sub._id} className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
                      <div>
                        <span className="text-gray-800 font-medium">{sub.name}</span>
                        <span className="text-xs text-gray-500 ml-2">
                          ({categories.find(c => c._id === sub.category)?.name || 'Unknown Category'})
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setEditingItem(sub)
                            setNewItemName(sub.name)
                            setSelectedCategoryForSubject(sub.category)
                          }}
                          className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteSubject(sub._id)}
                          className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {allSubjects.length === 0 && (
                    <p className="text-gray-500 text-center py-4">No subjects yet</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SubCategory Management Modal */}
      {showSubCategoryModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-800">Manage SubCategories</h3>
              <button
                onClick={() => {
                  setShowSubCategoryModal(false)
                  setModalMode('create')
                  setNewItemName('')
                  setSelectedCategoryForSubCategory('')
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Create/Edit Form */}
              <div className="bg-purple-50 rounded-lg p-4">
                <h4 className="font-semibold text-gray-800 mb-3">
                  {editingItem ? 'Edit SubCategory' : 'Create New SubCategory'}
                </h4>
                <div className="space-y-3">
                  <select
                    value={selectedCategoryForSubCategory}
                    onChange={(e) => setSelectedCategoryForSubCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                  >
                    <option value="">Select Category</option>
                    {categories.map(cat => (
                      <option key={cat._id} value={cat._id}>{cat.name}</option>
                    ))}
                  </select>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newItemName}
                      onChange={(e) => setNewItemName(e.target.value)}
                      placeholder="Enter subcategory name"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                    />
                    <button
                      onClick={editingItem ? handleUpdateSubCategory : handleCreateSubCategory}
                      className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                    >
                      {editingItem ? 'Update' : 'Create'}
                    </button>
                    {editingItem && (
                      <button
                        onClick={() => {
                          setEditingItem(null)
                          setNewItemName('')
                          setSelectedCategoryForSubCategory('')
                        }}
                        className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* SubCategories List */}
              <div>
                <h4 className="font-semibold text-gray-800 mb-3">Existing SubCategories</h4>
                <div className="space-y-2">
                  {subCategories.map(sub => (
                    <div key={sub._id} className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
                      <div>
                        <span className="text-gray-800 font-medium">{sub.name}</span>
                        <span className="text-xs text-gray-500 ml-2">
                          ({categories.find(c => c._id === sub.category)?.name || 'Unknown Category'})
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setEditingItem(sub)
                            setNewItemName(sub.name)
                            setSelectedCategoryForSubCategory(sub.category)
                          }}
                          className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteSubCategory(sub._id)}
                          className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {subCategories.length === 0 && (
                    <p className="text-gray-500 text-center py-4">No subcategories yet. Select a category to view its subcategories.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CreateQuiz