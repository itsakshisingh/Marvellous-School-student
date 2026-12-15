import {
  BookOpen,
  CheckCircle,
  Download,
  Edit,
  Eye,
  FileText,
  Filter,
  Loader,
  Plus,
  RefreshCw,
  Search,
  Target,
  Trash2,
  Upload,
  XCircle
} from 'lucide-react'
import { useEffect, useState } from 'react'
import RichTextEditor from '../components/RichTextEditor'
import { API_BASE_URL, BASE_URL } from '../config/api';


// Helper function to construct image URL
const getImageUrl = (imagePath) => {
  if (!imagePath) return null
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://') || imagePath.startsWith('data:')) {
    return imagePath
  }
  let cleanPath = String(imagePath).replace(/\\/g, '/').replace(/^\/+/, '')
  if (cleanPath.startsWith('src/uploads/')) {
    cleanPath = cleanPath.replace(/^src\/uploads\//, 'uploads/')
  } else if (cleanPath.startsWith('src/')) {
    cleanPath = cleanPath.replace(/^src\//, '')
  }
  if (!cleanPath.startsWith('uploads/')) {
    cleanPath = `uploads/${cleanPath}`
  }
  return `${BASE_URL}/${cleanPath}`
}

const Questions = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [difficultyFilter, setDifficultyFilter] = useState('all')
  const [selectedQuestion, setSelectedQuestion] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showBulkModal, setShowBulkModal] = useState(false)
  const [bulkFile, setBulkFile] = useState(null)
  const [bulkLoading, setBulkLoading] = useState(false)
  const [bulkResult, setBulkResult] = useState(null)
  const [bulkCategory, setBulkCategory] = useState('')
  const [bulkSubCategory, setBulkSubCategory] = useState('')
  const [bulkSubcategories, setBulkSubcategories] = useState([])
  const [showEditModal, setShowEditModal] = useState(false)
  const [loading, setLoading] = useState(false)
  const [questions, setQuestions] = useState([])
  const [categories, setCategories] = useState([])
  const [subcategories, setSubcategories] = useState([])
  const [allSubcategories, setAllSubcategories] = useState([])
  const [editSubcategories, setEditSubcategories] = useState([])
  const [subjects, setSubjects] = useState([])
  const [editSubjects, setEditSubjects] = useState([])

  // Form state for adding question
  const [formData, setFormData] = useState({
    questionText: '',
    type: 'mcq_single',
    category: '',
    subCategory: '',
    subject: '',
    options: [
      { text: '' },
      { text: '' },
      { text: '' },
      { text: '' }
    ],
    correctAnswer: '',
    correctAnswers: [], // For mcq_multi type
    marks: 1,
    difficulty: 'easy',
    negativeMarks: 0,
    timeLimit: 60,
    image: null // Added for image upload
  })
  const [imagePreview, setImagePreview] = useState(null)

  // Form state for editing question
  const [editFormData, setEditFormData] = useState({
    questionText: '',
    type: 'mcq_single',
    category: '',
    subCategory: '',
    subject: '',
    options: [
      { text: '' },
      { text: '' },
      { text: '' },
      { text: '' }
    ],
    correctAnswer: '',
    correctAnswers: [], // For mcq_multi type
    marks: 1,
    difficulty: 'easy',
    negativeMarks: 0,
    timeLimit: 60,
    image: null // Added for image upload
  })
  const [editImagePreview, setEditImagePreview] = useState(null)

  // Fetch questions on component mount
  useEffect(() => {
    fetchQuestions()
    fetchCategories()
    fetchAllSubcategories()
  }, [])

  const fetchSubjectsByCategorySub = async (categoryId, subCategoryId, setter) => {
    if (!categoryId || !subCategoryId) {
      setter([])
      return
    }
    try {
      const token = localStorage.getItem('accessToken')
      const response = await fetch(`${API_BASE_URL}/subjects/by-category-sub/${categoryId}/${subCategoryId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (!response.ok) {
        setter([])
        return
      }
      const data = await response.json()
      setter(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Error fetching subjects:', error)
      setter([])
    }
  }

  // Filter subcategories when category changes
  useEffect(() => {
    if (formData.category) {
      fetchSubcategoriesByCategory(formData.category)
    } else {
      setSubcategories([])
    }
  }, [formData.category])

  // Filter subjects when category or subcategory changes in add form
  useEffect(() => {
    fetchSubjectsByCategorySub(formData.category, formData.subCategory, setSubjects)
  }, [formData.category, formData.subCategory])

  // Filter subcategories and subjects for edit form when category or subcategory changes
  useEffect(() => {
    if (editFormData.category) {
      fetchSubcategoriesForEdit(editFormData.category)
    } else {
      setEditSubcategories([])
    }
    fetchSubjectsByCategorySub(editFormData.category, editFormData.subCategory, setEditSubjects)
  }, [editFormData.category, editFormData.subCategory])

  useEffect(() => {
    if (bulkCategory) {
      const token = localStorage.getItem('accessToken')
      fetch(`${API_BASE_URL}/sub-categories/by-category/${bulkCategory}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      }).then(r => r.json()).then(d => setBulkSubcategories(Array.isArray(d) ? d : [])).catch(() => setBulkSubcategories([]))
      setBulkSubCategory('')
    } else {
      setBulkSubcategories([])
    }
  }, [bulkCategory])

  const fetchSubcategoriesForEdit = async (categoryId) => {
    try {
      const token = localStorage.getItem('accessToken')
      const response = await fetch(`${API_BASE_URL}/sub-categories/by-category/${categoryId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) throw new Error('Failed to fetch subcategories')

      const data = await response.json()
      setEditSubcategories(data)
    } catch (error) {
      console.error('Error fetching subcategories for edit:', error)
      setEditSubcategories([])
    }
  }

  const fetchQuestions = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('accessToken')
      // Use teacher-specific endpoint to avoid client-side token parsing and filtering
      const response = await fetch(`${API_BASE_URL}/questions/by-teacher`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) throw new Error('Failed to fetch questions')

      const data = await response.json()
      setQuestions(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Error fetching questions:', error)
      alert('Failed to load questions')
    } finally {
      setLoading(false)
    }
  }

  // Get current user ID from JWT token
  const getCurrentUserId = () => {
    try {
      const token = localStorage.getItem('accessToken')
      if (!token) return null

      const payload = JSON.parse(atob(token.split('.')[1]))
      console.log('Token payload:', payload)
      return payload.userId || payload.id
    } catch (error) {
      console.error('Error decoding token:', error)
      return null
    }
  }

  const fetchCategories = async () => {
    try {
      const token = localStorage.getItem('accessToken')
      const response = await fetch(`${API_BASE_URL}/categories/list`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) throw new Error('Failed to fetch categories')

      const data = await response.json()
      setCategories(data)
    } catch (error) {
      console.error('Error fetching categories:', error)
    }
  }

  const fetchAllSubcategories = async () => {
    try {
      const token = localStorage.getItem('accessToken')
      const response = await fetch(`${API_BASE_URL}/sub-categories/list`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) throw new Error('Failed to fetch subcategories')

      const data = await response.json()
      setAllSubcategories(data)
    } catch (error) {
      console.error('Error fetching subcategories:', error)
    }
  }

  const fetchSubcategoriesByCategory = async (categoryId) => {
    try {
      const token = localStorage.getItem('accessToken')
      const response = await fetch(`${API_BASE_URL}/sub-categories/by-category/${categoryId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) throw new Error('Failed to fetch subcategories')

      const data = await response.json()
      setSubcategories(data)
    } catch (error) {
      console.error('Error fetching subcategories by category:', error)
      setSubcategories([])
    }
  }

  const handleAddQuestion = async () => {
    try {
      if (!formData.questionText || !formData.category || !formData.subCategory) {
        alert('Please fill all required fields')
        return
      }

      // Validation based on question type
      if (formData.type === 'mcq_single' && (!formData.correctAnswer || formData.options.some(opt => !opt.text))) {
        alert('Please fill all options and select correct answer')
        return
      }

      if (formData.type === 'mcq_multi' && (!formData.correctAnswers || formData.correctAnswers.length === 0 || formData.options.some(opt => !opt.text))) {
        alert('Please fill all options and select at least one correct answer')
        return
      }

      if (formData.type === 'fill_blank' && (!formData.correctAnswer || formData.options.some(opt => !opt.text))) {
        alert('Please fill all options and select correct answer')
        return
      }

      if (formData.type === 'numerical' && !formData.correctAnswer) {
        alert('Please provide the correct answer')
        return
      }

      setLoading(true)
      const token = localStorage.getItem('accessToken')

      // Use FormData for file upload
      const formDataToSend = new FormData()
      formDataToSend.append('questionText', formData.questionText)
      formDataToSend.append('type', formData.type)
      formDataToSend.append('category', formData.category)
      formDataToSend.append('subCategory', formData.subCategory)
      formDataToSend.append('subject', formData.subject || formData.subCategory)
      formDataToSend.append('marks', parseInt(formData.marks) || 1)
      formDataToSend.append('difficulty', formData.difficulty)
      formDataToSend.append('negativeMarks', parseFloat(formData.negativeMarks) || 0)
      formDataToSend.append('timeLimit', parseInt(formData.timeLimit) || 60)

      // Add image if selected
      if (formData.image) {
        formDataToSend.append('file', formData.image)
      }

      // Set options and correctAnswer based on question type
      if (formData.type === 'mcq_single') {
        const validOptions = formData.options.filter(opt => opt.text)
        validOptions.forEach((opt, index) => {
          formDataToSend.append(`options[${index}][text]`, opt.text)
        })
        formDataToSend.append('correctAnswer', formData.correctAnswer)
      } else if (formData.type === 'mcq_multi') {
        const validOptions = formData.options.filter(opt => opt.text)
        validOptions.forEach((opt, index) => {
          formDataToSend.append(`options[${index}][text]`, opt.text)
        })
        formData.correctAnswers.forEach(ans => {
          formDataToSend.append('correctAnswer[]', ans)
        })
      } else if (formData.type === 'true_false') {
        formDataToSend.append('correctAnswer', formData.correctAnswer === 'True' ? 'true' : 'false')
      } else if (formData.type === 'numerical') {
        formDataToSend.append('correctAnswer', parseFloat(formData.correctAnswer))
      } else if (formData.type === 'fill_blank') {
        const validOptions = formData.options.filter(opt => opt.text)
        validOptions.forEach((opt, index) => {
          formDataToSend.append(`options[${index}][text]`, opt.text)
        })
        formDataToSend.append('correctAnswer', formData.correctAnswer)
      } else if (formData.type === 'descriptive') {
        formDataToSend.append('correctAnswer', formData.correctAnswer)
      } else {
        formDataToSend.append('correctAnswer', formData.correctAnswer)
      }

      const response = await fetch(`${API_BASE_URL}/questions/create`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
          // Don't set Content-Type, browser will set it with boundary for FormData
        },
        body: formDataToSend
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Failed to create question')
      }

      const newQuestion = await response.json()
      alert('Question created successfully!')
      setShowAddModal(false)
      resetForm()
      fetchQuestions() // Refresh list
    } catch (error) {
      console.error('Error creating question:', error)
      alert(error.message || 'Failed to create question')
    } finally {
      setLoading(false)
    }
  }

  const handleEditQuestion = async () => {
    try {
      if (!editFormData.questionText || !editFormData.category || !editFormData.subCategory) {
        alert('Please fill all required fields')
        return
      }

      // Validation based on question type
      if (editFormData.type === 'mcq_single' && (!editFormData.correctAnswer || editFormData.options.some(opt => !opt.text))) {
        alert('Please fill all options and select correct answer')
        return
      }

      if (editFormData.type === 'mcq_multi' && (!editFormData.correctAnswers || editFormData.correctAnswers.length === 0 || editFormData.options.some(opt => !opt.text))) {
        alert('Please fill all options and select at least one correct answer')
        return
      }

      if (editFormData.type === 'fill_blank' && (!editFormData.correctAnswer || editFormData.options.some(opt => !opt.text))) {
        alert('Please fill all options and select correct answer')
        return
      }

      if (editFormData.type === 'numerical' && !editFormData.correctAnswer) {
        alert('Please provide the correct answer')
        return
      }

      setLoading(true)
      const token = localStorage.getItem('accessToken')

      // Use FormData for file upload
      const formDataToSend = new FormData()
      formDataToSend.append('questionText', editFormData.questionText)
      formDataToSend.append('type', editFormData.type)
      formDataToSend.append('category', editFormData.category)
      formDataToSend.append('subCategory', editFormData.subCategory)
      formDataToSend.append('subject', editFormData.subject || editFormData.subCategory)
      formDataToSend.append('marks', parseInt(editFormData.marks) || 1)
      formDataToSend.append('difficulty', editFormData.difficulty)
      formDataToSend.append('negativeMarks', parseFloat(editFormData.negativeMarks) || 0)
      formDataToSend.append('timeLimit', parseInt(editFormData.timeLimit) || 60)

      // Add image if selected
      if (editFormData.image) {
        formDataToSend.append('file', editFormData.image)
      }

      // Set options and correctAnswer based on question type
      if (editFormData.type === 'mcq_single') {
        const validOptions = editFormData.options.map(opt => {
          const textValue = typeof opt.text === 'string' ? opt.text : opt.text?.text || opt.text || ''
          return { text: textValue }
        }).filter(opt => opt.text)
        validOptions.forEach((opt, index) => {
          formDataToSend.append(`options[${index}][text]`, opt.text)
        })
        formDataToSend.append('correctAnswer', editFormData.correctAnswer)
      } else if (editFormData.type === 'mcq_multi') {
        const validOptions = editFormData.options.map(opt => {
          const textValue = typeof opt.text === 'string' ? opt.text : opt.text?.text || opt.text || ''
          return { text: textValue }
        }).filter(opt => opt.text)
        validOptions.forEach((opt, index) => {
          formDataToSend.append(`options[${index}][text]`, opt.text)
        })
        editFormData.correctAnswers.forEach(ans => {
          formDataToSend.append('correctAnswer[]', ans)
        })
      } else if (editFormData.type === 'true_false') {
        formDataToSend.append('correctAnswer', editFormData.correctAnswer === 'True' ? 'true' : 'false')
      } else if (editFormData.type === 'numerical') {
        formDataToSend.append('correctAnswer', parseFloat(editFormData.correctAnswer))
      } else if (editFormData.type === 'fill_blank') {
        const validOptions = editFormData.options.map(opt => {
          const textValue = typeof opt.text === 'string' ? opt.text : opt.text?.text || opt.text || ''
          return { text: textValue }
        }).filter(opt => opt.text)
        validOptions.forEach((opt, index) => {
          formDataToSend.append(`options[${index}][text]`, opt.text)
        })
        formDataToSend.append('correctAnswer', editFormData.correctAnswer)
      } else if (editFormData.type === 'descriptive') {
        formDataToSend.append('correctAnswer', editFormData.correctAnswer)
      } else {
        formDataToSend.append('correctAnswer', editFormData.correctAnswer)
      }

      const response = await fetch(`${API_BASE_URL}/questions/update/${selectedQuestion._id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
          // Don't set Content-Type, browser will set it with boundary for FormData
        },
        body: formDataToSend
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Failed to update question')
      }

      alert('Question updated successfully!')
      setShowEditModal(false)
      setSelectedQuestion(null)
      fetchQuestions() // Refresh list
    } catch (error) {
      console.error('Error updating question:', error)
      alert(error.message || 'Failed to update question')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteQuestion = async (id) => {
    if (!confirm('Are you sure you want to delete this question?')) return

    try {
      setLoading(true)
      const token = localStorage.getItem('accessToken')

      const response = await fetch(`${API_BASE_URL}/questions/delete/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) throw new Error('Failed to delete question')

      alert('Question deleted successfully!')
      setShowModal(false)
      setSelectedQuestion(null)
      fetchQuestions() // Refresh list
    } catch (error) {
      console.error('Error deleting question:', error)
      alert('Failed to delete question')
    } finally {
      setLoading(false)
    }
  }

  const openEditModal = (question) => {
    setSelectedQuestion(question)
    setEditFormData({
      questionText: question.questionText,
      type: question.type,
      category: question.category?._id || '',
      subCategory: question.subCategory?._id || '',
      subject: question.subject?._id || question.subject || '',
      options: question.options && question.options.length > 0
        ? question.options.map(opt => ({ text: typeof opt === 'string' ? opt : opt.text || opt }))
        : [{ text: '' }, { text: '' }, { text: '' }, { text: '' }],
      correctAnswer: Array.isArray(question.correctAnswer) ? '' : (question.correctAnswer || ''),
      correctAnswers: Array.isArray(question.correctAnswer) ? question.correctAnswer : [],
      marks: question.marks || 1,
      difficulty: question.difficulty || 'easy',
      negativeMarks: question.negativeMarks || 0,
      timeLimit: question.timeLimit || 60
    })
    setShowEditModal(true)
  }

  const resetForm = () => {
    setFormData({
      questionText: '',
      type: 'mcq_single',
      category: '',
      subCategory: '',
      subject: '',
      options: [
        { text: '' },
        { text: '' },
        { text: '' },
        { text: '' }
      ],
      correctAnswer: '',
      correctAnswers: [],
      marks: 1,
      difficulty: 'easy',
      negativeMarks: 0,
      timeLimit: 60,
      image: null
    })
    setImagePreview(null)
  }

  // Handle image upload for add form
  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setFormData(prev => ({ ...prev, image: file }))
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  // Handle image upload for edit form
  const handleEditImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setEditFormData(prev => ({ ...prev, image: file }))
      const reader = new FileReader()
      reader.onloadend = () => {
        setEditImagePreview(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleOptionChange = (index, value) => {
    const newOptions = [...formData.options]
    newOptions[index].text = value
    setFormData({ ...formData, options: newOptions })
  }

  const handleEditOptionChange = (index, value) => {
    const newOptions = [...editFormData.options]
    newOptions[index].text = value
    setEditFormData({ ...editFormData, options: newOptions })
  }

  const handleBulkUpload = async () => {
    if (!bulkFile) return
    if (!bulkCategory || !bulkSubCategory) {
      setBulkResult({ success: false, message: 'Please select category and subcategory' })
      return
    }
    setBulkLoading(true)
    setBulkResult(null)
    try {
      const token = localStorage.getItem('accessToken')
      const fd = new FormData()
      fd.append('file', bulkFile)
      fd.append('category', bulkCategory)
      fd.append('subCategory', bulkSubCategory)
      const response = await fetch(`${API_BASE_URL}/questions/bulk-upload`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: fd
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Bulk upload failed')
      setBulkResult({ success: true, count: data.count })
      fetchQuestions()
    } catch (err) {
      setBulkResult({ success: false, message: err.message })
    } finally {
      setBulkLoading(false)
    }
  }

  const mockQuestions = [
    {
      id: 1,
      question: 'What is the derivative of x² + 3x + 5?',
      type: 'mcq',
      category: 'Mathematics',
      difficulty: 'Medium',
      options: ['2x + 3', 'x² + 3', '2x + 5', 'x + 3'],
      correctAnswer: '2x + 3',
      explanation: 'The derivative of x² is 2x, derivative of 3x is 3, and derivative of constant 5 is 0.',
      points: 5,
      tags: ['calculus', 'derivatives'],
      createdDate: '2024-01-05',
      usedInQuizzes: 8,
      successRate: 73.2
    },
    {
      id: 2,
      question: 'Which of the following is Newton\'s second law of motion?',
      type: 'mcq',
      category: 'Physics',
      difficulty: 'Easy',
      options: ['F = ma', 'E = mc²', 'V = IR', 'P = mv'],
      correctAnswer: 'F = ma',
      explanation: 'Newton\'s second law states that Force equals mass times acceleration (F = ma).',
      points: 3,
      tags: ['mechanics', 'newton laws'],
      createdDate: '2024-01-04',
      usedInQuizzes: 12,
      successRate: 85.7
    },
    {
      id: 3,
      question: 'Explain the process of photosynthesis and its importance in the ecosystem.',
      type: 'essay',
      category: 'Biology',
      difficulty: 'Hard',
      options: [],
      correctAnswer: '',
      explanation: 'Expected answer should cover light and dark reactions, importance for oxygen production and food chain.',
      points: 10,
      tags: ['photosynthesis', 'ecosystem'],
      createdDate: '2024-01-03',
      usedInQuizzes: 5,
      successRate: 62.4
    },
    {
      id: 4,
      question: 'The chemical formula for water is H2O.',
      type: 'true_false',
      category: 'Chemistry',
      difficulty: 'Easy',
      options: ['True', 'False'],
      correctAnswer: 'True',
      explanation: 'Water is composed of two hydrogen atoms and one oxygen atom, hence H2O.',
      points: 2,
      tags: ['basic chemistry', 'molecular formula'],
      createdDate: '2024-01-02',
      usedInQuizzes: 15,
      successRate: 94.1
    },
    {
      id: 5,
      question: 'Complete the sentence: "The quick brown fox _____ over the lazy dog."',
      type: 'fill_blank',
      category: 'English',
      difficulty: 'Easy',
      options: [],
      correctAnswer: 'jumps',
      explanation: 'This is a common pangram used to test typing and contains all letters of the alphabet.',
      points: 3,
      tags: ['grammar', 'vocabulary'],
      createdDate: '2024-01-01',
      usedInQuizzes: 7,
      successRate: 78.9
    }
  ]

  const stats = [
    {
      title: 'Total Questions',
      value: questions.length.toString(),
      change: `${questions.length} questions`,
      color: 'bg-blue-500',
      icon: FileText
    },
    {
      title: 'MCQ Questions',
      value: questions.filter(q => q.type === 'mcq_single').length.toString(),
      change: `${questions.length > 0 ? Math.round((questions.filter(q => q.type === 'mcq_single').length / questions.length) * 100) : 0}% of total`,
      color: 'bg-green-500',
      icon: CheckCircle
    },
    {
      title: 'True/False',
      value: questions.filter(q => q.type === 'true_false').length.toString(),
      change: `${questions.length > 0 ? Math.round((questions.filter(q => q.type === 'true_false').length / questions.length) * 100) : 0}% of total`,
      color: 'bg-purple-500',
      icon: BookOpen
    },
    {
      title: 'Categories',
      value: categories.length.toString(),
      change: `${categories.length} categories`,
      color: 'bg-orange-500',
      icon: Target
    }
  ]

  const getTypeIcon = (type) => {
    switch (type) {
      case 'mcq':
      case 'mcq_single': return <CheckCircle className="w-4 h-4" />
      case 'mcq_multi': return <CheckCircle className="w-4 h-4" />
      case 'essay':
      case 'descriptive': return <FileText className="w-4 h-4" />
      case 'true_false': return <XCircle className="w-4 h-4" />
      case 'fill_blank': return <Edit className="w-4 h-4" />
      case 'numerical': return <Target className="w-4 h-4" />
      default: return <FileText className="w-4 h-4" />
    }
  }

  const getTypeColor = (type) => {
    switch (type) {
      case 'mcq':
      case 'mcq_single': return 'bg-blue-100 text-blue-800'
      case 'mcq_multi': return 'bg-indigo-100 text-indigo-800'
      case 'essay':
      case 'descriptive': return 'bg-purple-100 text-purple-800'
      case 'true_false': return 'bg-green-100 text-green-800'
      case 'short_answer': return 'bg-yellow-100 text-yellow-800'
      case 'fill_blank': return 'bg-orange-100 text-orange-800'
      case 'numerical': return 'bg-cyan-100 text-cyan-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Easy': return 'text-green-600 bg-green-50'
      case 'Medium': return 'text-yellow-600 bg-yellow-50'
      case 'Hard': return 'text-red-600 bg-red-50'
      default: return 'text-gray-600 bg-gray-50'
    }
  }

  const filteredQuestions = questions.filter(question => {
    const matchesSearch = question.questionText?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      question.category?.name?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = categoryFilter === 'all' || question.category?._id === categoryFilter
    const matchesType = typeFilter === 'all' || question.type === typeFilter
    return matchesSearch && matchesCategory && matchesType
  })

  const [qPage, setQPage] = useState(1)
  const qPerPage = 10
  const totalPages = Math.ceil(filteredQuestions.length / qPerPage)
  const paginatedQuestions = filteredQuestions.slice((qPage - 1) * qPerPage, qPage * qPerPage)

  const QuestionDetailsModal = ({ question, onClose }) => {
    if (!question) return null

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-gray-900">Question Details</h3>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                <XCircle className="w-6 h-6" />
              </button>
            </div>
          </div>

          <div className="p-6 space-y-6">
            <div>
              <label className="text-sm font-medium text-gray-600 mb-2 block">Question</label>
              <div className="p-4 bg-gray-50 rounded-lg space-y-3">
                <div className="text-gray-900 prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: question.questionText }} />
                {question.questionImage && (
                  <img
                    src={getImageUrl(question.questionImage)}
                    alt="Question"
                    className="max-h-64 rounded-lg border border-gray-200 object-contain"
                  />
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-600">Type</label>
                <div className="flex items-center space-x-2 mt-1">
                  {getTypeIcon(question.type)}
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(question.type)}`}>
                    {question.type.replace('_', ' ').toUpperCase()}
                  </span>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Category</label>
                <p className="text-gray-900 mt-1">{question.category?.name || 'N/A'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Created</label>
                <p className="text-gray-900 mt-1">{new Date(question.createdAt).toLocaleDateString()}</p>
              </div>
            </div>

            {question.options && question.options.length > 0 && (
              <div>
                <label className="text-sm font-medium text-gray-600 mb-2 block">Options</label>
                <div className="space-y-2">
                  {question.options.map((option, index) => {
                    const optText = typeof option === 'string' ? option : option.text
                    const isCorrect = Array.isArray(question.correctAnswer)
                      ? question.correctAnswer.includes(String.fromCharCode(65 + index)) || question.correctAnswer.includes(optText)
                      : optText === question.correctAnswer
                    return (
                      <div key={index} className={`p-3 rounded-lg border ${isCorrect ? 'border-green-300 bg-green-50' : 'border-gray-200 bg-white'}`}>
                        <div className="flex items-center justify-between">
                          <span>{String.fromCharCode(65 + index)}. {optText}</span>
                          {isCorrect && <CheckCircle className="w-5 h-5 text-green-600" />}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {question.correctAnswer && question.type !== 'mcq' && (
              <div>
                <label className="text-sm font-medium text-gray-600 mb-2 block">Correct Answer</label>
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-green-800">{question.correctAnswer}</p>
                </div>
              </div>
            )}

            {question.correctAnswer && (
              <div>
                <label className="text-sm font-medium text-gray-600 mb-2 block">Correct Answer</label>
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-green-800">{question.correctAnswer}</p>
                </div>
              </div>
            )}

            <div className="flex space-x-3 pt-4 border-t border-gray-200">
              <button
                onClick={() => handleDeleteQuestion(question._id)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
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
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Question Bank</h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1">Manage your question collection for quizzes</p>
        </div>
        <div className="flex flex-col space-y-2 sm:flex-row sm:space-y-0 sm:space-x-3">
          {/* <button className="flex items-center justify-center space-x-2 px-3 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm">
            <Upload className="w-4 h-4" />
            <span>Import</span>
          </button> */}
          {/* <button className="flex items-center justify-center space-x-2 px-3 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm">
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button> */}
          <button
            onClick={() => setShowBulkModal(true)}
            className="flex items-center justify-center space-x-2 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
          >
            <Upload className="w-4 h-4" />
            <span>Bulk Import</span>
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center justify-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Question</span>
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
                  <p className="text-xs text-green-600 mt-1">{stat.change}</p>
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
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search questions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none w-full"
            />
          </div>
          <div className="space-y-3">
            <div className="flex items-center space-x-2 mb-3">
              <Filter className="w-4 h-4 text-gray-400" />
              <span className="text-sm font-medium text-gray-700">Filters</span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <select
                value={categoryFilter}
                onChange={(e) => { setCategoryFilter(e.target.value); setQPage(1) }}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm w-full"
              >
                <option value="all">All Categories</option>
                {categories.map(cat => (
                  <option key={cat._id} value={cat._id}>{cat.name}</option>
                ))}
              </select>
              <select
                value={typeFilter}
                onChange={(e) => { setTypeFilter(e.target.value); setQPage(1) }}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm w-full"
              >
                <option value="all">All Types</option>
                <option value="mcq_single">Multiple Choice (MCQ)</option>
                <option value="mcq_multi">MCQ Multiple</option>
                <option value="true_false">True/False</option>
                <option value="fill_blank">Fill in Blank</option>
                <option value="numerical">Numerical</option>
                <option value="descriptive">Descriptive</option>
              </select>
              <button
                onClick={() => fetchQuestions()}
                disabled={loading}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm w-full flex items-center justify-center space-x-2 hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>
          </div>
          <div className="flex justify-between items-center pt-2 border-t border-gray-200">
            <div className="text-sm text-gray-600">
              {filteredQuestions.length} question(s) found
            </div>
          </div>
        </div>
      </div>

      {/* Questions List */}
      <div className="bg-white rounded-xl card-shadow overflow-hidden">
        <div className="divide-y divide-gray-200">
          {paginatedQuestions.map((question) => (
            <div key={question._id || question.id} className="p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex-1 pr-4">
                  <div className="flex flex-wrap gap-2 mb-3">
                    <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(question.type)}`}>
                      {getTypeIcon(question.type)}
                      <span>{question.type.replace('_', ' ').toUpperCase()}</span>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(question.difficulty)}`}>
                      {question.difficulty}
                    </span>
                    <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs">
                      {question.category?.name || 'N/A'}
                    </span>
                    <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
                      ID: {question._id?.slice(-6)}
                    </span>
                  </div>

                  <div className="flex items-start space-x-3">
                    {/* Show question image if available */}
                    {question.questionImage && (
                      <img
                        src={getImageUrl(question.questionImage)}
                        alt="Question"
                        className="w-16 h-16 rounded-lg object-cover border border-gray-200 flex-shrink-0"
                      />
                    )}
                    <div className="flex-1">
                      <div className="font-medium text-gray-900 mb-2 line-clamp-2 text-sm sm:text-base prose prose-sm max-w-none" 
                           dangerouslySetInnerHTML={{ __html: question.questionText }} />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 text-xs sm:text-sm text-gray-600 mb-3 mt-2">
                    <span>Created: {new Date(question.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="flex flex-col space-y-1 sm:flex-row sm:space-y-0 sm:space-x-1 flex-shrink-0">
                  <button
                    onClick={() => { setSelectedQuestion(question); setShowModal(true) }}
                    className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="View Question"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => openEditModal(question)}
                    className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                    title="Edit Question"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteQuestion(question._id)}
                    disabled={loading}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                    title="Delete Question"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-white px-4 py-3 rounded-xl card-shadow">
          <p className="text-sm text-gray-600">
            Showing {(qPage - 1) * qPerPage + 1}–{Math.min(qPage * qPerPage, filteredQuestions.length)} of {filteredQuestions.length}
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setQPage(p => Math.max(p - 1, 1))}
              disabled={qPage === 1}
              className="px-3 py-1 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                onClick={() => setQPage(page)}
                className={`px-3 py-1 text-sm border rounded-lg ${qPage === page ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-300 hover:bg-gray-50'}`}
              >
                {page}
              </button>
            ))}
            <button
              onClick={() => setQPage(p => Math.min(p + 1, totalPages))}
              disabled={qPage === totalPages}
              className="px-3 py-1 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Empty State */}
      {filteredQuestions.length === 0 && !loading && (
        <div className="text-center py-12">
          <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No questions found</h3>
          <p className="text-gray-600 mb-4">Try adjusting your search filters or create a new question</p>
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Question
          </button>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="text-center py-12">
          <Loader className="w-12 h-12 text-blue-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading questions...</p>
        </div>
      )}

      {/* Add Question Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-gray-900">Add New Question</h3>
                <button onClick={() => { setShowAddModal(false); resetForm(); }} className="text-gray-400 hover:text-gray-600">
                  <XCircle className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4">
              {/* Question Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Question Type *</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value, correctAnswer: '', correctAnswers: [] })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                >
                  <option value="mcq_single">Multiple Choice (MCQ)</option>
                  <option value="mcq_multi">MCQ Multiple Answers</option>
                  <option value="true_false">True/False</option>
                  <option value="fill_blank">Fill in the Blank</option>
                  <option value="numerical">Numerical</option>
                  <option value="descriptive">Short Answer / Descriptive</option>
                </select>
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value, subCategory: '', subject: '' })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                >
                  <option value="">Select Category</option>
                  {categories.map(cat => (
                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              {/* SubCategory */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">SubCategory *</label>
                <select
                  value={formData.subCategory}
                  onChange={(e) => setFormData({ ...formData, subCategory: e.target.value, subject: '' })}
                  disabled={!formData.category}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none disabled:bg-gray-100"
                >
                  <option value="">Select SubCategory</option>
                  {subcategories.map(sub => (
                    <option key={sub._id} value={sub._id}>{sub.name}</option>
                  ))}
                </select>
                {!formData.category && (
                  <p className="text-xs text-gray-500 mt-1">Please select a category first</p>
                )}
              </div>

              {/* Subject */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
                <select
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  disabled={!formData.subCategory}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none disabled:bg-gray-100"
                >
                  <option value="">Select Subject</option>
                  {subjects.map(sub => (
                    <option key={sub._id} value={sub._id}>{sub.name}</option>
                  ))}
                </select>
              </div>

              {/* Question Text */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Question Text *</label>
                <RichTextEditor
                  value={formData.questionText}
                  onChange={(value) => setFormData({ ...formData, questionText: value })}
                  placeholder="Enter your question here..."
                />
              </div>

              {/* Image Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Question Image (Optional)</label>
                <div className="flex items-center space-x-4">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  />
                  {imagePreview && (
                    <div className="relative w-20 h-20 rounded-lg overflow-hidden border-2 border-gray-200">
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => {
                          setFormData(prev => ({ ...prev, image: null }))
                          setImagePreview(null)
                        }}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                      >
                        <XCircle className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-1">Upload an image for this question (JPG, PNG, GIF)</p>
              </div>

              {/* Marks */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Marks *</label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={formData.marks}
                  onChange={(e) => setFormData({ ...formData, marks: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="Enter marks for this question"
                />
              </div>

              {/* Difficulty */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Difficulty *</label>
                <select
                  value={formData.difficulty}
                  onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>

              {/* MCQ Options */}
              {formData.type === 'mcq_single' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Options *</label>
                    <div className="space-y-2">
                      {formData.options.map((option, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <span className="text-sm font-medium text-gray-600 w-8">
                            {String.fromCharCode(65 + index)}.
                          </span>
                          <input
                            type="text"
                            value={option.text}
                            onChange={(e) => handleOptionChange(index, e.target.value)}
                            placeholder={`Option ${String.fromCharCode(65 + index)}`}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Correct Answer *</label>
                    <select
                      value={formData.correctAnswer}
                      onChange={(e) => setFormData({ ...formData, correctAnswer: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    >
                      <option value="">Select Correct Answer</option>
                      {formData.options.map((option, index) => (
                        option.text && (
                          <option key={index} value={option.text}>
                            {String.fromCharCode(65 + index)}. {option.text}
                          </option>
                        )
                      ))}
                    </select>
                  </div>
                </>
              )}

              {/* True/False Options */}
              {formData.type === 'true_false' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Correct Answer *</label>
                  <div className="flex space-x-4">
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="radio"
                        name="trueFalse"
                        checked={formData.correctAnswer === 'True'}
                        onChange={() => setFormData({ ...formData, correctAnswer: 'True', options: [{ text: 'True' }, { text: 'False' }] })}
                        className="w-4 h-4 text-blue-600"
                      />
                      <span>True</span>
                    </label>
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="radio"
                        name="trueFalse"
                        checked={formData.correctAnswer === 'False'}
                        onChange={() => setFormData({ ...formData, correctAnswer: 'False', options: [{ text: 'True' }, { text: 'False' }] })}
                        className="w-4 h-4 text-blue-600"
                      />
                      <span>False</span>
                    </label>
                  </div>
                </div>
              )}

              {/* MCQ Multiple Options */}
              {formData.type === 'mcq_multi' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Options *</label>
                    <div className="space-y-2">
                      {formData.options.map((option, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <span className="text-sm font-medium text-gray-600 w-8">
                            {String.fromCharCode(65 + index)}.
                          </span>
                          <input
                            type="text"
                            value={option.text}
                            onChange={(e) => handleOptionChange(index, e.target.value)}
                            placeholder={`Option ${String.fromCharCode(65 + index)}`}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Correct Answers * (Select multiple)</label>
                    <div className="space-y-2">
                      {formData.options.map((option, index) => (
                        option.text && (
                          <label key={index} className="flex items-center space-x-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={formData.correctAnswers.includes(String.fromCharCode(65 + index))}
                              onChange={(e) => {
                                const letter = String.fromCharCode(65 + index)
                                if (e.target.checked) {
                                  setFormData({ ...formData, correctAnswers: [...formData.correctAnswers, letter] })
                                } else {
                                  setFormData({ ...formData, correctAnswers: formData.correctAnswers.filter(a => a !== letter) })
                                }
                              }}
                              className="w-4 h-4 text-blue-600 rounded"
                            />
                            <span>{String.fromCharCode(65 + index)}. {option.text}</span>
                          </label>
                        )
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* Fill in the Blank */}
              {formData.type === 'fill_blank' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Options * (Words/Phrases to fill the blank)</label>
                    <div className="space-y-2">
                      {formData.options.map((option, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <span className="text-sm font-medium text-gray-600 w-8">
                            {String.fromCharCode(65 + index)}.
                          </span>
                          <input
                            type="text"
                            value={option.text}
                            onChange={(e) => handleOptionChange(index, e.target.value)}
                            placeholder={`Option ${String.fromCharCode(65 + index)}`}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                          />
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Use underscore (______) in question text to indicate the blank</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Correct Answer *</label>
                    <select
                      value={formData.correctAnswer}
                      onChange={(e) => setFormData({ ...formData, correctAnswer: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    >
                      <option value="">Select Correct Answer</option>
                      {formData.options.map((option, index) => (
                        option.text && (
                          <option key={index} value={option.text}>
                            {String.fromCharCode(65 + index)}. {option.text}
                          </option>
                        )
                      ))}
                    </select>
                  </div>
                </>
              )}

              {/* Numerical */}
              {formData.type === 'numerical' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Correct Answer (Number) *
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={formData.correctAnswer}
                    onChange={(e) => setFormData({ ...formData, correctAnswer: e.target.value })}
                    placeholder="Enter the correct numerical answer"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                </div>
              )}

              {/* Descriptive / Short Answer */}
              {formData.type === 'descriptive' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Expected Answer (Optional)
                  </label>
                  <textarea
                    value={formData.correctAnswer}
                    onChange={(e) => setFormData({ ...formData, correctAnswer: e.target.value })}
                    rows={3}
                    placeholder="Enter expected answer or leave blank for manual grading"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
                  />
                </div>
              )}

              {/* Time Limit and Negative Marks */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Time Limit (seconds)</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.timeLimit}
                    onChange={(e) => setFormData({ ...formData, timeLimit: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    placeholder="60"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Negative Marks</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={formData.negativeMarks}
                    onChange={(e) => setFormData({ ...formData, negativeMarks: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    placeholder="0"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-3 pt-4 border-t border-gray-200">
                <button
                  onClick={handleAddQuestion}
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {loading ? (
                    <>
                      <Loader className="w-4 h-4 mr-2 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4 mr-2" />
                      Create Question
                    </>
                  )}
                </button>
                <button
                  onClick={() => { setShowAddModal(false); resetForm(); }}
                  disabled={loading}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Question Details Modal */}
      {showModal && (
        <QuestionDetailsModal
          question={selectedQuestion}
          onClose={() => { setShowModal(false); setSelectedQuestion(null) }}
        />
      )}

      {/* Edit Question Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-gray-900">Edit Question</h3>
                <button onClick={() => { setShowEditModal(false); setSelectedQuestion(null); }} className="text-gray-400 hover:text-gray-600">
                  <XCircle className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4">
              {/* Question Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Question Type *</label>
                <select
                  value={editFormData.type}
                  onChange={(e) => setEditFormData({ ...editFormData, type: e.target.value, correctAnswer: '', correctAnswers: [] })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                >
                  <option value="mcq_single">Multiple Choice (MCQ)</option>
                  <option value="mcq_multi">MCQ Multiple Answers</option>
                  <option value="true_false">True/False</option>
                  <option value="fill_blank">Fill in the Blank</option>
                  <option value="numerical">Numerical</option>
                  <option value="descriptive">Short Answer / Descriptive</option>
                </select>
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
                <select
                  value={editFormData.category}
                  onChange={(e) => setEditFormData({ ...editFormData, category: e.target.value, subCategory: '', subject: '' })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                >
                  <option value="">Select Category</option>
                  {categories.map(cat => (
                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              {/* SubCategory */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">SubCategory *</label>
                <select
                  value={editFormData.subCategory}
                  onChange={(e) => setEditFormData({ ...editFormData, subCategory: e.target.value, subject: '' })}
                  disabled={!editFormData.category}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none disabled:bg-gray-100"
                >
                  <option value="">Select SubCategory</option>
                  {editSubcategories.map(sub => (
                    <option key={sub._id} value={sub._id}>{sub.name}</option>
                  ))}
                </select>
                {!editFormData.category && (
                  <p className="text-xs text-gray-500 mt-1">Please select a category first</p>
                )}
              </div>

              {/* Subject */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
                <select
                  value={editFormData.subject}
                  onChange={(e) => setEditFormData({ ...editFormData, subject: e.target.value })}
                  disabled={!editFormData.subCategory}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none disabled:bg-gray-100"
                >
                  <option value="">Select Subject</option>
                  {editSubjects.map(sub => (
                    <option key={sub._id} value={sub._id}>{sub.name}</option>
                  ))}
                </select>
              </div>

              {/* Question Text */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Question Text *</label>
                <RichTextEditor
                  value={editFormData.questionText}
                  onChange={(value) => setEditFormData({ ...editFormData, questionText: value })}
                  placeholder="Enter your question here..."
                />
              </div>

              {/* Image Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Question Image (Optional)</label>
                <div className="flex items-center space-x-4">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleEditImageChange}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  />
                  {(editImagePreview || selectedQuestion?.questionImage) && (
                    <div className="relative w-20 h-20 rounded-lg overflow-hidden border-2 border-gray-200">
                      <img
                        src={editImagePreview || getImageUrl(selectedQuestion?.questionImage)}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setEditFormData(prev => ({ ...prev, image: null }))
                          setEditImagePreview(null)
                        }}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                      >
                        <XCircle className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-1">Upload a new image or keep the existing one</p>
              </div>

              {/* MCQ Options */}
              {editFormData.type === 'mcq_single' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Options *</label>
                    <div className="space-y-2">
                      {editFormData.options.map((option, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <span className="text-sm font-medium text-gray-600 w-8">
                            {String.fromCharCode(65 + index)}.
                          </span>
                          <input
                            type="text"
                            value={option.text}
                            onChange={(e) => handleEditOptionChange(index, e.target.value)}
                            placeholder={`Option ${String.fromCharCode(65 + index)}`}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Correct Answer *</label>
                    <select
                      value={editFormData.correctAnswer}
                      onChange={(e) => setEditFormData({ ...editFormData, correctAnswer: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    >
                      <option value="">Select Correct Answer</option>
                      {editFormData.options.map((option, index) => (
                        option.text && (
                          <option key={index} value={option.text}>
                            {String.fromCharCode(65 + index)}. {option.text}
                          </option>
                        )
                      ))}
                    </select>
                  </div>
                </>
              )}

              {/* True/False Options */}
              {editFormData.type === 'true_false' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Correct Answer *</label>
                  <div className="flex space-x-4">
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="radio"
                        name="editTrueFalse"
                        checked={editFormData.correctAnswer === 'True'}
                        onChange={() => setEditFormData({ ...editFormData, correctAnswer: 'True', options: [{ text: 'True' }, { text: 'False' }] })}
                        className="w-4 h-4 text-blue-600"
                      />
                      <span>True</span>
                    </label>
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="radio"
                        name="editTrueFalse"
                        checked={editFormData.correctAnswer === 'False'}
                        onChange={() => setEditFormData({ ...editFormData, correctAnswer: 'False', options: [{ text: 'True' }, { text: 'False' }] })}
                        className="w-4 h-4 text-blue-600"
                      />
                      <span>False</span>
                    </label>
                  </div>
                </div>
              )}

              {/* MCQ Multiple Options */}
              {editFormData.type === 'mcq_multi' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Options *</label>
                    <div className="space-y-2">
                      {editFormData.options.map((option, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <span className="text-sm font-medium text-gray-600 w-8">
                            {String.fromCharCode(65 + index)}.
                          </span>
                          <input
                            type="text"
                            value={option.text}
                            onChange={(e) => handleEditOptionChange(index, e.target.value)}
                            placeholder={`Option ${String.fromCharCode(65 + index)}`}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Correct Answers * (Select multiple)</label>
                    <div className="space-y-2">
                      {editFormData.options.map((option, index) => (
                        option.text && (
                          <label key={index} className="flex items-center space-x-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={editFormData.correctAnswers.includes(String.fromCharCode(65 + index))}
                              onChange={(e) => {
                                const letter = String.fromCharCode(65 + index)
                                if (e.target.checked) {
                                  setEditFormData({ ...editFormData, correctAnswers: [...editFormData.correctAnswers, letter] })
                                } else {
                                  setEditFormData({ ...editFormData, correctAnswers: editFormData.correctAnswers.filter(a => a !== letter) })
                                }
                              }}
                              className="w-4 h-4 text-blue-600 rounded"
                            />
                            <span>{String.fromCharCode(65 + index)}. {option.text}</span>
                          </label>
                        )
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* Fill in the Blank */}
              {editFormData.type === 'fill_blank' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Options * (Words/Phrases to fill the blank)</label>
                    <div className="space-y-2">
                      {editFormData.options.map((option, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <span className="text-sm font-medium text-gray-600 w-8">
                            {String.fromCharCode(65 + index)}.
                          </span>
                          <input
                            type="text"
                            value={option.text}
                            onChange={(e) => handleEditOptionChange(index, e.target.value)}
                            placeholder={`Option ${String.fromCharCode(65 + index)}`}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                          />
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Use underscore (______) in question text to indicate the blank</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Correct Answer *</label>
                    <select
                      value={editFormData.correctAnswer}
                      onChange={(e) => setEditFormData({ ...editFormData, correctAnswer: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    >
                      <option value="">Select Correct Answer</option>
                      {editFormData.options.map((option, index) => (
                        option.text && (
                          <option key={index} value={option.text}>
                            {String.fromCharCode(65 + index)}. {option.text}
                          </option>
                        )
                      ))}
                    </select>
                  </div>
                </>
              )}

              {/* Numerical */}
              {editFormData.type === 'numerical' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Correct Answer (Number) *
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={editFormData.correctAnswer}
                    onChange={(e) => setEditFormData({ ...editFormData, correctAnswer: e.target.value })}
                    placeholder="Enter the correct numerical answer"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                </div>
              )}

              {/* Descriptive / Short Answer */}
              {editFormData.type === 'descriptive' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Expected Answer (Optional)
                  </label>
                  <textarea
                    value={editFormData.correctAnswer}
                    onChange={(e) => setEditFormData({ ...editFormData, correctAnswer: e.target.value })}
                    rows={3}
                    placeholder="Enter expected answer or leave blank for manual grading"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
                  />
                </div>
              )}

              {/* Marks */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Marks *</label>
                <input
                  type="number"
                  min="1"
                  value={editFormData.marks}
                  onChange={(e) => setEditFormData({ ...editFormData, marks: e.target.value })}
                  placeholder="Enter marks for this question"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>

              {/* Difficulty */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Difficulty *</label>
                <select
                  value={editFormData.difficulty}
                  onChange={(e) => setEditFormData({ ...editFormData, difficulty: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>

              {/* Time Limit and Negative Marks */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Time Limit (seconds)</label>
                  <input
                    type="number"
                    min="0"
                    value={editFormData.timeLimit}
                    onChange={(e) => setEditFormData({ ...editFormData, timeLimit: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    placeholder="60"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Negative Marks</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={editFormData.negativeMarks}
                    onChange={(e) => setEditFormData({ ...editFormData, negativeMarks: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    placeholder="0"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-3 pt-4 border-t border-gray-200">
                <button
                  onClick={handleEditQuestion}
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {loading ? (
                    <>
                      <Loader className="w-4 h-4 mr-2 animate-spin" />
                      Updating...
                    </>
                  ) : (
                    <>
                      <Edit className="w-4 h-4 mr-2" />
                      Update Question
                    </>
                  )}
                </button>
                <button
                  onClick={() => { setShowEditModal(false); setSelectedQuestion(null); }}
                  disabled={loading}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Import Modal */}
      {showBulkModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-xl font-semibold text-gray-900">Bulk Import Questions</h3>
              <button onClick={() => { setShowBulkModal(false); setBulkFile(null); setBulkResult(null); setBulkCategory(''); setBulkSubCategory('') }} className="text-gray-400 hover:text-gray-600">
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Template hint */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm font-medium text-blue-800 mb-1">Excel Format Required</p>
                <p className="text-xs text-blue-700">Columns: <code>questionText, type, optionA, optionB, optionC, optionD, correctAnswer, marks, negativeMarks, timeLimit, difficulty, tags</code></p>
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
                <select
                  value={bulkCategory}
                  onChange={(e) => setBulkCategory(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="">Select Category</option>
                  {categories.map(cat => (
                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              {/* SubCategory */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">SubCategory *</label>
                <select
                  value={bulkSubCategory}
                  onChange={(e) => setBulkSubCategory(e.target.value)}
                  disabled={!bulkCategory}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-gray-100"
                >
                  <option value="">Select SubCategory</option>
                  {bulkSubcategories.map(sub => (
                    <option key={sub._id} value={sub._id}>{sub.name}</option>
                  ))}
                </select>
                {!bulkCategory && <p className="text-xs text-gray-500 mt-1">Select a category first</p>}
              </div>

              {/* File Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Excel / CSV File *</label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <Upload className="mx-auto mb-2 text-gray-400 w-8 h-8" />
                  <input
                    type="file"
                    accept=".xlsx,.csv"
                    onChange={(e) => { setBulkFile(e.target.files[0]); setBulkResult(null) }}
                    className="hidden"
                    id="bulk-upload"
                  />
                  <label htmlFor="bulk-upload" className="text-blue-600 font-medium cursor-pointer hover:text-blue-700">
                    Click to select file
                  </label>
                  <p className="text-xs text-gray-500 mt-1">XLSX or CSV only</p>
                  {bulkFile && <p className="mt-2 text-sm text-green-600">✓ {bulkFile.name}</p>}
                </div>
              </div>

              {/* Result */}
              {bulkResult && (
                <div className={`p-3 rounded-lg text-sm ${bulkResult.success ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
                  {bulkResult.success ? `✓ ${bulkResult.count} questions imported successfully!` : `✗ ${bulkResult.message}`}
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => { setShowBulkModal(false); setBulkFile(null); setBulkResult(null); setBulkCategory(''); setBulkSubCategory('') }}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleBulkUpload}
                  disabled={!bulkFile || !bulkCategory || !bulkSubCategory || bulkLoading}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {bulkLoading ? <><Loader className="w-4 h-4 animate-spin" /> Uploading...</> : <><Upload className="w-4 h-4" /> Import</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Questions