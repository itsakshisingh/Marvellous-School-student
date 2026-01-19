import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  Search, 
  Filter, 
  Play, 
  Eye, 
  Clock, 
  BookOpen, 
  Award, 
  Star,
  Users,
  ChevronDown,
  Timer,
  Target,
  CheckCircle,
  AlertCircle,
  Loader
} from 'lucide-react'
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
  
  const [quizzes, setQuizzes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  
  const [attemptingQuiz, setAttemptingQuiz] = useState(null)
  const [userAttempts, setUserAttempts] = useState({}) // examId → boolean (has attempted)
  const [examHistory, setExamHistory] = useState([]) // Store full exam history

  // Fetch exams + user's attempt status
  useEffect(() => {
    const fetchExamsAndAttempts = async () => {
      try {
        setLoading(true)
        setError(null)

        const token = localStorage.getItem('accessToken')
        
        if (!token) {
          setError('Please login to browse quizzes')
          setLoading(false)
          return
        }

        // 1. Fetch all published exams
        const examsRes = await fetch(`${API_BASE_URL}/exams/list`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        })

        if (examsRes.status === 401) {
          localStorage.clear()
          setError('Session expired. Please login again.')
          setTimeout(() => navigate('/login'), 1800)
          return
        }

        if (!examsRes.ok) throw new Error('Failed to fetch exams')

        const examsData = await examsRes.json()

        // 2. Fetch user's exam history
        let attemptsMap = {}
        try {
          const historyRes = await fetch(`${API_BASE_URL}/exam/history`, {
            headers: { 'Authorization': `Bearer ${token}` }
          })
          
          if (historyRes.ok) {
            const history = await historyRes.json()
            console.log('Exam history:', history)
            setExamHistory(history)
            
            // Build map of submitted exams
            attemptsMap = history
              .filter(attempt => attempt.status === 'submitted')
              .reduce((acc, attempt) => {
                const examId = attempt.exam?._id || attempt.exam
                acc[examId] = true
                return acc
              }, {})
            
            console.log('Attempts map:', attemptsMap)
          }
        } catch (e) {
          console.warn("Could not fetch exam history:", e)
        }

        // Transform data
        const now = new Date()
        const transformed = examsData
          .filter(exam => exam.isPublished)
          .map(exam => {
            const startTime = exam.startTime ? new Date(exam.startTime) : null
            const endTime = exam.endTime ? new Date(exam.endTime) : null

            let status = 'available'
            if (startTime && startTime > now) status = 'upcoming'
            else if (endTime && endTime < now) status = 'completed'
            else if (startTime && endTime && startTime <= now && now <= endTime) status = 'ongoing'

            const hasAttempted = !!attemptsMap[exam._id]

            return {
              id: exam._id,
              title: exam.title || 'Untitled Exam',
              subject: exam.subject?.name || 'General',
              subjectId: exam.subject?._id,
              difficulty: exam.difficulty || 'Medium',
              questions: exam.questions?.length || 0,
              duration: exam.duration || 30,
              points: exam.points || 100,
              participants: exam.participants || 0,
              rating: exam.rating || 4.5,
              description: exam.description || `Test your knowledge in ${exam.subject?.name || 'this subject'}`,
              instructor: exam.createdBy?.name || 'Instructor',
              createdById: exam.createdBy?._id || exam.createdBy,
              category: exam.category?.name || 'General',
              categoryId: exam.category?._id,
              tags: exam.tags || (exam.subject?.name ? [exam.subject.name] : ['General']),
              status,
              dbStatus: exam.status,
              isPublished: exam.isPublished,
              fee: exam.fee || 0,
              negativeMarking: exam.negativeMarking || 0,
              startTime: exam.startTime,
              endTime: exam.endTime,
              createdAt: exam.createdAt,
              hasAttempted // ← very important field
            }
          })

        setQuizzes(transformed)
        setUserAttempts(attemptsMap)
      } catch (err) {
        console.error('Error:', err)
        setError(err.message || 'Failed to load quizzes')
        setQuizzes([])
      } finally {
        setLoading(false)
      }
    }

    fetchExamsAndAttempts()
  }, [navigate])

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

    } catch (err) {
      console.error('Start exam error:', err)
      alert('Something went wrong. Please check if backend server is running.')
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
            <span>{quiz.points} pts</span>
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

        {/* Schedule */}
        {quiz.startTime && (
          <div className="text-xs mb-4 p-3 bg-amber-50 rounded-lg border border-amber-100">
            <p className="text-gray-600 mb-1 font-semibold">Scheduled:</p>
            <p className="text-amber-700 font-medium">
              {new Date(quiz.startTime).toLocaleString([], {
                dateStyle: 'medium',
                timeStyle: 'short'
              })}
            </p>
          </div>
        )}

        <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
          <div className="flex items-center space-x-1">
            <Users className="w-3 h-3" />
            <span>{quiz.participants} participants</span>
          </div>
          <span className="px-2 py-1 bg-gray-100 rounded-full">{quiz.category}</span>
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
            onClick={() => handleStartExam(quiz.id)}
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
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Browse Quizzes</h1>
        <p className="text-gray-600 mt-1">Discover and take quizzes from various subjects</p>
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
              <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium">No quizzes found</h3>
              <p className="text-gray-600">Try changing your filters</p>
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
    </div>
  )
}

