import {
  Award,
  BookOpen,
  CheckCircle,
  ChevronRight,
  Clock,
  Eye,
  FileText,
  History,
  Loader,
  Play,
  Target,
  Timer,
  Trophy,
  Wallet,
  XCircle
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AnswerKeyViewer from '../components/AnswerKeyViewer'
import { useAuth } from '../contexts/AuthContext'

const API_BASE_URL = 'https://a2.onetradebot.com/api';

// Create a simple categories preview component
const CategoriesPreview = () => {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
  const { user } = useAuth()
  
  // Get token from multiple sources for reliability
  const token = user?.accessToken || user?.token || localStorage.getItem('accessToken')

  useEffect(() => {
    const fetchCategories = async () => {
      if (!token) {
        console.log('No token found for categories')
        setLoading(false)
        return
      }
      
      try {
        console.log('Fetching categories for student...')
        
        let response
        let data
        
        // Try multiple endpoints in order
        const endpoints = [
          '/categories/allowed-for-student',
          '/categories/student-allowed',  
          '/categories/list',
          '/categories'
        ]
        
        for (const endpoint of endpoints) {
          try {
            console.log(`Trying endpoint: ${endpoint}`)
            response = await fetch(`${API_BASE_URL}${endpoint}`, {
              headers: { 
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
              }
            })
            
            console.log(`Response status for ${endpoint}:`, response.status)
            
            if (response.ok) {
              data = await response.json()
              console.log(`Success with endpoint ${endpoint}:`, data)
              break
            } else if (response.status === 401) {
              console.log('Token expired, redirecting to login')
              navigate('/login')
              return
            }
          } catch (endpointError) {
            console.log(`Error with endpoint ${endpoint}:`, endpointError)
            continue
          }
        }
        
        if (data) {
          const categoriesArray = Array.isArray(data) ? data : (data.categories || data.data || [])
          setCategories(categoriesArray)
          console.log('Categories set:', categoriesArray.length, 'items')
        } else {
          console.error('All category endpoints failed')
          setCategories([])
        }
      } catch (err) {
        console.error('Error fetching categories:', err)
        setCategories([])
      } finally {
        setLoading(false)
      }
    }
    
    fetchCategories()
  }, [token, navigate])

  if (loading) {
    return (
      <div className="bg-white rounded-xl p-6 card-shadow">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            <div className="h-3 bg-gray-200 rounded"></div>
            <div className="h-3 bg-gray-200 rounded w-5/6"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl p-6 card-shadow">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Available Categories</h3>
        <button 
          onClick={() => navigate('/student-categories')}
          className="text-blue-600 hover:text-blue-700 flex items-center space-x-1 text-sm"
        >
          <span>View All</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
      
      {categories.length === 0 ? (
        <div className="text-center py-4">
          <p className="text-gray-500">No categories available</p>
          <p className="text-xs text-gray-400 mt-1">Check console for debugging info</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {categories.slice(0, 4).map((category) => {
            console.log('Rendering category:', category)
            return (
              <div
                key={category._id || category.id || Math.random()}
                className="p-3 border border-gray-200 rounded-lg hover:border-blue-300 transition-colors cursor-pointer"
                onClick={() => navigate('/student-categories')}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 text-sm">{category.name || 'Unnamed Category'}</h4>
                    {category.description && (
                      <p className="text-xs text-gray-600 mt-1 truncate">{category.description}</p>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

const UserDashboard = () => {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [selectedQuiz, setSelectedQuiz] = useState(null)
  const [loading, setLoading] = useState(true)
  const [profileData, setProfileData] = useState(null)
  const [exams, setExams] = useState([])
  const [examHistory, setExamHistory] = useState([])
  const [answerKeys, setAnswerKeys] = useState({})
  const [walletBalance, setWalletBalance] = useState(0)
  const [showAnswerKeyModal, setShowAnswerKeyModal] = useState(false)
  const [selectedExam, setSelectedExam] = useState(null)
  const [userStats, setUserStats] = useState([
    { title: 'Quizzes Completed', value: '0', change: 'Loading...', color: 'bg-blue-500', icon: BookOpen },
    { title: 'Average Score', value: '0%', change: 'Loading...', color: 'bg-green-500', icon: Target },
    { title: 'Best Rank', value: '-', change: 'Loading...', color: 'bg-purple-500', icon: Trophy },
    { title: 'Reward Points', value: '0', change: 'Loading...', color: 'bg-orange-500', icon: Wallet }
  ])

  // Get token from multiple sources for reliability
  const token = user?.accessToken || user?.token || localStorage.getItem('accessToken')
  
  console.log('UserDashboard - User:', user)
  console.log('UserDashboard - Token available:', !!token)

  // Fetch all dashboard data
  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!token) {
        console.log('No token found, redirecting to login')
        navigate('/login')
        return
      }

      try {
        setLoading(true)
        console.log('Starting dashboard data fetch...')

        // Fetch profile
        const profileRes = await fetch(`${API_BASE_URL}/auth/profile`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        if (profileRes.ok) {
          const profile = await profileRes.json()
          console.log('Profile fetched successfully:', profile?.name || profile?.email)
          setProfileData(profile)
        } else {
          console.error('Failed to fetch profile:', profileRes.status)
        }

        // Fetch published exams
        const examsRes = await fetch(`${API_BASE_URL}/exams/list`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        if (examsRes.ok) {
          const allExams = await examsRes.json()
          console.log('Fetched exams:', allExams)
          setExams(allExams)
        } else {
          console.error('Failed to fetch exams:', examsRes.status)
        }

        // Fetch exam history
        const historyRes = await fetch(`${API_BASE_URL}/exam/history`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        if (historyRes.ok) {
          const history = await historyRes.json()
          console.log('Fetched exam history:', history)
          setExamHistory(history)
          
          // Fetch answer keys for attempted exams
          const submittedExams = history.filter(h => h.status === 'submitted')
          const answerKeyPromises = submittedExams.map(async (attempt) => {
            try {
              const examId = attempt.exam?._id || attempt.exam
              const res = await fetch(`${API_BASE_URL}/answer-key/${examId}`, {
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

        // Fetch wallet balance
        const walletRes = await fetch(`${API_BASE_URL}/wallet/balance`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        if (walletRes.ok) {
          const walletData = await walletRes.json()
          setWalletBalance(walletData.balance || 0)
        }

      } catch (err) {
        console.error('Error fetching dashboard data:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [token, navigate])

  // Calculate stats from exam history
  useEffect(() => {
    const completedExams = examHistory.filter(h => h.status === 'submitted')
    const totalAttempts = completedExams.length

    // Calculate average score from completed exams
    const totalScore = completedExams.reduce((sum, exam) => sum + (exam.score || 0), 0)
    const avgScore = totalAttempts > 0 ? (totalScore / totalAttempts).toFixed(1) : 0

    setUserStats([
      { 
        title: 'Quizzes Completed', 
        value: totalAttempts.toString(), 
        change: `${examHistory.length} total attempts`, 
        color: 'bg-blue-500', 
        icon: BookOpen 
      },
      { 
        title: 'Average Score', 
        value: `${avgScore}%`, 
        change: totalAttempts > 0 ? 'From completed exams' : 'No exams completed', 
        color: 'bg-green-500', 
        icon: Target 
      },
      { 
        title: 'Total Attempts', 
        value: examHistory.length.toString(), 
        change: `${completedExams.length} completed`, 
        color: 'bg-purple-500', 
        icon: Trophy 
      },
      { 
        title: 'Reward Points', 
        value: walletBalance.toString(), 
        change: 'Available balance', 
        color: 'bg-orange-500', 
        icon: Wallet 
      }
    ])
  }, [examHistory, walletBalance])

  const handleStartExam = async (exam) => {
    try {
      // Check if exam is already attempted
      const statusRes = await fetch(`${API_BASE_URL}/exam/status/${exam._id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      
      if (statusRes.ok) {
        const attempt = await statusRes.json()
        if (attempt && attempt.status === 'started') {
          // Resume exam
          navigate(`/take-quiz/${exam._id}`)
          return
        }
      }

      // Start new exam
      const startRes = await fetch(`${API_BASE_URL}/exam/start/${exam._id}`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (startRes.ok) {
        navigate(`/take-quiz/${exam._id}`)
      } else {
        alert('Failed to start exam')
      }
    } catch (err) {
      console.error('Error starting exam:', err)
      alert('Error starting exam')
    }
  }

  const handleViewAnswerKey = (exam) => {
    setSelectedExam(exam)
    setShowAnswerKeyModal(true)
  }

  const QuizModal = ({ quiz, onClose, onStart }) => {
    if (!quiz) return null

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl max-w-lg w-full">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-gray-900">{quiz.title}</h3>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                <XCircle className="w-6 h-6" />
              </button>
            </div>
          </div>
          
          <div className="p-6 space-y-4">
            <p className="text-gray-600">{quiz.description || 'No description available'}</p>
            
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Subject:</span>
                <span className="font-medium">{quiz.subject?.name || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Questions:</span>
                <span className="font-medium">{quiz.questions?.length || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Duration:</span>
                <span className="font-medium">{quiz.duration || 0} min</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Fee:</span>
                <span className="font-medium">₹{quiz.fee || 0}</span>
              </div>
            </div>

            <div className="flex space-x-3 pt-4">
              <button 
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={() => onStart(quiz)}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
              >
                <Play className="w-4 h-4" />
                <span>Start Exam</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader className="w-10 h-10 animate-spin text-blue-600" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className=" rounded-xl p-6 text-black">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Welcome back, {profileData?.name || 'Student'}!</h1>
            <p className="text-black mt-1">Ready to take on new challenges and improve your scores?</p>
          </div>
          <div className="hidden md:flex items-center space-x-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-black">{examHistory.length}</div>
              <div className="text-xs text-black">Total Attempts</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-black">{walletBalance}</div>
              <div className="text-xs text-black">Total Points</div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {userStats.map((stat, index) => {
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

      {/* Categories Preview */}
      <CategoriesPreview />

      {/* Available Quizzes */}
      <div className="bg-white rounded-xl p-6 card-shadow">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Available Exams</h2>
          <button 
            onClick={() => navigate('/browse-quizzes')}
            className="text-blue-600 hover:text-blue-700 flex items-center space-x-1"
          >
            <span>View All</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {exams.length === 0 ? (
          <div className="text-center py-12">
            <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No exams available</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {exams.slice(0, 4).map((exam) => {
              // Check if student has submitted this exam
              const hasSubmitted = examHistory.some(
                attempt => {
                  const attemptExamId = attempt.exam?._id || attempt.exam;
                  const isMatch = attemptExamId === exam._id;
                  const isSubmitted = attempt.status === 'submitted';
                  console.log(`Checking exam ${exam.title}: attemptExamId=${attemptExamId}, examId=${exam._id}, isMatch=${isMatch}, status=${attempt.status}, isSubmitted=${isSubmitted}`);
                  return isMatch && isSubmitted;
                }
              );

              console.log(`Exam ${exam.title} hasSubmitted:`, hasSubmitted);

              return (
              <div key={exam._id} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-medium text-gray-900">{exam.title}</h3>
                    <p className="text-sm text-gray-600">{exam.subject?.name || 'General'}</p>
                  </div>
                  <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    {exam.status || 'Published'}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3 text-xs text-gray-600 mb-4">
                  <div className="flex items-center space-x-1">
                    <BookOpen className="w-3 h-3" />
                    <span>{exam.questions?.length || 0} Qs</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Timer className="w-3 h-3" />
                    <span>{exam.duration || 0}m</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Award className="w-3 h-3" />
                    <span>₹{exam.fee || 0}</span>
                  </div>
                </div>

                <div className="flex space-x-2">
                  {hasSubmitted ? (
                    <button 
                      disabled
                      className="flex-1 px-3 py-2 bg-gray-400 text-white rounded-lg cursor-not-allowed text-sm flex items-center justify-center space-x-1"
                    >
                      <CheckCircle className="w-4 h-4" />
                      <span>Already Attempted</span>
                    </button>
                  ) : (
                    <button 
                      onClick={() => setSelectedQuiz(exam)}
                      className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm flex items-center justify-center space-x-1"
                    >
                      <Play className="w-4 h-4" />
                      <span>Start Exam</span>
                    </button>
                  )}
                  <button 
                    onClick={() => navigate(`/exam-details/${exam._id}`)}
                    className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <Eye className="w-4 h-4 text-gray-600" />
                  </button>
                </div>
              </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Performance Charts - Hidden for now as we don't have detailed analytics data */}
      {/*
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 card-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Performance Trends</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="score" stroke="#3B82F6" strokeWidth={3} name="Average Score" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 card-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Subject Performance</h3>
          <div className="space-y-4">
            {subjectPerformance.map((subject, index) => (
              <div key={index}>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700">{subject.subject}</span>
                  <span className="text-sm font-semibold" style={{ color: subject.color }}>{subject.score}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="h-2 rounded-full transition-all duration-500"
                    style={{ 
                      width: `${subject.score}%`,
                      backgroundColor: subject.color 
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      */}

      {/* Recent Results */}
      <div className="bg-white rounded-xl p-6 card-shadow">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Recent Exam Attempts</h2>
          <button 
            onClick={() => navigate('/exam-history')}
            className="text-blue-600 hover:text-blue-700 flex items-center space-x-1"
          >
            <span>View All</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {examHistory.length === 0 ? (
          <div className="text-center py-12">
            <History className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No exam attempts yet</p>
            <p className="text-sm text-gray-400 mt-2">Start taking exams to see your history</p>
          </div>
        ) : (
          <div className="space-y-3">
            {examHistory.slice(0, 4).map((attempt, index) => {
              const examId = attempt.exam?._id || attempt.exam
              const answerKey = answerKeys[examId]
              
              return (
                <div key={index} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex items-center space-x-3 flex-1">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      attempt.status === 'submitted' ? 'bg-green-100' : 'bg-blue-100'
                    }`}>
                      {attempt.status === 'submitted' ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : (
                        <Clock className="w-5 h-5 text-blue-600" />
                      )}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{attempt.exam?.title || 'Exam'}</h4>
                      <p className="text-sm text-gray-600">
                        {attempt.status === 'submitted' 
                          ? `Submitted on ${new Date(attempt.submittedAt || attempt.updatedAt).toLocaleDateString()}`
                          : 'In Progress'}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <div className="text-right">
                      <div className={`text-lg font-bold ${
                        attempt.status === 'submitted' ? 'text-green-600' : 'text-blue-600'
                      }`}>
                        {attempt.status === 'submitted' ? 'Done' : 'Active'}
                      </div>
                      <div className="text-sm text-gray-500">
                        {attempt.answers?.length || 0} answered
                      </div>
                    </div>
                    
                    {/* Answer Key Button */}
                    {attempt.status === 'submitted' && answerKey && (
                      <div>
                        {answerKey.notYetPublished ? (
                          <div className="text-xs text-gray-500 text-center">
                            <FileText className="w-4 h-4 mx-auto mb-1 text-gray-400" />
                            <div>Available Later</div>
                          </div>
                        ) : answerKey.data ? (
                          <button
                            onClick={() => handleViewAnswerKey(attempt.exam)}
                            className="px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm flex items-center space-x-1"
                          >
                            <Eye className="w-4 h-4" />
                            <span>Answer Key</span>
                          </button>
                        ) : null}
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Quiz Modal */}
      {selectedQuiz && (
        <QuizModal 
          quiz={selectedQuiz} 
          onClose={() => setSelectedQuiz(null)}
          onStart={(exam) => {
            setSelectedQuiz(null)
            handleStartExam(exam)
          }}
        />
      )}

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

export default UserDashboard