import { useState } from 'react'
import { 
  Users, 
  Activity, 
  Clock, 
  Eye, 
  Filter, 
  Search,
  Calendar,
  TrendingUp,
  BookOpen,
  Award,
  Download,
  RefreshCw,
  MoreVertical,
  CheckCircle,
  XCircle
} from 'lucide-react'
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const UserActivity = () => {
  const [dateRange, setDateRange] = useState('7d')
  const [filterStatus, setFilterStatus] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')

  const activityData = [
    { time: '00:00', active: 45, logins: 12, quizzes: 8 },
    { time: '04:00', active: 23, logins: 6, quizzes: 3 },
    { time: '08:00', active: 156, logins: 45, quizzes: 32 },
    { time: '12:00', active: 234, logins: 67, quizzes: 56 },
    { time: '16:00', active: 189, logins: 54, quizzes: 43 },
    { time: '20:00', active: 167, logins: 48, quizzes: 38 },
  ]

  const weeklyData = [
    { day: 'Mon', users: 1240, sessions: 1850, duration: 25 },
    { day: 'Tue', users: 1380, sessions: 2100, duration: 28 },
    { day: 'Wed', users: 1120, sessions: 1680, duration: 22 },
    { day: 'Thu', users: 1560, sessions: 2340, duration: 30 },
    { day: 'Fri', users: 1450, sessions: 2180, duration: 27 },
    { day: 'Sat', users: 890, sessions: 1340, duration: 20 },
    { day: 'Sun', users: 780, sessions: 1170, duration: 18 }
  ]

  const recentActivities = [
    {
      id: 1,
      user: { name: 'Sarah Johnson', email: 'sarah.j@email.com', avatar: 'SJ' },
      action: 'Completed Quiz',
      details: 'Advanced Mathematics - Calculus',
      score: 92,
      timestamp: '2 minutes ago',
      type: 'quiz_completion',
      status: 'success'
    },
    {
      id: 2,
      user: { name: 'Mike Chen', email: 'mike.c@email.com', avatar: 'MC' },
      action: 'Started Session',
      details: 'Physics Fundamentals',
      score: null,
      timestamp: '5 minutes ago',
      type: 'session_start',
      status: 'active'
    },
    {
      id: 3,
      user: { name: 'Emily Davis', email: 'emily.d@email.com', avatar: 'ED' },
      action: 'Failed Quiz',
      details: 'Chemistry Basics',
      score: 45,
      timestamp: '8 minutes ago',
      type: 'quiz_completion',
      status: 'failed'
    },
    {
      id: 4,
      user: { name: 'Robert Wilson', email: 'robert.w@email.com', avatar: 'RW' },
      action: 'Joined Platform',
      details: 'New user registration',
      score: null,
      timestamp: '12 minutes ago',
      type: 'registration',
      status: 'success'
    },
    {
      id: 5,
      user: { name: 'Lisa Anderson', email: 'lisa.a@email.com', avatar: 'LA' },
      action: 'Completed Quiz',
      details: 'World History Timeline',
      score: 88,
      timestamp: '15 minutes ago',
      type: 'quiz_completion',
      status: 'success'
    }
  ]

  const topActiveUsers = [
    { name: 'Sarah Johnson', sessionsToday: 8, totalTime: '4h 32m', quizzesCompleted: 12, avgScore: 89 },
    { name: 'Mike Chen', sessionsToday: 6, totalTime: '3h 45m', quizzesCompleted: 9, avgScore: 85 },
    { name: 'Emily Davis', sessionsToday: 5, totalTime: '2h 58m', quizzesCompleted: 7, avgScore: 82 },
    { name: 'Robert Wilson', sessionsToday: 4, totalTime: '2h 23m', quizzesCompleted: 6, avgScore: 78 },
    { name: 'Lisa Anderson', sessionsToday: 7, totalTime: '3h 12m', quizzesCompleted: 10, avgScore: 91 }
  ]

  const stats = [
    { title: 'Active Users', value: '1,847', change: '+12.5%', color: 'bg-blue-500', icon: Users },
    { title: 'Total Sessions', value: '2,340', change: '+8.3%', color: 'bg-green-500', icon: Activity },
    { title: 'Avg Session Time', value: '28m 45s', change: '+5.2%', color: 'bg-purple-500', icon: Clock },
    { title: 'Active Now', value: '156', change: '+15.7%', color: 'bg-orange-500', icon: TrendingUp }
  ]

  const getActivityTypeColor = (type) => {
    switch (type) {
      case 'quiz_completion': return 'bg-blue-100 text-blue-800'
      case 'session_start': return 'bg-green-100 text-green-800'
      case 'registration': return 'bg-purple-100 text-purple-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getActivityIcon = (type, status) => {
    switch (type) {
      case 'quiz_completion':
        return status === 'success' ? <CheckCircle className="w-4 h-4 text-green-600" /> : <XCircle className="w-4 h-4 text-red-600" />
      case 'session_start':
        return <Activity className="w-4 h-4 text-blue-600" />
      case 'registration':
        return <Users className="w-4 h-4 text-purple-600" />
      default:
        return <Activity className="w-4 h-4 text-gray-600" />
    }
  }

  const filteredActivities = recentActivities.filter(activity => {
    const matchesSearch = activity.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         activity.details.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === 'all' || activity.status === filterStatus
    return matchesSearch && matchesStatus
  })

  return (
    <div className="p-3 space-y-4">
      {/* Header */}
      <div className="flex flex-col space-y-3 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">User Activity</h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1">Monitor user engagement and platform usage in real-time</p>
        </div>
        <div className="flex flex-col space-y-2 sm:flex-row sm:space-y-0 sm:space-x-3">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm w-full sm:w-auto"
          >
            <option value="24h">Last 24 hours</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
          <button className="flex items-center justify-center space-x-2 px-3 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm">
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
          <button className="flex items-center justify-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm">
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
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

      {/* Charts Section */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Real-time Activity */}
        <div className="bg-white rounded-xl p-4 card-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Real-time Activity (24h)</h3>
          <div className="h-64 lg:h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activityData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="active"
                  stackId="1"
                  stroke="#3B82F6"
                  fill="#3B82F6"
                  fillOpacity={0.6}
                  name="Active Users"
                />
                <Area
                  type="monotone"
                  dataKey="quizzes"
                  stackId="2"
                  stroke="#10B981"
                  fill="#10B981"
                  fillOpacity={0.6}
                  name="Quiz Attempts"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weekly Overview */}
        <div className="bg-white rounded-xl p-4 card-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Weekly Overview</h3>
          <div className="h-64 lg:h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="users" fill="#8B5CF6" name="Users" />
                <Bar dataKey="sessions" fill="#F59E0B" name="Sessions" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Recent Activity Feed */}
        <div className="lg:col-span-2 bg-white rounded-xl p-4 card-shadow">
          <div className="flex flex-col space-y-3 sm:flex-row sm:items-center sm:justify-between sm:space-y-0 mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
            <div className="flex flex-col space-y-2 sm:flex-row sm:space-y-0 sm:space-x-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search activities..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none w-full sm:w-48 text-sm"
                />
              </div>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm w-full sm:w-auto"
              >
                <option value="all">All Status</option>
                <option value="success">Success</option>
                <option value="failed">Failed</option>
                <option value="active">Active</option>
              </select>
            </div>
          </div>
          
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {filteredActivities.map((activity) => (
              <div key={activity.id} className="flex items-start space-x-3 p-3 border border-gray-200 rounded-lg hover:border-blue-300 transition-colors">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center mt-1 flex-shrink-0">
                  <span className="text-white font-medium text-xs">{activity.user.avatar}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-col space-y-1 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
                    <div className="flex items-center space-x-2">
                      {getActivityIcon(activity.type, activity.status)}
                      <span className="font-medium text-gray-900 text-sm">{activity.user.name}</span>
                      <span className="text-gray-600 text-sm">{activity.action}</span>
                    </div>
                    <span className="text-xs sm:text-sm text-gray-500">{activity.timestamp}</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1 line-clamp-1">{activity.details}</p>
                  {activity.score && (
                    <div className="flex items-center mt-2">
                      <span className="text-sm text-gray-500 mr-2">Score:</span>
                      <span className={`text-sm font-medium ${
                        activity.score >= 80 ? 'text-green-600' : 
                        activity.score >= 60 ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {activity.score}%
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Active Users */}
        <div className="bg-white rounded-xl p-4 card-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Most Active Users Today</h3>
          <div className="space-y-3">
            {topActiveUsers.map((user, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                      <span className="text-white font-medium text-xs sm:text-sm">
                        {user.name.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                    <span className="absolute -top-1 -right-1 w-3 h-3 sm:w-4 sm:h-4 bg-green-400 rounded-full text-xs text-white flex items-center justify-center">
                      {index + 1}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-gray-900 text-sm truncate">{user.name}</p>
                    <div className="flex flex-wrap gap-1 text-xs text-gray-500">
                      <span>{user.sessionsToday} sessions</span>
                      <span>•</span>
                      <span>{user.totalTime}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-medium text-gray-900">{user.quizzesCompleted}</p>
                  <p className="text-xs text-gray-500">quizzes</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Insights */}
      <div className="bg-white rounded-xl p-4 card-shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Insights</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-3">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <h4 className="font-semibold text-gray-900 mb-1 text-sm">Peak Hours</h4>
            <p className="text-sm text-gray-600">12:00 PM - 4:00 PM</p>
            <p className="text-sm text-blue-600 font-medium">234 active users</p>
          </div>
          
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-3">
              <Award className="w-6 h-6 text-white" />
            </div>
            <h4 className="font-semibold text-gray-900 mb-1 text-sm">Top Category</h4>
            <p className="text-sm text-gray-600">Mathematics</p>
            <p className="text-sm text-green-600 font-medium">45% of activity</p>
          </div>
          
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-3">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <h4 className="font-semibold text-gray-900 mb-1 text-sm">Avg Completion Rate</h4>
            <p className="text-sm text-gray-600">Quiz Success Rate</p>
            <p className="text-sm text-purple-600 font-medium">84.2%</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default UserActivity