// Keep your QuizModal component (I didn't change it much - just minor cleanup)
// You can paste your original QuizModal here...

export default BrowseQuizzes






// import { useState, useEffect } from 'react'
// import { useNavigate } from 'react-router-dom'
// import { 
//   Search, 
//   Filter, 
//   Play, 
//   Eye, 
//   Clock, 
//   BookOpen, 
//   Award, 
//   Star,
//   Users,
//   ChevronDown,
//   Timer,
//   Target,
//   CheckCircle,
//   AlertCircle,
//   Loader
// } from 'lucide-react'
// import { useAuth } from '../contexts/AuthContext'

// const API_BASE_URL = 'http://localhost:5000/api'

// const BrowseQuizzes = () => {
//   const { user, loading: authLoading } = useAuth()
//   const navigate = useNavigate()
//   const [searchTerm, setSearchTerm] = useState('')
//   const [categoryFilter, setCategoryFilter] = useState('all')
//   const [difficultyFilter, setDifficultyFilter] = useState('all')
//   const [sortBy, setSortBy] = useState('newest')
//   const [selectedQuiz, setSelectedQuiz] = useState(null)
//   const [showModal, setShowModal] = useState(false)
//   const [quizzes, setQuizzes] = useState([])
//   const [loading, setLoading] = useState(true)
//   const [error, setError] = useState(null)
//   const [attemptingQuiz, setAttemptingQuiz] = useState(null)

//   // Fetch exams from API
//   useEffect(() => {
//     const fetchExams = async () => {
//       try {
//         setLoading(true)
//         setError(null)

//         // Get token directly from localStorage
//         const token = localStorage.getItem('accessToken')
        
//         console.log('Token from localStorage:', token ? 'Found' : 'Not found')

//         if (!token) {
//           setError('Please login to browse quizzes')
//           setLoading(false)
//           return
//         }

//         console.log('Making API call to fetch exams...')
//         const response = await fetch(`${API_BASE_URL}/exams/list`, {
//           method: 'GET',
//           headers: {
//             'Authorization': `Bearer ${token}`,
//             'Content-Type': 'application/json'
//           }
//         })

//         console.log('API Response Status:', response.status)

//         if (response.status === 401) {
//           // Token expired - clear storage and ask to login
//           localStorage.clear()
//           setError('Your session has expired. Please login again.')
//           setLoading(false)
//           setTimeout(() => {
//             window.location.href = '/login'
//           }, 2000)
//           return
//         }

//         if (!response.ok) {
//           const errorText = await response.text()
//           console.error('API Error Response:', errorText)
//           throw new Error(`Failed to fetch exams: ${response.status}`)
//         }

//         const data = await response.json()
//         console.log('Exams Data received:', data) // Debug
        
//         if (!Array.isArray(data)) {
//           throw new Error('Invalid response format from API')
//         }

//         // Transform API data to match UI format
//         const transformedQuizzes = data
//           .filter(exam => exam.isPublished) // Only show published exams
//           .map(exam => {
//             // Determine if exam is upcoming, ongoing, or past
//             const now = new Date()
//             const startTime = exam.startTime ? new Date(exam.startTime) : null
//             const endTime = exam.endTime ? new Date(exam.endTime) : null
            
//             let examStatus = 'available'
//             if (startTime && startTime > now) {
//               examStatus = 'upcoming'
//             } else if (startTime && endTime && startTime <= now && now <= endTime) {
//               examStatus = 'ongoing'
//             } else if (endTime && endTime < now) {
//               examStatus = 'completed'
//             }

