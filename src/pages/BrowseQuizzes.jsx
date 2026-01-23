import {
  AlertCircle,
  Award,
  BookOpen,
  CheckCircle,
  Clock,
  Eye,
  Loader,
  Play,
  Search,
  Star,
  Users
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const API_BASE_URL = 'https://a2.onetradebot.com/api'

const BrowseQuizzes = () => {
  const { user, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [difficultyFilter, setDifficultyFilter] = useState('all')
  const [sortBy, setSortBy] = useState('newest')
  
  const [selectedQuiz, setSelectedQuiz] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [showStartModal, setShowStartModal] = useState(false)
  const [agreedToTerms, setAgreedToTerms] = useState(false)
  const [cameraPermission, setCameraPermission] = useState(null)
  const [micPermission, setMicPermission] = useState(null)
  const [permissionStep, setPermissionStep] = useState('agreement') // 'agreement', 'permissions', 'starting'
  
  const [quizzes, setQuizzes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  
  const [attemptingQuiz, setAttemptingQuiz] = useState(null)
  const [userAttempts, setUserAttempts] = useState({}) // examId → boolean (has attempted)
  const [examHistory, setExamHistory] = useState([]) // Store full exam history
  
  // Questions state for modal
  const [filteredQuestions, setFilteredQuestions] = useState([])
  const [loadingQuestions, setLoadingQuestions] = useState(false)
  const [showQuestionsModal, setShowQuestionsModal] = useState(false)





  // Fetch quizzes based on user preferences on mount
  useEffect(() => {
    const loadQuizzesFromPreferences = async () => {
      try {
        setLoading(true)
        const token = localStorage.getItem('accessToken')
        
        if (!token) {
          setError('Please login to view quizzes')
          setLoading(false)
          return
        }

        // For now, using hardcoded IDs from the curl example to test API integration
        // TODO: Replace with actual user preferences from localStorage or API
        const testPreferences = [
          {
            category: "69734758cda9ddc6a639aba7",
            subCategory: "69734776cda9ddc6a639abb8", 
            subject: "6973479fcda9ddc6a639abd6"
          }
        ]

        const allQuizzes = []

        // Call filter API for each preference combination  
        for (const pref of testPreferences) {
          try {
            const filterUrl = `${API_BASE_URL}/exams/filter?category=${pref.category}&subCategory=${pref.subCategory}&subject=${pref.subject}`
            console.log('Calling filter API:', filterUrl)
            
            const response = await fetch(filterUrl, {
              headers: { 
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
              }
            })
            
            if (response.ok) {
              const quizData = await response.json()
              console.log('Filter API response:', quizData)
              
              if (Array.isArray(quizData)) {
                allQuizzes.push(...quizData)
              }
            } else {
              console.error('Filter API failed:', response.status, response.statusText)
            }
          } catch (err) {
            console.error('Error calling filter API for preference:', pref, err)
          }
        }

        if (allQuizzes.length > 0) {
          // Transform API response to UI format
          const now = new Date()
          const transformed = allQuizzes
            .filter(exam => exam.isPublished === true || exam.status === 'published')
            .map(exam => {
              const startTime = exam.startTime ? new Date(exam.startTime) : null
              const endTime = exam.endTime ? new Date(exam.endTime) : null

              let status = 'available'
              if (startTime && startTime > now) status = 'upcoming'
              else if (endTime && endTime < now) status = 'completed'
              else if (startTime && endTime && startTime <= now && now <= endTime) status = 'ongoing'

              return {
                id: exam._id,
                title: exam.title || 'Untitled Exam',
                subject: exam.subject?.name || 'General',
                subjectId: exam.subject?._id,
                difficulty: 'Medium',
                questions: exam.questions?.length || 0,
                duration: exam.duration || 30,
                totalMarks: exam.totalMarks || 0,
                participants: 0,
                rating: 4.5,
                description: exam.description || `Test your knowledge in ${exam.subject?.name || 'this subject'}`,
                instructor: 'Teacher',
                createdById: exam.createdBy,
                category: exam.category?.name || 'General',
                categoryId: exam.category?._id,
                subCategory: exam.subCategory?.name || 'General', 
                subCategoryId: exam.subCategory?._id,
                tags: exam.subject?.name ? [exam.subject.name] : ['General'],
                status,
                dbStatus: exam.status,
                isPublished: exam.isPublished,
                fee: exam.fee || 0,
                negativeMarking: exam.negativeMarking || 0,
                maxAttempts: exam.maxAttempts || 1,
                showInstantResult: exam.showInstantResult || false,
                fullscreenRequired: exam.fullscreenRequired || false,
                tabSwitchLimit: exam.tabSwitchLimit || 0,
                cameraRequired: exam.cameraRequired || false,
                microphoneRequired: exam.microphoneRequired || false,
                levelsEnabled: exam.levelsEnabled || false,
                totalLevels: exam.totalLevels || 1,
                isMock: exam.isMock || false,
                startTime: exam.startTime,
                endTime: exam.endTime,
                createdAt: exam.createdAt,
                updatedAt: exam.updatedAt,
                hasAttempted: false
              }
            })

          setQuizzes(transformed)
          setError(null)
        } else {
          setQuizzes([])
          setError(null) // Don't show error, just empty state
        }
      } catch (err) {
        console.error('Error loading quizzes:', err)
        setError('Failed to load quizzes. Please try again.')
        setQuizzes([])
      } finally {
        setLoading(false)
      }
    }

    loadQuizzesFromPreferences()
  }, [])

  // Function to fetch filtered exams
  const fetchFilteredExams = async (categoryId, subCategoryId, subjectId) => {
    console.log('fetchFilteredExams called with:', { categoryId, subCategoryId, subjectId })
    
    if (!categoryId || !subCategoryId || !subjectId) {
      alert('Please select category, subcategory, and subject to filter exams')
      return
    }

    try {
      setLoading(true)
      const token = localStorage.getItem('accessToken')
      
      if (!token) {
        alert('Please login to view filtered exams')
        return
      }

      const apiUrl = `https://a2.onetradebot.com/api/exams/filter?category=${categoryId}&subCategory=${subCategoryId}&subject=${subjectId}`
      console.log('Making API call to:', apiUrl)

      const response = await fetch(apiUrl, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error(`Failed to fetch filtered exams: ${response.status}`)
      }

      const data = await response.json()
      
      // Transform filtered exams data (similar to fetchExamsAndAttempts)
      const now = new Date()
      const transformed = (Array.isArray(data) ? data : data.exams || [])
        .filter(exam => exam.isPublished === true || exam.status === 'published')
        .map(exam => {
          const startTime = exam.startTime ? new Date(exam.startTime) : null
          const endTime = exam.endTime ? new Date(exam.endTime) : null

          let status = 'available'
          if (startTime && startTime > now) status = 'upcoming'
          else if (endTime && endTime < now) status = 'completed'
          else if (startTime && endTime && startTime <= now && now <= endTime) status = 'ongoing'

          return {
            id: exam._id,
            title: exam.title || 'Untitled Exam',
            subject: exam.subject?.name || 'General',
            subjectId: exam.subject?._id,
            difficulty: 'Medium',
            questions: exam.questions?.length || 0,
            duration: exam.duration || 30,
            totalMarks: exam.totalMarks || 0,
            participants: 0,
            rating: 4.5,
            description: exam.description || `Test your knowledge in ${exam.subject?.name || 'this subject'}`,
            instructor: 'Teacher',
            createdById: exam.createdBy,
            category: exam.category?.name || 'General',
            categoryId: exam.category?._id,
            tags: exam.subject?.name ? [exam.subject.name] : ['General'],
            status,
            dbStatus: exam.status,
            isPublished: exam.isPublished,
            fee: exam.fee || 0,
            negativeMarking: exam.negativeMarking || 0,
            maxAttempts: exam.maxAttempts || 1,
            showInstantResult: exam.showInstantResult || false,
            fullscreenRequired: exam.fullscreenRequired || false,
            tabSwitchLimit: exam.tabSwitchLimit || 0,
            cameraRequired: exam.cameraRequired || false,
            microphoneRequired: exam.microphoneRequired || false,
            levelsEnabled: exam.levelsEnabled || false,
            totalLevels: exam.totalLevels || 1,
            isMock: exam.isMock || false,
            startTime: exam.startTime,
            scheduledDate: exam.scheduledDate,
            endTime: exam.endTime,
            createdAt: exam.createdAt,
            hasAttempted: false // Will be updated if needed
          }
        })
        
      setQuizzes(transformed)
      console.log('Filtered exams loaded:', transformed)
    } catch (error) {
      console.error('Error fetching filtered exams:', error)
      alert('Failed to fetch filtered exams. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Function to fetch filtered questions
  const fetchFilteredQuestions = async (categoryId, subCategoryId, subjectId) => {
    if (!categoryId || !subCategoryId || !subjectId) {
      alert('Please select category, subcategory, and subject to filter questions')
      return
    }

    try {
      setLoadingQuestions(true)
      const token = localStorage.getItem('accessToken')
      
      if (!token) {
        alert('Please login to view questions')
        return
      }

      const response = await fetch(
        `https://a2.onetradebot.com/api/questions/filter?category=${categoryId}&subCategory=${subCategoryId}&subject=${subjectId}`, 
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      )

      if (!response.ok) {
        throw new Error(`Failed to fetch questions: ${response.status}`)
      }

      const data = await response.json()
      setFilteredQuestions(Array.isArray(data) ? data : data.questions || [])
      setShowQuestionsModal(true)
      
      console.log('Filtered questions:', data)
    } catch (error) {
      console.error('Error fetching filtered questions:', error)
      alert('Failed to fetch questions. Please try again.')
    } finally {
      setLoadingQuestions(false)
    }
  }

  // Handle filter exams button click
  const handleFilterExams = () => {
    console.log('Filter Exams button clicked!')
    console.log('Selected values:', { selectedCategory, selectedSubCategory, selectedSubject })
    
    if (!selectedCategory || !selectedSubCategory || !selectedSubject) {
      alert('Please select category, subcategory, and subject')
      return
    }
    fetchFilteredExams(selectedCategory, selectedSubCategory, selectedSubject)
  }

  // Function to request camera and microphone permissions
  const requestPermissions = async () => {
    try {
      setPermissionStep('permissions')
      
      // Request camera and microphone permissions
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: true, 
        audio: true 
      })
      
      setCameraPermission('granted')
      setMicPermission('granted')
      
      // Stop the stream immediately as we only needed to check permissions
      stream.getTracks().forEach(track => track.stop())
      
      return true
    } catch (error) {
      console.error('Permission error:', error)
      
      if (error.name === 'NotAllowedError') {
        setCameraPermission('denied')
        setMicPermission('denied')
        alert('Camera and microphone access is required for quiz monitoring. Please allow permissions and try again.')
      } else if (error.name === 'NotFoundError') {
        alert('Camera or microphone not found. Please check your hardware.')
      } else {
        alert('Failed to access camera and microphone. Please check your permissions.')
      }
      
      return false
    }
  }

  // Handle quiz start button click - show modal first
  const handleQuizStartClick = (quiz) => {
    setSelectedQuiz(quiz)
    setShowStartModal(true)
    setPermissionStep('agreement')
    setAgreedToTerms(false)
    setCameraPermission(null)
    setMicPermission(null)
  }

  // Start quiz after all permissions are granted
  const proceedToQuiz = async () => {
    if (!selectedQuiz || !agreedToTerms || cameraPermission !== 'granted' || micPermission !== 'granted') {
      return
    }

    setPermissionStep('starting')
    
    try {
      const success = await handleStartExam(selectedQuiz.id)
      if (success) {
        setShowStartModal(false)
      }
    } catch (error) {
      console.error('Quiz start error:', error)
      setPermissionStep('permissions')
    }
  }

  const handleStartExam = async (examId) => {
    try {
      console.log('Starting exam with ID:', examId); // Debug log
      
      if (!examId) {
        alert('❌ Invalid exam ID');
        return;
      }

      setAttemptingQuiz(examId)
      const token = localStorage.getItem('accessToken')

      if (!token) {
        alert('Please login to attempt the quiz')
        navigate('/login')
        return
      }

      console.log('Making API call to:', `${API_BASE_URL}/exam/start/${examId}`); // Debug log

      const res = await fetch(`${API_BASE_URL}/exam/start/${examId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      // Check if response is JSON or HTML
      const contentType = res.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Backend server is not responding properly. Please ensure the server is running on port 5000.');
      }

      const data = await res.json()
      console.log('API Response:', data); // Debug log

      if (!res.ok) {
        if (data.examEnded) {
          alert('❌ This exam has already ended.')
        } else if (data.examNotStarted) {
          alert('⏰ This exam has not started yet.')
        } else if (data.alreadyAttempted) {
          alert('You have already attempted this exam.')
        } else {
          alert(data.message || 'Cannot start exam right now.')
        }
        return
      }

      // Success → navigate
      console.log('Navigating to take-quiz with ID:', examId); // Debug log
      navigate(`/take-quiz/${examId}`)
      return true // Return success

    } catch (err) {
      console.error('Start exam error:', err)
      alert('Something went wrong. Please check if backend server is running.')
      return false // Return failure
    } finally {
      setAttemptingQuiz(null)
    }
  }

  const categories = ['Academic', 'Science', 'Language', 'Social Studies', 'Technology', 'Arts']

  const getDifficultyColor = (diff) => {
    const colors = {
      'Easy': 'bg-green-100 text-green-800',
      'Medium': 'bg-yellow-100 text-yellow-800',
      'Hard': 'bg-red-100 text-red-800'
    }
    return colors[diff] || 'bg-gray-100 text-gray-800'
  }

  const getRatingStars = (rating) => 
    Array.from({ length: 5 }, (_, i) => (
      <Star 
        key={i} 
        className={`w-4 h-4 ${i < Math.floor(rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} 
      />
    ))

  const filteredAndSortedQuizzes = quizzes
    .filter(quiz => {
      const search = searchTerm.toLowerCase()
      const matchesSearch = 
        quiz.title.toLowerCase().includes(search) ||
        quiz.subject.toLowerCase().includes(search) ||
        quiz.instructor.toLowerCase().includes(search)

      const matchesCategory = categoryFilter === 'all' || quiz.category.toLowerCase() === categoryFilter.toLowerCase()
      const matchesDifficulty = difficultyFilter === 'all' || quiz.difficulty.toLowerCase() === difficultyFilter.toLowerCase()

      return matchesSearch && matchesCategory && matchesDifficulty
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'newest':      return new Date(b.createdAt) - new Date(a.createdAt)
        case 'popular':     return b.participants - a.participants
        case 'rating':      return b.rating - a.rating
        case 'difficulty':
          const order = { 'Easy': 1, 'Medium': 2, 'Hard': 3 }
          return (order[a.difficulty] || 2) - (order[b.difficulty] || 2)
        default: return 0
      }
    })

  // ────────────────────────────────────────────────
  //                 QUIZ CARD COMPONENT
  // ────────────────────────────────────────────────
  const QuizCard = ({ quiz }) => {
    const canAttempt = 
      (quiz.status === 'ongoing' || quiz.status === 'available') &&
      !quiz.hasAttempted

    let buttonText = 'Start'
    let buttonClass = 'bg-blue-600 hover:bg-blue-700 text-white'
    let disabled = false
    let icon = <Play className="w-4 h-4" />

    if (quiz.hasAttempted) {
      buttonText = 'Already Attempted'
      buttonClass = 'bg-gray-400 text-white cursor-not-allowed'
      disabled = true
      icon = <CheckCircle className="w-4 h-4" />
    } else if (quiz.status === 'upcoming') {
      buttonText = 'Upcoming'
      buttonClass = 'bg-amber-100 text-amber-700 cursor-not-allowed'
      disabled = true
      icon = <Clock className="w-4 h-4" />
    } else if (quiz.status === 'completed') {
      buttonText = 'Exam Ended'
      buttonClass = 'bg-gray-400 text-white cursor-not-allowed'
      disabled = true
      icon = <AlertCircle className="w-4 h-4" />
    }

    return (
      <div className="bg-white rounded-xl p-6 shadow hover:shadow-lg transition-all duration-200">
        <div className="mb-4">
          <h3 className="font-semibold text-gray-900 mb-1">{quiz.title}</h3>
          <p className="text-sm text-gray-600">{quiz.subject}</p>
          <p className="text-xs text-gray-500 mt-1">by {quiz.instructor}</p>
        </div>

        <div className="flex items-center space-x-1 mb-3">
          {getRatingStars(quiz.rating)}
          <span className="text-sm text-gray-600 ml-1">({quiz.rating})</span>
        </div>

        <p className="text-sm text-gray-600 mb-4 line-clamp-2">{quiz.description}</p>

        <div className="grid grid-cols-3 gap-3 text-xs text-gray-600 mb-4">
          <div className="flex items-center space-x-1">
            <BookOpen className="w-3 h-3" />
            <span>{quiz.questions} Qs</span>
          </div>
          <div className="flex items-center space-x-1">
            <Clock className="w-3 h-3" />
            <span>{quiz.duration}m</span>
          </div>
          <div className="flex items-center space-x-1">
            <Award className="w-3 h-3" />
            <span>{quiz.totalMarks} marks</span>
          </div>
        </div>

        {/* Fee + Negative Marking */}
        <div className="grid grid-cols-2 gap-2 text-xs mb-4 p-3 bg-blue-50 rounded-lg border border-blue-100">
          <div>
            <span className="text-gray-600">Fee:</span>
            <p className="font-semibold text-blue-700">{quiz.fee > 0 ? `₹${quiz.fee}` : 'Free'}</p>
          </div>
          <div>
            <span className="text-gray-600">Negative:</span>
            <p className="font-semibold text-blue-700">{quiz.negativeMarking}x</p>
          </div>
        </div>

        {/* Exam Settings */}
        <div className="text-xs mb-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
          <div className="flex flex-wrap gap-2">
            {quiz.fullscreenRequired && (
              <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full">Fullscreen</span>
            )}
            {quiz.cameraRequired && (
              <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full">Camera</span>
            )}
            {quiz.microphoneRequired && (
              <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded-full">Microphone</span>
            )}
            {quiz.tabSwitchLimit > 0 && (
              <span className="px-2 py-1 bg-orange-100 text-orange-700 rounded-full">
                {quiz.tabSwitchLimit} tab switches
              </span>
            )}
            <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full">
              Max: {quiz.maxAttempts} attempt{quiz.maxAttempts > 1 ? 's' : ''}
            </span>
          </div>
        </div>

        {/* Schedule - Show prominently if scheduled */}
        {(quiz.startTime || quiz.scheduledDate) && (
          <div className="mb-4 p-3 bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg border-2 border-amber-200">
            <div className="flex items-center space-x-2 mb-1">
              <Clock className="w-4 h-4 text-amber-600" />
              <p className="text-xs font-bold text-amber-900">SCHEDULED START TIME</p>
            </div>
            <p className="text-amber-700 font-bold text-sm">
              📅 {new Date(quiz.startTime || quiz.scheduledDate).toLocaleDateString([], {
                weekday: 'short',
                day: '2-digit',
                month: 'short',
                year: 'numeric'
              })}
            </p>
            <p className="text-amber-800 font-bold text-base">
              🕐 {new Date(quiz.startTime || quiz.scheduledDate).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
              })}
            </p>
          </div>
        )}

        <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
          <div className="flex items-center space-x-2">
            <Users className="w-3 h-3" />
            <span>{quiz.participants} participants</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="px-2 py-1 bg-gray-100 rounded-full">{quiz.category}</span>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
              quiz.dbStatus === 'published' ? 'bg-green-100 text-green-800' :
              quiz.dbStatus === 'scheduled' ? 'bg-blue-100 text-blue-800' :
              quiz.dbStatus === 'draft' ? 'bg-gray-100 text-gray-800' :
              'bg-yellow-100 text-yellow-800'
            }`}>
              {quiz.dbStatus === 'published' ? 'Live' :
               quiz.dbStatus === 'scheduled' ? 'Scheduled' :
               quiz.dbStatus === 'draft' ? 'Draft' :
               quiz.dbStatus}
            </span>
          </div>
        </div>

        <div className="flex space-x-2">
          <button
            onClick={() => { setSelectedQuiz(quiz); setShowModal(true) }}
            className="flex-1 flex items-center justify-center px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
          >
            <Eye className="w-4 h-4 mr-1" />
            Preview
          </button>

          <button
            onClick={() => handleQuizStartClick(quiz)}
            disabled={disabled || attemptingQuiz === quiz.id}
            className={`flex-1 flex items-center justify-center px-3 py-2 rounded-lg transition-colors ${buttonClass} disabled:opacity-60`}
          >
            {attemptingQuiz === quiz.id ? (
              <>
                <Loader className="w-4 h-4 mr-1 animate-spin" />
                Starting...
              </>
            ) : (
              <>
                {icon}
                <span className="ml-1">{buttonText}</span>
              </>
            )}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Browse Quizzes</h1>
          <p className="text-gray-600 mt-1">Discover and take quizzes from various subjects</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-6 shadow">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search quizzes..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          <select
            value={difficultyFilter}
            onChange={e => setDifficultyFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Difficulties</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>

          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="newest">Newest</option>
            <option value="popular">Most Popular</option>
            <option value="rating">Highest Rated</option>
            <option value="difficulty">By Difficulty</option>
          </select>
        </div>

        <div className="mt-4 text-sm text-gray-600">
          Found {filteredAndSortedQuizzes.length} quiz{filteredAndSortedQuizzes.length !== 1 && 'es'}
        </div>
      </div>



      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
          <div>
            <h3 className="font-semibold text-red-900">Error</h3>
            <p className="text-sm text-red-800 mt-1">{error}</p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader className="w-8 h-8 text-blue-600 animate-spin" />
          <span className="ml-3 text-gray-600">Loading quizzes...</span>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAndSortedQuizzes.map(quiz => (
              <QuizCard key={quiz.id} quiz={quiz} />
            ))}
          </div>

          {filteredAndSortedQuizzes.length === 0 && (
            <div className="text-center py-12">
              <BookOpen className="w-16 h-16 text-blue-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-800 mb-2">No Quiz Available for You</h3>
              <p className="text-gray-600 mb-6">
                We couldn't find any quizzes matching your preferences at the moment.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  onClick={() => navigate('/categories')}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  Update Preferences
                </button>
                <button
                  onClick={() => window.location.reload()}
                  className="bg-gray-100 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                >
                  Refresh Page
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Modal */}
      {showModal && selectedQuiz && (
        <QuizModal 
          quiz={selectedQuiz} 
          onClose={() => { setShowModal(false); setSelectedQuiz(null) }} 
        />
      )}

      {/* Quiz Start Modal with Permission Flow */}
      {showStartModal && selectedQuiz && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">Start Quiz</h2>
                <button
                  onClick={() => setShowStartModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  ✕
                </button>
              </div>

              {/* Quiz Information */}
              <div className="bg-gray-50 p-4 rounded-lg mb-6">
                <h3 className="font-semibold text-lg mb-2">{selectedQuiz.title}</h3>
                <p className="text-gray-600 mb-3">{selectedQuiz.description}</p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <span className="text-gray-500">Questions:</span>
                    <p className="font-medium">{selectedQuiz.questions}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Duration:</span>
                    <p className="font-medium">{selectedQuiz.duration} min</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Total Marks:</span>
                    <p className="font-medium">{selectedQuiz.totalMarks}</p>
                  </div>
                  <div>
                    <span className="text-gray-500">Fee:</span>
                    <p className="font-medium">{selectedQuiz.fee > 0 ? `₹${selectedQuiz.fee}` : 'Free'}</p>
                  </div>
                </div>
              </div>

              {/* Step 1: Agreement */}
              {permissionStep === 'agreement' && (
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg">Quiz Instructions & Rules</h3>
                  <div className="bg-blue-50 p-4 rounded-lg space-y-3 text-sm">
                    <p>• Read all questions carefully before answering</p>
                    <p>• Each question has only one correct answer</p>
                    <p>• Once you submit, you cannot change your answer</p>
                    {selectedQuiz.cameraRequired && (
                      <p>• Camera monitoring is required for exam integrity</p>
                    )}
                    {selectedQuiz.microphoneRequired && (
                      <p>• Microphone monitoring is required for exam integrity</p>
                    )}
                    {selectedQuiz.fullscreenRequired && (
                      <p>• You must stay in fullscreen mode during the exam</p>
                    )}
                    {selectedQuiz.tabSwitchLimit > 0 && (
                      <p>• Tab switching allowed only {selectedQuiz.tabSwitchLimit} times</p>
                    )}
                    <p>• You have {selectedQuiz.duration} minutes to complete the quiz</p>
                    <p>• Maximum attempts allowed: {selectedQuiz.maxAttempts}</p>
                    {selectedQuiz.negativeMarking > 0 && (
                      <p className="text-red-600">• Negative marking: {selectedQuiz.negativeMarking}x for wrong answers</p>
                    )}
                    {selectedQuiz.showInstantResult && (
                      <p className="text-green-600">• Results will be shown immediately after submission</p>
                    )}
                  </div>
                  
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={agreedToTerms}
                      onChange={(e) => setAgreedToTerms(e.target.checked)}
                      className="w-4 h-4 text-blue-600"
                    />
                    <span className="text-sm">I have read and agree to all the quiz rules and instructions</span>
                  </label>

                  <div className="flex space-x-3 pt-4">
                    <button
                      onClick={() => setShowStartModal(false)}
                      className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={requestPermissions}
                      disabled={!agreedToTerms}
                      className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      I Agree & Continue
                    </button>
                  </div>
                </div>
              )}

              {/* Step 2: Camera/Mic Permissions */}
              {permissionStep === 'permissions' && (
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg">Camera & Microphone Access</h3>
                  <p className="text-gray-600 text-sm">
                    For quiz monitoring and security purposes, we need access to your camera and microphone.
                  </p>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                          📹
                        </div>
                        <span>Camera Access</span>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-sm ${
                        cameraPermission === 'granted' ? 'bg-green-100 text-green-700' :
                        cameraPermission === 'denied' ? 'bg-red-100 text-red-700' :
                        'bg-gray-100 text-gray-600'
                      }`}>
                        {cameraPermission === 'granted' ? 'Allowed' :
                         cameraPermission === 'denied' ? 'Denied' : 'Pending'}
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                          🎤
                        </div>
                        <span>Microphone Access</span>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-sm ${
                        micPermission === 'granted' ? 'bg-green-100 text-green-700' :
                        micPermission === 'denied' ? 'bg-red-100 text-red-700' :
                        'bg-gray-100 text-gray-600'
                      }`}>
                        {micPermission === 'granted' ? 'Allowed' :
                         micPermission === 'denied' ? 'Denied' : 'Pending'}
                      </div>
                    </div>
                  </div>

                  <div className="flex space-x-3 pt-4">
                    <button
                      onClick={() => setShowStartModal(false)}
                      className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    {cameraPermission === 'granted' && micPermission === 'granted' ? (
                      <button
                        onClick={proceedToQuiz}
                        className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center justify-center"
                      >
                        <Play className="w-4 h-4 mr-2" />
                        Start Quiz
                      </button>
                    ) : (
                      <button
                        onClick={requestPermissions}
                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                      >
                        Grant Permissions
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Step 3: Starting Quiz */}
              {permissionStep === 'starting' && (
                <div className="space-y-4 text-center">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                    <Loader className="w-8 h-8 text-blue-600 animate-spin" />
                  </div>
                  <h3 className="font-semibold text-lg">Starting Quiz...</h3>
                  <p className="text-gray-600">Please wait while we prepare your quiz environment.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Filtered Questions Modal */}
      {showQuestionsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Filtered Questions</h2>
                <p className="text-sm text-gray-600 mt-1">
                  Found {filteredQuestions.length} questions for the selected category, subcategory, and subject
                </p>
              </div>
              <button
                onClick={() => setShowQuestionsModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1">
              {filteredQuestions.length === 0 ? (
                <div className="text-center py-12">
                  <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Questions Found</h3>
                  <p className="text-gray-600">No questions match your filter criteria</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredQuestions.map((question, index) => (
                    <div key={question._id || index} className="bg-gray-50 p-4 rounded-lg border">
                      <div className="flex justify-between items-start mb-3">
                        <h3 className="font-medium text-gray-900">Question {index + 1}</h3>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            question.difficulty === 'easy' ? 'bg-green-100 text-green-700' :
                            question.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {question.difficulty || 'Medium'}
                          </span>
                          <span className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded-full">
                            {question.type || 'MCQ'}
                          </span>
                        </div>
                      </div>
                      
                      <p className="text-gray-800 mb-3">{question.question || question.text}</p>
                      
                      {question.options && question.options.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-sm font-medium text-gray-700">Options:</p>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {question.options.map((option, optIndex) => (
                              <div 
                                key={optIndex} 
                                className={`p-2 rounded border text-sm ${
                                  option.isCorrect ? 'bg-green-50 border-green-200 text-green-800' :
                                  'bg-white border-gray-200 text-gray-700'
                                }`}
                              >
                                <span className="font-medium">{String.fromCharCode(65 + optIndex)}.</span> {option.text}
                                {option.isCorrect && <span className="ml-2 text-green-600">✓</span>}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {question.explanation && (
                        <div className="mt-3 p-3 bg-blue-50 rounded border border-blue-200">
                          <p className="text-sm font-medium text-blue-900 mb-1">Explanation:</p>
                          <p className="text-sm text-blue-800">{question.explanation}</p>
                        </div>
                      )}
                      
                      <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
                        <span>Points: {question.points || 1}</span>
                        <span>Category: {question.category?.name || 'N/A'}</span>
                        <span>Subject: {question.subject?.name || 'N/A'}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end">
              <button
                onClick={() => setShowQuestionsModal(false)}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default BrowseQuizzes
