import { useState, useEffect } from 'react'
import {
  Activity,
  Clock,
  Calendar,
  User,
  Book,
  Trophy,
  Target,
  PlayCircle,
  CheckCircle,
  XCircle,
  Star,
  Filter,
  Search,
  Download,
  Eye,
  Loader2
} from 'lucide-react'
import { API_BASE_URL } from '../config/api';


const ActivityLog = () => {
  const [children, setChildren] = useState([])
  const [activities, setActivities] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedChild, setSelectedChild] = useState('')
  const [filterBy, setFilterBy] = useState('all')
  const [dateFilter, setDateFilter] = useState('week')
  const [searchTerm, setSearchTerm] = useState('')

  const fetchActivityData = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('accessToken')

      if (!token) {
        setError('Please login to view activity logs')
        setLoading(false)
        return
      }

      // 1. Fetch children
      const childrenRes = await fetch(`${API_BASE_URL}/teacher/students`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (childrenRes.ok) {
        const childrenData = await childrenRes.json()
        const formattedChildren = (Array.isArray(childrenData) ? childrenData : (childrenData.students || [])).map(c => ({
          id: c._id || c.id,
          name: c.name,
          grade: c.className || c.grade || 'N/A'
        }))
        setChildren(formattedChildren)

        if (formattedChildren.length > 0) {
          const firstChildId = formattedChildren[0].id
          setSelectedChild(firstChildId)

          // 2. Fetch activities for the first child
          await fetchChildActivities(firstChildId, token)
        }
      } else {
        setError('Failed to load children profiles')
      }
    } catch (err) {
      console.error('Error fetching activity data:', err)
      setError('An error occurred while loading data')
    } finally {
      setLoading(false)
    }
  }

  const fetchChildActivities = async (childId, token) => {
    try {
      const res = await fetch(`${API_BASE_URL}/exam-attempts/user/${childId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (res.ok) {
        const data = await res.json()
        const formattedActivities = data.map(item => ({
          id: item._id,
          type: 'quiz',
          action: item.status === 'submitted' ? 'Completed Quiz' : 'Started Quiz',
          title: item.exam?.title || 'Exam',
          description: item.status === 'submitted' ? `Scored ${item.score}%` : 'In progress',
          score: item.score,
          timestamp: item.updatedAt || item.createdAt,
          status: item.status === 'submitted' ? 'completed' : 'in_progress',
          subject: item.exam?.category?.name || 'Academic'
        }))

        setActivities(prev => ({
          ...prev,
          [childId]: formattedActivities
        }))
      }
    } catch (err) {
      console.error('Error fetching child activities:', err)
    }
  }

  useEffect(() => {
    fetchActivityData()
  }, [])

  useEffect(() => {
    if (selectedChild && !activities[selectedChild]) {
      const token = localStorage.getItem('accessToken')
      fetchChildActivities(selectedChild, token)
    }
  }, [selectedChild])

  const activityTypes = [
    { id: 'all', name: 'All Activities', icon: Activity },
    { id: 'quiz', name: 'Quiz Activities', icon: Book },
    { id: 'achievement', name: 'Achievements', icon: Trophy },
    { id: 'login', name: 'Login/Logout', icon: User },
    { id: 'study', name: 'Study Sessions', icon: Target }
  ]

  const selectedChildData = children.find(child => child.id === selectedChild)
  const currentActivities = activities[selectedChild] || []

  const filteredActivities = currentActivities.filter(activity => {
    const matchesFilter = filterBy === 'all' || activity.type === filterBy
    const matchesSearch = activity.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      activity.description.toLowerCase().includes(searchTerm.toLowerCase())

    // Date filtering
    const activityDate = new Date(activity.timestamp)
    const now = new Date()
    let dateMatch = true

    if (dateFilter === 'today') {
      dateMatch = activityDate.toDateString() === now.toDateString()
    } else if (dateFilter === 'week') {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
      dateMatch = activityDate >= weekAgo
    } else if (dateFilter === 'month') {
      const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
      dateMatch = activityDate >= monthAgo
    }

    return matchesFilter && matchesSearch && dateMatch
  })

  const getActivityIcon = (type, status) => {
    switch (type) {
      case 'quiz':
        return status === 'completed' ? CheckCircle :
          status === 'failed' ? XCircle :
            status === 'in_progress' ? PlayCircle : Book
      case 'achievement':
        return Trophy
      case 'login':
        return User
      case 'study':
        return Target
      default:
        return Activity
    }
  }

  const getActivityColor = (type, status) => {
    if (type === 'quiz') {
      if (status === 'completed') return 'text-green-600 bg-green-100'
      if (status === 'failed') return 'text-red-600 bg-red-100'
      if (status === 'in_progress') return 'text-blue-600 bg-blue-100'
    }
    if (type === 'achievement') return 'text-yellow-600 bg-yellow-100'
    if (type === 'login') return 'text-purple-600 bg-purple-100'
    if (type === 'study') return 'text-indigo-600 bg-indigo-100'
    return 'text-gray-600 bg-gray-100'
  }

  const getScoreColor = (score) => {
    if (score >= 90) return 'text-green-600'
    if (score >= 80) return 'text-blue-600'
    if (score >= 70) return 'text-yellow-600'
    return 'text-red-600'
  }

  const formatTime = (timestamp) => {
    const date = new Date(timestamp)
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  }

  const formatDuration = (minutes) => {
    if (minutes < 60) return `${minutes}m`
    const hours = Math.floor(minutes / 60)
    const remainingMinutes = minutes % 60
    return `${hours}h ${remainingMinutes}m`
  }

  // Stats for the selected period
  const stats = {
    totalActivities: filteredActivities.length,
    quizzesCompleted: filteredActivities.filter(a => a.type === 'quiz' && a.status === 'completed').length,
    achievementsUnlocked: filteredActivities.filter(a => a.type === 'achievement').length,
    totalStudyTime: filteredActivities.filter(a => a.type === 'study').reduce((sum, a) => sum + (a.duration || 0), 0)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
        <h3 className="text-lg font-medium text-red-900 mb-2">Error Loading Activity Log</h3>
        <p className="text-red-700">{error}</p>
        <button
          onClick={fetchActivityData}
          className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Activity Log</h1>
          <p className="text-gray-600 mt-1">Monitor your children's learning activities and progress</p>
        </div>
        <div className="flex items-center space-x-3">
          <select
            value={selectedChild}
            onChange={(e) => setSelectedChild(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          >
            {children.map(child => (
              <option key={child.id} value={child.id}>{child.name}</option>
            ))}
          </select>
          <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl p-6 card-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Activities</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{stats.totalActivities}</p>
            </div>
            <div className="bg-blue-500 p-3 rounded-lg">
              <Activity className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 card-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Quizzes Completed</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{stats.quizzesCompleted}</p>
            </div>
            <div className="bg-green-500 p-3 rounded-lg">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 card-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Achievements</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{stats.achievementsUnlocked}</p>
            </div>
            <div className="bg-yellow-500 p-3 rounded-lg">
              <Trophy className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 card-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Study Time</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{formatDuration(stats.totalStudyTime)}</p>
            </div>
            <div className="bg-purple-500 p-3 rounded-lg">
              <Clock className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-6 card-shadow">
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
            <div className="relative flex-1 sm:flex-none">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search activities..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none w-full sm:w-64"
              />
            </div>
            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            >
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="all">All Time</option>
            </select>
          </div>
          <div className="flex flex-wrap gap-2">
            {activityTypes.map((type) => {
              const Icon = type.icon
              return (
                <button
                  key={type.id}
                  onClick={() => setFilterBy(type.id)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${filterBy === type.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{type.name}</span>
                  <span className="sm:hidden">{type.name.split(' ')[0]}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Activity Timeline */}
      <div className="bg-white rounded-xl p-6 card-shadow">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Activity Timeline</h3>
          <span className="text-sm text-gray-500">
            Showing {filteredActivities.length} activities for {selectedChildData?.name}
          </span>
        </div>

        <div className="space-y-4">
          {filteredActivities.map((activity) => {
            const Icon = getActivityIcon(activity.type, activity.status)
            const timeInfo = formatTime(activity.timestamp)

            return (
              <div key={activity.id} className="flex items-start space-x-4 p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors">
                <div className={`p-2 rounded-lg ${getActivityColor(activity.type, activity.status)}`}>
                  <Icon className="w-5 h-5" />
                </div>

                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-medium text-gray-900">{activity.action}</h4>
                    <div className="text-right">
                      <div className="text-sm text-gray-500">{timeInfo.date}</div>
                      <div className="text-sm font-medium text-gray-900">{timeInfo.time}</div>
                    </div>
                  </div>

                  <h5 className="font-medium text-blue-600 mb-1">{activity.title}</h5>
                  <p className="text-sm text-gray-600 mb-2">{activity.description}</p>

                  <div className="flex items-center space-x-4 text-sm">
                    {activity.score && (
                      <span className={`font-medium ${getScoreColor(activity.score)}`}>
                        Score: {activity.score}%
                      </span>
                    )}
                    {activity.duration && (
                      <span className="text-gray-600">
                        Duration: {formatDuration(activity.duration)}
                      </span>
                    )}
                    {activity.points && (
                      <span className="text-blue-600 font-medium">
                        +{activity.points} points
                      </span>
                    )}
                    {activity.subject && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs">
                        {activity.subject}
                      </span>
                    )}
                    {activity.rarity && (
                      <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs">
                        {activity.rarity}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {filteredActivities.length === 0 && (
          <div className="text-center py-12">
            <Activity className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No activities found</h3>
            <p className="text-gray-600">Try adjusting your search or filter criteria.</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default ActivityLog