//             return {
//               id: exam._id,
//               title: exam.title || 'Untitled Exam',
//               subject: exam.subject?.name || 'General',
//               subjectId: exam.subject?._id,
//               // Don't show difficulty if not in API
//               difficulty: exam.difficulty || 'Medium',
//               questions: exam.questions?.length || 0,
//               duration: exam.duration || 30,
//               points: exam.points || 100,
//               participants: exam.participants || 0,
//               rating: exam.rating || 4.5,
//               description: exam.description || `Test your knowledge in ${exam.subject?.name || 'this subject'}`,
//               // Display Instructor - if createdBy is object show name, else show "Instructor"
//               instructor: typeof exam.createdBy === 'object' ? (exam.createdBy?.name || 'Instructor') : 'Instructor',
//               createdById: typeof exam.createdBy === 'object' ? exam.createdBy._id : exam.createdBy,
//               // Category - handle null properly
//               category: exam.category?.name || 'General',
//               categoryId: exam.category?._id,
//               tags: exam.tags || (exam.subject?.name ? [exam.subject.name] : ['General']),
//               status: examStatus,
//               dbStatus: exam.status,
//               isPublished: exam.isPublished,
//               fee: exam.fee || 0,
//               negativeMarking: exam.negativeMarking || 0,
//               startTime: exam.startTime,
//               endTime: exam.endTime,
//               createdAt: exam.createdAt
//             }
//           })

//         console.log('Transformed quizzes:', transformedQuizzes)
//         setQuizzes(transformedQuizzes)
//       } catch (err) {
//         console.error('Error fetching exams:', err)
//         setError(err.message || 'Failed to load quizzes. Please try again later.')
//         setQuizzes([])
//       } finally {
//         setLoading(false)
//       }
//     }

//     fetchExams()
//   }, []) // Run once on mount

//   // Function to start exam and navigate to quiz page
//   const handleStartExam = async (examId) => {
//     try {
//       setAttemptingQuiz(examId)
//       const token = localStorage.getItem('accessToken')

//       if (!token) {
//         alert('Please login to attempt the quiz')
//         setAttemptingQuiz(null)
//         return
//       }

//       // Call start exam API
//       const response = await fetch(`${API_BASE_URL}/exam/start/${examId}`, {
//         method: 'POST',
//         headers: {
//           'Authorization': `Bearer ${token}`,
//           'Content-Type': 'application/json'
//         }
//       })

//       if (!response.ok) {
//         const errorData = await response.json().catch(() => ({ message: 'Server error' }))
//         console.error('Backend error:', errorData)
        
//         // Show user-friendly message for specific errors
//         if (errorData.examEnded) {
//           alert('❌ This exam has ended. You can no longer attempt it.')
//         } else if (errorData.examNotStarted) {
//           alert('⏰ This exam hasn\'t started yet. Please wait for the scheduled time.')
//         } else {
//           alert(errorData.message || 'Failed to start quiz. Please try again.')
//         }
        
//         setAttemptingQuiz(null)
//         return
//       }

//       const data = await response.json()
//       console.log('Exam started:', data)

//       // Navigate to quiz page
//       navigate(`/take-quiz/${examId}`)
      
//     } catch (err) {
//       console.error('Error starting exam:', err)
//       alert('Failed to start quiz. Please try again.')
//       setAttemptingQuiz(null)
//     }
//   }

//   const categories = [
//     'Academic', 'Science', 'Language', 'Social Studies', 'Technology', 'Arts'
//   ]

//   const getDifficultyColor = (difficulty) => {
//     switch (difficulty) {
//       case 'Easy': return 'bg-green-100 text-green-800'
//       case 'Medium': return 'bg-yellow-100 text-yellow-800'
//       case 'Hard': return 'bg-red-100 text-red-800'
//       default: return 'bg-gray-100 text-gray-800'
//     }
//   }

//   const getRatingStars = (rating) => {
//     return Array.from({ length: 5 }, (_, index) => (
//       <Star 
//         key={index} 
//         className={`w-4 h-4 ${index < Math.floor(rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} 
//       />
//     ))
//   }

