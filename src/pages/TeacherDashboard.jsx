import {
  AlertCircle,
  Award,
  BookOpen,
  Calendar,
  Clock,
  Eye,
  FileText,
  Plus,
  RefreshCw,
  TrendingUp,
  Upload,
  Users
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Area, AreaChart, CartesianGrid, Cell, Line, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useAuth } from '../contexts/AuthContext'

const TeacherDashboard = () => {
  const navigate = useNavigate()
  const { user } = useAuth()
  
  // State for dynamic data
  const [stats, setStats] = useState([])
  const [performanceData, setPerformanceData] = useState([])
  const [quizTypeData, setQuizTypeData] = useState([])
  const [recentQuizzes, setRecentQuizzes] = useState([])
  const [upcomingExams, setUpcomingExams] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [refreshing, setRefreshing] = useState(false)

  // API base URL
  const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://a2.onetradebot.com/api'

  // Fetch dashboard data
  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('accessToken')
      if (!token) {
        throw new Error('No authentication token found')
      }

      setError(null)
      const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }

      // Fetch all dashboard data from API
      const [
        statsResponse,
        performanceResponse,
        quizTypesResponse,
        recentQuizzesResponse,
        upcomingExamsResponse
      ] = await Promise.all([
        fetch(`${API_BASE_URL}/teacher/stats`, { headers }),
        fetch(`${API_BASE_URL}/teacher/performance`, { headers }),
        fetch(`${API_BASE_URL}/teacher/quiz-types`, { headers }),
        fetch(`${API_BASE_URL}/teacher/recent-quizzes`, { headers }),
        fetch(`${API_BASE_URL}/teacher/upcoming-exams`, { headers })
      ])

      // Handle individual API responses
      if (!statsResponse.ok) {
        throw new Error(`Stats API failed: ${statsResponse.status} ${statsResponse.statusText}`)
      }
      if (!performanceResponse.ok) {
        throw new Error(`Performance API failed: ${performanceResponse.status} ${performanceResponse.statusText}`)
      }
      if (!quizTypesResponse.ok) {
        throw new Error(`Quiz Types API failed: ${quizTypesResponse.status} ${quizTypesResponse.statusText}`)
      }
      if (!recentQuizzesResponse.ok) {
        throw new Error(`Recent Quizzes API failed: ${recentQuizzesResponse.status} ${recentQuizzesResponse.statusText}`)
      }
      if (!upcomingExamsResponse.ok) {
        throw new Error(`Upcoming Exams API failed: ${upcomingExamsResponse.status} ${upcomingExamsResponse.statusText}`)
      }

      const [statsData, performanceDataRes, quizTypesData, recentQuizzesData, upcomingExamsData] = await Promise.all([
        statsResponse.json(),
        performanceResponse.json(),
        quizTypesResponse.json(),
        recentQuizzesResponse.json(),
        upcomingExamsResponse.json()
      ])

      // Update state with API data
      setStats([
        { 
          title: 'My Quizzes', 
          value: statsData.totalQuizzes?.toString() || '0', 
          change: `+${statsData.newQuizzesThisWeek || 0} this week`, 
          icon: FileText,
          color: 'bg-blue-500'
        },
        { 
          title: 'Total Students', 
          value: statsData.totalStudents?.toString() || '0', 
          change: `+${statsData.newStudentsThisMonth || 0} this month`, 
          icon: Users,
          color: 'bg-green-500'
        },
        { 
          title: 'Pending Review', 
          value: statsData.pendingReviews?.toString() || '0', 
          change: `${statsData.approvedToday || 0} approved today`, 
          icon: Clock,
          color: 'bg-yellow-500'
        },
        { 
          title: 'Average Score', 
          value: `${statsData.averageScore?.toFixed(1) || '0'}%`, 
          change: `${statsData.scoreImprovement > 0 ? '+' : ''}${statsData.scoreImprovement?.toFixed(1) || '0'}% improvement`, 
          icon: Award,
          color: 'bg-purple-500'
        }
      ])

      setPerformanceData(performanceDataRes || [])
      setQuizTypeData(quizTypesData || [])
      setRecentQuizzes(recentQuizzesData || [])
      setUpcomingExams(upcomingExamsData || [])

    } catch (err) {
      console.error('Error fetching dashboard data:', err)
      setError(err.message)
      
      // Set empty data on API errors
      setStats([
        { title: 'My Quizzes', value: '0', change: 'Error loading data', icon: FileText, color: 'bg-blue-500' },
        { title: 'Total Students', value: '0', change: 'Error loading data', icon: Users, color: 'bg-green-500' },
        { title: 'Pending Review', value: '0', change: 'Error loading data', icon: Clock, color: 'bg-yellow-500' },
        { title: 'Average Score', value: '0%', change: 'Error loading data', icon: Award, color: 'bg-purple-500' }
      ])
      setPerformanceData([])
      setQuizTypeData([])
      setRecentQuizzes([])
      setUpcomingExams([])
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  // Refresh dashboard data
  const handleRefresh = () => {
    setRefreshing(true)
    fetchDashboardData()
  }

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown date'
    try {
      const date = new Date(dateString)
      const now = new Date()
      const diffTime = Math.abs(now - date)
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
      
      if (diffDays === 1) return 'Today'
      if (diffDays === 2) return 'Yesterday' 
      if (diffDays <= 7) return `${diffDays} days ago`
      if (diffDays <= 30) return `${Math.ceil(diffDays / 7)} weeks ago`
      return `${Math.ceil(diffDays / 30)} months ago`
    } catch (error) {
      return 'Invalid date'
    }
  }

  // Initial data fetch
  useEffect(() => {
    const token = localStorage.getItem('accessToken')
    if (token) {
      fetchDashboardData()
    }
  }, [])

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800'
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      case 'completed': return 'bg-blue-100 text-blue-800'
      case 'draft': return 'bg-gray-100 text-gray-800'
      case 'archived': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  // Loading state
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center py-12">
          <RefreshCw className="w-8 h-8 animate-spin text-blue-600" />
          <span className="ml-3 text-lg text-gray-600">Loading dashboard...</span>
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="space-y-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <div className="flex items-center">
            <AlertCircle className="w-6 h-6 text-red-600" />
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error Loading Dashboard</h3>
              <p className="mt-1 text-sm text-red-700">{error}</p>
              <button 
                onClick={handleRefresh}
                className="mt-3 text-sm bg-red-100 text-red-800 px-3 py-1 rounded hover:bg-red-200 transition-colors"
              >
                Try Again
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
          <h1 className="text-2xl font-bold text-gray-900">
            Welcome back, {user?.name || user?.username || 'Teacher'}!
          </h1>
          <p className="text-gray-600 mt-1">Create engaging quizzes and track student performance.</p>
        </div>
        <div className="flex items-center space-x-3 mt-4 sm:mt-0">
          <button 
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button 
            onClick={() => navigate('/create-quiz')}
            className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Calendar className="w-4 h-4" />
            <span>Schedule Exam</span>
          </button>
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Performance Overview */}
        <div className="lg:col-span-2 bg-white rounded-xl p-6 card-shadow">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Student Performance Overview</h3>
            <div className="flex items-center space-x-4 text-sm">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="text-gray-600">Participants</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                <span className="text-gray-600">Avg Score</span>
              </div>
            </div>
          </div>
          {performanceData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={performanceData}>
                <defs>
                  <linearGradient id="colorParticipants" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.1}/>
                  </linearGradient>
                  <linearGradient id="colorAvgScore" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.05}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis 
                  dataKey="month" 
                  stroke="#6b7280" 
                  fontSize={12}
                  tick={{ fill: '#6b7280' }}
                />
                <YAxis 
                  stroke="#6b7280" 
                  fontSize={12}
                  tick={{ fill: '#6b7280' }}
                  yAxisId="left"
                />
                <YAxis 
                  yAxisId="right" 
                  orientation="right"
                  stroke="#8B5CF6"
                  fontSize={12}
                  tick={{ fill: '#8B5CF6' }}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                    fontSize: '14px'
                  }}
                  labelStyle={{ color: '#374151', fontWeight: '600' }}
                  formatter={(value, name) => [
                    name === 'participants' ? `${value} students` : `${value}% average`,
                    name === 'participants' ? 'Participants' : 'Average Score'
                  ]}
                  labelFormatter={(label) => `Month: ${label}`}
                />
                <Area 
                  type="monotone" 
                  dataKey="participants" 
                  stroke="#3B82F6" 
                  fillOpacity={1} 
                  fill="url(#colorParticipants)"
                  yAxisId="left"
                  strokeWidth={2}
                  dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, stroke: '#3B82F6', strokeWidth: 2 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="avgScore" 
                  stroke="#8B5CF6" 
                  strokeWidth={3}
                  yAxisId="right"
                  dot={{ fill: '#8B5CF6', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, stroke: '#8B5CF6', strokeWidth: 2 }}
                  strokeDasharray="0"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-300 flex items-center justify-center text-gray-500">
              <div className="text-center">
                <TrendingUp className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No performance data available yet</p>
                <p className="text-sm">Performance metrics will appear as students take your quizzes</p>
              </div>
            </div>
          )}
          
          {/* Performance Summary Cards */}
          {performanceData.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-gray-100">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {performanceData[performanceData.length - 1]?.participants || 0}
                </div>
                <div className="text-xs text-gray-600">Current Month</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {performanceData[performanceData.length - 1]?.avgScore || 0}%
                </div>
                <div className="text-xs text-gray-600">Latest Score</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  +{((performanceData[performanceData.length - 1]?.participants || 0) - 
                     (performanceData[performanceData.length - 2]?.participants || 0))}
                </div>
                <div className="text-xs text-gray-600">Monthly Growth</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">
                  {performanceData.reduce((sum, item) => sum + (item.participants || 0), 0)}
                </div>
                <div className="text-xs text-gray-600">Total Students</div>
              </div>
            </div>
          )}
        </div>

        {/* Quiz Type Distribution */}
        <div className="bg-white rounded-xl p-6 card-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Quiz Types Distribution</h3>
          {quizTypeData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={quizTypeData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    animationBegin={0}
                    animationDuration={1000}
                  >
                    {quizTypeData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={entry.color}
                        stroke={entry.color}
                        strokeWidth={2}
                      />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: 'rgba(255, 255, 255, 0.95)',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                      fontSize: '14px'
                    }}
                    formatter={(value, name) => [`${value}%`, name]}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-4 space-y-3">
                {quizTypeData.map((item, index) => {
                  const total = quizTypeData.reduce((sum, data) => sum + data.value, 0)
                  const percentage = ((item.value / total) * 100).toFixed(1)
                  return (
                    <div key={index} className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 transition-colors">
                      <div className="flex items-center space-x-3">
                        <div 
                          className="w-4 h-4 rounded-full border-2"
                          style={{ backgroundColor: item.color, borderColor: item.color }}
                        ></div>
                        <span className="text-sm font-medium text-gray-700">{item.name}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-bold text-gray-900">{item.value}</span>
                        <div className="w-16 bg-gray-200 rounded-full h-2">
                          <div 
                            className="h-2 rounded-full transition-all duration-1000"
                            style={{ 
                              width: `${percentage}%`, 
                              backgroundColor: item.color 
                            }}
                          ></div>
                        </div>
                        <span className="text-xs text-gray-500 w-8 text-right">{percentage}%</span>
                      </div>
                    </div>
                  )
                })}
              </div>
              
              {/* Quiz Type Summary */}
              <div className="mt-4 pt-4 border-t border-gray-100">
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <div className="text-lg font-bold text-gray-900">
                      {quizTypeData.reduce((sum, item) => sum + item.value, 0)}
                    </div>
                    <div className="text-xs text-gray-600">Total Quizzes</div>
                  </div>
                  <div>
                    <div className="text-lg font-bold text-blue-600">
                      {quizTypeData.find(item => item.name.toLowerCase().includes('multiple') || item.name.toLowerCase().includes('mcq'))?.value || 0}
                    </div>
                    <div className="text-xs text-gray-600">Most Popular</div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="h-200 flex items-center justify-center text-gray-500">
              <div className="text-center">
                <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No quiz types data</p>
                <p className="text-sm">Create quizzes to see distribution</p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Quizzes */}
        <div className="bg-white rounded-xl p-6 card-shadow">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Recent Quizzes</h3>
            <button 
              onClick={() => navigate('/my-quizzes')}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              View All
            </button>
          </div>
          <div className="space-y-4">
            {recentQuizzes.length > 0 ? (
              recentQuizzes.map((quiz) => (
                <div key={quiz._id || quiz.id} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 mb-1">{quiz.title || 'Untitled Quiz'}</h4>
                      <p className="text-sm text-gray-600">{quiz.subject?.name || quiz.subject || 'No Subject'}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(quiz.status)}`}>
                      {quiz.status || 'Unknown'}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <p className="text-lg font-semibold text-gray-900">{quiz.participants || 0}</p>
                      <p className="text-xs text-gray-500">Participants</p>
                    </div>
                    <div>
                      <p className="text-lg font-semibold text-gray-900">{quiz.avgScore ? `${quiz.avgScore}%` : 'N/A'}</p>
                      <p className="text-xs text-gray-500">Avg Score</p>
                    </div>
                    <div>
                      <button 
                        onClick={() => navigate(`/quiz/${quiz._id || quiz.id}/results`)}
                        className="text-blue-600 hover:text-blue-700"
                      >
                        <Eye className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                  <div className="mt-2 text-xs text-gray-500">
                    Created {formatDate(quiz.createdAt)}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No recent quizzes found</p>
                <p className="text-sm">Start creating quizzes to see them here</p>
                <button 
                  onClick={() => navigate('/create-quiz')}
                  className="mt-3 text-blue-600 hover:text-blue-700 text-sm font-medium"
                >
                  Create Your First Quiz
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Upcoming Exams */}
        <div className="bg-white rounded-xl p-6 card-shadow">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Upcoming Exams</h3>
            <button 
              onClick={() => navigate('/schedule-exam')}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              Schedule New
            </button>
          </div>
          <div className="space-y-4">
            {upcomingExams.length > 0 ? (
              upcomingExams.map((exam) => (
                <div key={exam._id || exam.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Calendar className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{exam.title || 'Untitled Exam'}</p>
                      <p className="text-sm text-gray-600">
                        {exam.scheduledDate ? new Date(exam.scheduledDate).toLocaleDateString() : 'Date TBD'} at {exam.scheduledTime || 'Time TBD'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900">{exam.enrolledStudents || 0}</p>
                    <p className="text-sm text-gray-600">students</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No upcoming exams scheduled</p>
                <p className="text-sm">Schedule exams to keep track of them here</p>
                <button 
                  onClick={() => navigate('/schedule-exam')}
                  className="mt-3 text-blue-600 hover:text-blue-700 text-sm font-medium"
                >
                  Schedule First Exam
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl p-6 card-shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button 
            onClick={() => navigate('/create-quiz')}
            className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors"
          >
            <Plus className="w-8 h-8 text-blue-600 mb-2" />
            <span className="text-sm font-medium text-gray-900">Create Quiz</span>
          </button>
          <button 
            onClick={() => navigate('/questions')}
            className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-green-300 hover:bg-green-50 transition-colors"
          >
            <BookOpen className="w-8 h-8 text-green-600 mb-2" />
            <span className="text-sm font-medium text-gray-900">Add Questions</span>
          </button>
          <button 
            onClick={() => navigate('/answer-keys')}
            className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-orange-300 hover:bg-orange-50 transition-colors"
          >
            <Upload className="w-8 h-8 text-orange-600 mb-2" />
            <span className="text-sm font-medium text-gray-900">Answer Keys</span>
          </button>
          <button 
            onClick={() => navigate('/exam-results')}
            className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-yellow-300 hover:bg-yellow-50 transition-colors"
          >
            <TrendingUp className="w-8 h-8 text-yellow-600 mb-2" />
            <span className="text-sm font-medium text-gray-900">View Analytics</span>
          </button>
        </div>
      </div>

      {/* Analytics & Performance Tracking */}
      <div className="bg-white rounded-xl p-6 card-shadow">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Student Performance Analytics</h3>
          <button 
            onClick={() => navigate('/analytics')}
            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
          >
            View Detailed Analytics →
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Performance by Subject */}
          <div>
            <h4 className="font-medium text-gray-900 mb-4">Performance by Subject</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <span className="font-medium text-sm">Mathematics</span>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-blue-600">85.2%</div>
                  <div className="text-xs text-gray-500">45 students</div>
                </div>
              </div>
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="font-medium text-sm">Science</span>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-green-600">78.9%</div>
                  <div className="text-xs text-gray-500">38 students</div>
                </div>
              </div>
              <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                  <span className="font-medium text-sm">English</span>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-purple-600">92.1%</div>
                  <div className="text-xs text-gray-500">52 students</div>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Student Activity */}
          <div>
            <h4 className="font-medium text-gray-900 mb-4">Recent Student Activity</h4>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <Users className="w-4 h-4 text-blue-600" />
                </div>
                <div className="flex-1">
                  <div className="font-medium text-sm">Quiz Completed</div>
                  <div className="text-xs text-gray-500">12 new submissions</div>
                </div>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 text-green-600" />
                </div>
                <div className="flex-1">
                  <div className="font-medium text-sm">High Performance</div>
                  <div className="text-xs text-gray-500">Average above 90%</div>
                </div>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                  <Award className="w-4 h-4 text-orange-600" />
                </div>
                <div className="flex-1">
                  <div className="font-medium text-sm">Perfect Scores</div>
                  <div className="text-xs text-gray-500">5 students achieved</div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div>
            <h4 className="font-medium text-gray-900 mb-4">Quick Actions</h4>
            <div className="space-y-3">
              <button 
                onClick={() => navigate('/exam-results')}
                className="w-full flex items-center space-x-3 p-3 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors text-left"
              >
                <Eye className="w-5 h-5 text-blue-600" />
                <div>
                  <div className="font-medium text-sm text-blue-900">View Results</div>
                  <div className="text-xs text-blue-700">Check latest submissions</div>
                </div>
              </button>
              <button 
                onClick={() => navigate('/create-quiz')}
                className="w-full flex items-center space-x-3 p-3 bg-green-50 rounded-lg hover:bg-green-100 transition-colors text-left"
              >
                <Plus className="w-5 h-5 text-green-600" />
                <div>
                  <div className="font-medium text-sm text-green-900">Create Quiz</div>
                  <div className="text-xs text-green-700">Add new assessment</div>
                </div>
              </button>
              <button 
                onClick={() => navigate('/analytics')}
                className="w-full flex items-center space-x-3 p-3 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors text-left"
              >
                <TrendingUp className="w-5 h-5 text-purple-600" />
                <div>
                  <div className="font-medium text-sm text-purple-900">Analytics</div>
                  <div className="text-xs text-purple-700">Detailed reports</div>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TeacherDashboard