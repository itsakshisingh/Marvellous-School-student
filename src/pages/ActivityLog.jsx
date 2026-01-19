import { useState } from 'react'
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
  Eye
} from 'lucide-react'

const ActivityLog = () => {
  const [selectedChild, setSelectedChild] = useState('john')
  const [filterBy, setFilterBy] = useState('all')
  const [dateFilter, setDateFilter] = useState('week')
  const [searchTerm, setSearchTerm] = useState('')

  const children = [
    { id: 'john', name: 'John Smith', grade: '10th Grade' },
    { id: 'sarah', name: 'Sarah Smith', grade: '8th Grade' }
  ]

  const activityTypes = [
    { id: 'all', name: 'All Activities', icon: Activity },
    { id: 'quiz', name: 'Quiz Activities', icon: Book },
    { id: 'achievement', name: 'Achievements', icon: Trophy },
    { id: 'login', name: 'Login/Logout', icon: User },
    { id: 'study', name: 'Study Sessions', icon: Target }
  ]

  const activities = {
    john: [
      {
        id: 1,
        type: 'quiz',
        action: 'Completed Quiz',
        title: 'Advanced Mathematics Quiz #12',
        description: 'Scored 92% in 38 minutes',
        score: 92,
        duration: 38,
        timestamp: '2024-01-09 14:30:00',
        status: 'completed',
        points: 100,
        subject: 'Mathematics'
      },
      {
        id: 2,
        type: 'achievement',
        action: 'Achievement Unlocked',
        title: 'Math Wizard Badge',
        description: 'Scored 90+ in 5 consecutive Math quizzes',
        timestamp: '2024-01-09 14:31:00',
        status: 'unlocked',
        points: 500,
        rarity: 'Epic'
      },
      {
        id: 3,
        type: 'quiz',
        action: 'Started Quiz',
        title: 'Physics Fundamentals Quiz #8',
        description: 'Quiz in progress',
        timestamp: '2024-01-09 10:15:00',
        status: 'in_progress',
        subject: 'Physics'
      },
      {
        id: 4,
        type: 'login',
        action: 'Logged In',
        title: 'User Login',
        description: 'Logged in from desktop',
        timestamp: '2024-01-09 10:00:00',
        status: 'success',
        device: 'Desktop',
        ip: '192.168.1.100'
      },
      {
        id: 5,
        type: 'quiz',
        action: 'Completed Quiz',
        title: 'Chemistry Basics Quiz #15',
        description: 'Scored 95% in 22 minutes',
        score: 95,
        duration: 22,
        timestamp: '2024-01-08 16:45:00',
        status: 'completed',
        points: 120,
        subject: 'Chemistry'
      },
      {
        id: 6,
        type: 'study',
        action: 'Study Session',
        title: 'Mathematics Study Session',
        description: 'Studied for 45 minutes',
        duration: 45,
        timestamp: '2024-01-08 15:30:00',
        status: 'completed',
        subject: 'Mathematics'
      },
      {
        id: 7,
        type: 'quiz',
        action: 'Failed Quiz',
        title: 'English Literature Quiz #6',
        description: 'Scored 65% - needs improvement',
        score: 65,
        duration: 32,
        timestamp: '2024-01-08 11:20:00',
        status: 'failed',
        points: 30,
        subject: 'English'
      },
      {
        id: 8,
        type: 'login',
        action: 'Logged Out',
        title: 'User Logout',
        description: 'Session ended after 3 hours',
        timestamp: '2024-01-08 18:00:00',
        status: 'success',
        sessionDuration: 180
      }
    ],
    sarah: [
      {
        id: 1,
        type: 'quiz',
        action: 'Completed Quiz',
        title: 'Algebra Fundamentals Quiz #9',
        description: 'Scored 96% in 25 minutes',
        score: 96,
        duration: 25,
        timestamp: '2024-01-09 15:20:00',
        status: 'completed',
        points: 130,
        subject: 'Mathematics'
      },
      {
        id: 2,
        type: 'achievement',
        action: 'Achievement Unlocked',
        title: 'Top Performer Badge',
        description: 'Ranked in top 5 for 3 consecutive weeks',
        timestamp: '2024-01-09 15:21:00',
        status: 'unlocked',
        points: 500,
        rarity: 'Epic'
      },
      {
        id: 3,
        type: 'quiz',
        action: 'Completed Quiz',
        title: 'Science Fundamentals Quiz #12',
        description: 'Scored 94% in 28 minutes',
        score: 94,
        duration: 28,
        timestamp: '2024-01-09 11:30:00',
        status: 'completed',
        points: 110,
        subject: 'Science'
      },
      {
        id: 4,
        type: 'study',
        action: 'Study Session',
        title: 'History Study Session',
        description: 'Studied for 35 minutes',
        duration: 35,
        timestamp: '2024-01-08 14:00:00',
        status: 'completed',
        subject: 'History'
      },
      {
        id: 5,
        type: 'login',
        action: 'Logged In',
        title: 'User Login',
        description: 'Logged in from tablet',
        timestamp: '2024-01-08 13:45:00',
        status: 'success',
        device: 'Tablet',
        ip: '192.168.1.101'
      }
    ]
  }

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
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                    filterBy === type.id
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