//   // Use only API data - no fallback to mock
//   const filteredAndSortedQuizzes = quizzes.filter(quiz => {
//     const matchesSearch = quiz.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
//                          quiz.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
//                          quiz.instructor.toLowerCase().includes(searchTerm.toLowerCase())
//     const matchesCategory = categoryFilter === 'all' || quiz.category.toLowerCase() === categoryFilter.toLowerCase()
//     const matchesDifficulty = difficultyFilter === 'all' || quiz.difficulty.toLowerCase() === difficultyFilter.toLowerCase()
//     return matchesSearch && matchesCategory && matchesDifficulty
//   }).sort((a, b) => {
//     switch (sortBy) {
//       case 'newest': return new Date(b.createdAt) - new Date(a.createdAt)
//       case 'popular': return b.participants - a.participants
//       case 'rating': return b.rating - a.rating
//       case 'difficulty': 
//         const difficultyOrder = { 'Easy': 1, 'Medium': 2, 'Hard': 3 }
//         return difficultyOrder[a.difficulty] - difficultyOrder[b.difficulty]
//       default: return 0
//     }
//   })

//   const QuizModal = ({ quiz, onClose }) => {
//     if (!quiz) return null

//     return (
//       <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
//         <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
//           <div className="p-6 border-b border-gray-200">
//             <div className="flex items-center justify-between">
//               <h3 className="text-xl font-semibold text-gray-900">{quiz.title}</h3>
//               <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
//                 ×
//               </button>
//             </div>
//           </div>
          
//           <div className="p-6 space-y-6">
//             <div className="flex items-center space-x-4">
//               <div className="flex items-center space-x-1">
//                 {getRatingStars(quiz.rating)}
//                 <span className="text-sm text-gray-600 ml-1">({quiz.rating})</span>
//               </div>
//               <span className="text-sm text-gray-600">{quiz.participants} participants</span>
//             </div>

//             <p className="text-gray-600">{quiz.description}</p>

//             <div className="grid grid-cols-2 gap-4">
//               <div>
//                 <label className="text-sm font-medium text-gray-600">Subject</label>
//                 <p className="text-gray-900">{quiz.subject}</p>
//               </div>
//               <div>
//                 <label className="text-sm font-medium text-gray-600">Instructor</label>
//                 <p className="text-gray-900">{quiz.instructor}</p>
//               </div>
//               <div>
//                 <label className="text-sm font-medium text-gray-600">Questions</label>
//                 <p className="text-gray-900">{quiz.questions} questions</p>
//               </div>
//               <div>
//                 <label className="text-sm font-medium text-gray-600">Duration</label>
//                 <p className="text-gray-900">{quiz.duration} minutes</p>
//               </div>
//             </div>

//             {/* Fee and Negative Marking in Modal */}
//             <div className="grid grid-cols-2 gap-4 p-4 bg-blue-50 rounded-lg border border-blue-100">
//               <div>
//                 <label className="text-sm font-medium text-blue-900">Exam Fee</label>
//                 <p className="text-lg font-semibold text-blue-700">
//                   {quiz.fee > 0 ? `₹${quiz.fee}` : 'Free'}
//                 </p>
//               </div>
//               <div>
//                 <label className="text-sm font-medium text-blue-900">Negative Marking</label>
//                 <p className="text-lg font-semibold text-blue-700">{quiz.negativeMarking}x per wrong</p>
//               </div>
//             </div>

//             {/* Exam Schedule in Modal */}
//             {quiz.startTime && (
//               <div className="p-4 bg-amber-50 rounded-lg border border-amber-100">
//                 <label className="text-sm font-medium text-amber-900 block mb-2">Exam Schedule</label>
//                 <div className="grid grid-cols-2 gap-2">
//                   <div>
//                     <p className="text-xs text-amber-700">Start Time</p>
//                     <p className="font-semibold text-amber-900">
//                       {new Date(quiz.startTime).toLocaleDateString()} {new Date(quiz.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
//                     </p>
//                   </div>
//                   {quiz.endTime && (
//                     <div>
//                       <p className="text-xs text-amber-700">End Time</p>
//                       <p className="font-semibold text-amber-900">
//                         {new Date(quiz.endTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
//                       </p>
//                     </div>
//                   )}
//                 </div>
//               </div>
//             )}

//             <div>
//               <label className="text-sm font-medium text-gray-600 mb-2 block">Topics Covered</label>
//               <div className="flex flex-wrap gap-2">
//                 {quiz.tags.map((tag, index) => (
//                   <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
//                     {tag}
//                   </span>
//                 ))}
//               </div>
//             </div>

//             <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
//               <div className="flex items-center space-x-2">
//                 <Award className="w-5 h-5 text-yellow-600" />
//                 <span className="font-medium">Reward Points: {quiz.points}</span>
//               </div>
//               <div className="text-right">
//                 <div className="text-sm text-gray-600">Category</div>
//                 <div className="font-medium">{quiz.category}</div>
//               </div>
//             </div>

//             <div className="flex space-x-3">
//               <button 
//                 onClick={onClose}
//                 className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
//               >
//                 Close
//               </button>
//               {quiz.status === 'completed' ? (
//                 <button className="flex-1 px-4 py-2 bg-gray-400 text-white rounded-lg cursor-not-allowed">
//                   Already Completed
//                 </button>
//               ) : (
//                 <button className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2">
//                   <Play className="w-4 h-4" />
//                   <span>Start Quiz</span>
//                 </button>
//               )}
//             </div>
//           </div>
//         </div>
//       </div>
//     )
//   }

//   return (
//     <div className="space-y-6">
//       {/* Header */}
//       <div>
//         <h1 className="text-2xl font-bold text-gray-900">Browse Quizzes</h1>
//         <p className="text-gray-600 mt-1">Discover and take quizzes from various subjects and difficulty levels</p>
//       </div>

//       {/* Filters */}
//       <div className="bg-white rounded-xl p-6 card-shadow">
//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
//           <div className="relative">
//             <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
//             <input
//               type="text"
//               placeholder="Search quizzes..."
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//               className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
//             />
//           </div>

//           <select
//             value={categoryFilter}
//             onChange={(e) => setCategoryFilter(e.target.value)}
//             className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
//           >
//             <option value="all">All Categories</option>
//             {categories.map(category => (
//               <option key={category} value={category}>{category}</option>
//             ))}
//           </select>

//           <select
//             value={difficultyFilter}
//             onChange={(e) => setDifficultyFilter(e.target.value)}
//             className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
//           >
//             <option value="all">All Difficulties</option>
//             <option value="easy">Easy</option>
//             <option value="medium">Medium</option>
//             <option value="hard">Hard</option>
//           </select>

//           <select
//             value={sortBy}
//             onChange={(e) => setSortBy(e.target.value)}
//             className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
//           >
//             <option value="newest">Newest</option>
//             <option value="popular">Most Popular</option>
//             <option value="rating">Highest Rated</option>
//             <option value="difficulty">By Difficulty</option>
//           </select>
//         </div>

//         <div className="mt-4 text-sm text-gray-600">
//           Found {filteredAndSortedQuizzes.length} quiz{filteredAndSortedQuizzes.length !== 1 ? 'es' : ''}
//         </div>
//       </div>

//       {/* Error State */}
//       {error && (
//         <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start space-x-3">
//           <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
//           <div>
//             <h3 className="font-semibold text-red-900">Error Loading Quizzes</h3>
//             <p className="text-sm text-red-800 mt-1">{error}</p>
//           </div>
//         </div>
//       )}

//       {/* Loading State */}
//       {loading && (
//         <div className="flex items-center justify-center py-12">
//           <Loader className="w-8 h-8 text-blue-600 animate-spin" />
//           <span className="ml-3 text-gray-600">Loading quizzes...</span>
//         </div>
//       )}

//       {/* Content */}
//       {!loading && (
//         <>
//       {/* Quiz Grid */}
//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
//         {filteredAndSortedQuizzes.map((quiz) => (
//           <div key={quiz.id} className="bg-white rounded-xl p-6 card-shadow hover:card-shadow-lg transition-all duration-200">
//             <div className="mb-4">
//               <h3 className="font-semibold text-gray-900 mb-1">{quiz.title}</h3>
//               <p className="text-sm text-gray-600">{quiz.subject}</p>
//               <p className="text-xs text-gray-500 mt-1">by {quiz.instructor}</p>
//             </div>

//             <div className="flex items-center space-x-1 mb-3">
//               {getRatingStars(quiz.rating)}
//               <span className="text-sm text-gray-600 ml-1">({quiz.rating})</span>
//             </div>

//             <p className="text-sm text-gray-600 mb-4 line-clamp-2">{quiz.description}</p>

//             <div className="grid grid-cols-3 gap-3 text-xs text-gray-600 mb-4">
//               <div className="flex items-center space-x-1">
//                 <BookOpen className="w-3 h-3" />
//                 <span>{quiz.questions} Qs</span>
//               </div>
//               <div className="flex items-center space-x-1">
//                 <Clock className="w-3 h-3" />
//                 <span>{quiz.duration}m</span>
//               </div>
//               <div className="flex items-center space-x-1">
//                 <Award className="w-3 h-3" />
//                 <span>{quiz.points} pts</span>
//               </div>
//             </div>

//             {/* Fee and Negative Marking Info */}
//             <div className="grid grid-cols-2 gap-2 text-xs mb-4 p-3 bg-blue-50 rounded-lg border border-blue-100">
//               <div>
//                 <span className="text-gray-600">Fee:</span>
//                 <p className="font-semibold text-blue-700">
//                   {quiz.fee > 0 ? `₹${quiz.fee}` : 'Free'}
//                 </p>
//               </div>
//               <div>
//                 <span className="text-gray-600">Negative Mark:</span>
//                 <p className="font-semibold text-blue-700">{quiz.negativeMarking}x</p>
//               </div>
//             </div>

//             {/* Exam Timing */}
//             {quiz.startTime && (
//               <div className="text-xs mb-4 p-3 bg-amber-50 rounded-lg border border-amber-100">
//                 <p className="text-gray-600 mb-1">
//                   <span className="font-semibold">Scheduled:</span>
//                 </p>
//                 <p className="text-amber-700 font-medium">
//                   {new Date(quiz.startTime).toLocaleDateString()} at {new Date(quiz.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
//                 </p>
//               </div>
//             )}

//             <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
//               <div className="flex items-center space-x-1">
//                 <Users className="w-3 h-3" />
//                 <span>{quiz.participants} participants</span>
//               </div>
//               <span className="px-2 py-1 bg-gray-100 rounded-full">{quiz.category}</span>
//             </div>

//             <div className="flex space-x-2">
//               <button
//                 onClick={() => {setSelectedQuiz(quiz); setShowModal(true)}}
//                 className="flex-1 flex items-center justify-center px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
//               >
//                 <Eye className="w-4 h-4 mr-1" />
//                 <span>Preview</span>
//               </button>
              
//               {quiz.status === 'completed' ? (
//                 <button className="flex-1 flex items-center justify-center px-3 py-2 bg-green-100 text-green-700 rounded-lg">
//                   <CheckCircle className="w-4 h-4 mr-1" />
//                   <span>Completed</span>
//                 </button>
//               ) : quiz.status === 'upcoming' ? (
//                 <button className="flex-1 flex items-center justify-center px-3 py-2 bg-amber-100 text-amber-700 rounded-lg cursor-not-allowed">
//                   <Clock className="w-4 h-4 mr-1" />
//                   <span>Upcoming</span>
//                 </button>
//               ) : quiz.status === 'ongoing' ? (
//                 <button 
//                   onClick={() => handleStartExam(quiz.id)}
//                   disabled={attemptingQuiz === quiz.id}
//                   className="flex-1 flex items-center justify-center px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
//                 >
//                   {attemptingQuiz === quiz.id ? (
//                     <><Loader className="w-4 h-4 mr-1 animate-spin" /><span>Starting...</span></>
//                   ) : (
//                     <><Play className="w-4 h-4 mr-1" /><span>Attempt Now</span></>
//                   )}
//                 </button>
//               ) : (
//                 <button 
//                   onClick={() => handleStartExam(quiz.id)}
//                   disabled={attemptingQuiz === quiz.id}
//                   className="flex-1 flex items-center justify-center px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
//                 >
//                   {attemptingQuiz === quiz.id ? (
//                     <><Loader className="w-4 h-4 mr-1 animate-spin" /><span>Starting...</span></>
//                   ) : (
//                     <><Play className="w-4 h-4 mr-1" /><span>Start</span></>
//                   )}
//                 </button>
//               )}
//             </div>
//           </div>
//         ))}
//       </div>

//       {/* Empty State */}
//       {filteredAndSortedQuizzes.length === 0 && !loading && (
//         <div className="text-center py-12">
//           <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
//           <h3 className="text-lg font-medium text-gray-900 mb-2">No quizzes found</h3>
//           <p className="text-gray-600">Try adjusting your search filters</p>
//         </div>
//       )}
//         </>
//       )}

//       {/* Quiz Details Modal */}
//       {showModal && (
//         <QuizModal 
//           quiz={selectedQuiz} 
//           onClose={() => {setShowModal(false); setSelectedQuiz(null)}} 
//         />
//       )}
//     </div>
//   )
// }

// export default BrowseQuizzes