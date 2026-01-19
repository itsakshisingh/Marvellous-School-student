import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  Users, 
  Trophy, 
  BookOpen, 
  Target, 
  TrendingUp,
  Calendar,
  Award,
  Clock,
  Star,
  Eye,
  Download,
  Bell,
  User,
  BarChart3,
  CheckCircle,
  AlertCircle,
  ChevronRight,
  MessageSquare
} from 'lucide-react'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

const ParentsDashboard = () => {
  const navigate = useNavigate()
  const [selectedChild, setSelectedChild] = useState('john')

  const children = [
    {
      id: 'john',
      name: 'John Smith',
      grade: '10th Grade',
      school: 'Marvellous High School',
      avatar: 'JS',
      totalQuizzes: 24,
      averageScore: 87.5,
      rank: 8,
      rewardPoints: 1850,
      lastActivity: '2 hours ago',
      weeklyProgress: 12
    },
    {
      id: 'sarah',
      name: 'Sarah Smith', 
      grade: '8th Grade',
      school: 'Marvellous Middle School',
      avatar: 'SS',
      totalQuizzes: 18,
      averageScore: 92.3,
      rank: 3,
      rewardPoints: 2240,
      lastActivity: '1 hour ago',
      weeklyProgress: 8
    }
  ]

  const currentChild = children.find(child => child.id === selectedChild)

  const overviewStats = [
    { title: 'Children Monitored', value: '2', change: 'Active accounts', color: 'bg-blue-500', icon: Users },
    { title: 'Total Quizzes', value: '42', change: '+5 this week', color: 'bg-green-500', icon: BookOpen },
    { title: 'Average Performance', value: '89.9%', change: '+3.2% improvement', color: 'bg-purple-500', icon: Target },
    { title: 'Total Rewards', value: '4,090', change: '+280 earned', color: 'bg-orange-500', icon: Trophy }
  ]

  const childPerformance = [
    { month: 'Sep', john: 85, sarah: 90 },
    { month: 'Oct', john: 88, sarah: 92 },
    { month: 'Nov', john: 86, sarah: 89 },
    { month: 'Dec', john: 90, sarah: 94 },
    { month: 'Jan', john: 87, sarah: 92 }
  ]

  const recentActivities = [
    {
      childName: 'John Smith',
      activity: 'Completed Advanced Mathematics Quiz',
      score: 92,
      time: '2 hours ago',
      type: 'quiz_completed',
      subject: 'Mathematics'
    },
    {
      childName: 'Sarah Smith',
      activity: 'Achieved new high score in Physics',
      score: 98,
      time: '1 hour ago',
      type: 'achievement',
      subject: 'Physics'
    },
    {
      childName: 'John Smith',
      activity: 'Started English Literature Quiz',
      score: null,
      time: '30 minutes ago',
      type: 'quiz_started',
      subject: 'English'
    },
    {
      childName: 'Sarah Smith',
      activity: 'Earned 120 reward points',
      score: null,
      time: '45 minutes ago',
      type: 'points_earned',
      subject: null
    }
  ]

  const weeklySchedule = [
    { day: 'Mon', quizzes: 2, subjects: ['Math', 'Science'] },
    { day: 'Tue', quizzes: 1, subjects: ['English'] },
    { day: 'Wed', quizzes: 3, subjects: ['History', 'Math', 'Physics'] },
    { day: 'Thu', quizzes: 2, subjects: ['Chemistry', 'English'] },
    { day: 'Fri', quizzes: 1, subjects: ['Biology'] },
    { day: 'Sat', quizzes: 0, subjects: [] },
    { day: 'Sun', quizzes: 2, subjects: ['Review', 'Practice'] }
  ]

  const subjectProgress = [
    { subject: 'Mathematics', progress: 87, color: '#3B82F6', trend: '+5%' },
    { subject: 'Science', progress: 92, color: '#10B981', trend: '+2%' },
    { subject: 'English', progress: 85, color: '#F59E0B', trend: '+8%' },
    { subject: 'History', progress: 78, color: '#8B5CF6', trend: '-1%' },
    { subject: 'Physics', progress: 94, color: '#EF4444', trend: '+12%' }
  ]

  const getActivityIcon = (type) => {
    switch (type) {
      case 'quiz_completed': return <CheckCircle className="w-5 h-5 text-green-600" />
      case 'achievement': return <Trophy className="w-5 h-5 text-yellow-600" />
      case 'quiz_started': return <Clock className="w-5 h-5 text-blue-600" />
      case 'points_earned': return <Award className="w-5 h-5 text-purple-600" />
      default: return <AlertCircle className="w-5 h-5 text-gray-600" />
    }
  }

  const getTrendColor = (trend) => {
    if (trend.startsWith('+')) return 'text-green-600'
    if (trend.startsWith('-')) return 'text-red-600'
    return 'text-gray-600'
  }

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-white rounded-xl p-6 text-black">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Parent Dashboard</h1>
            <p className="text-black mt-1">Monitor your children's learning progress and achievements</p>
          </div>
          <div className="hidden md:flex items-center space-x-4">
            <button className="flex items-center space-x-2 px-4 py-2 bg-white/20 rounded-lg hover:bg-white/30 transition-colors">
              <Bell className="w-4 h-4" />
              <span>Notifications</span>
            </button>
            <button className="flex items-center space-x-2 px-4 py-2 bg-white/20 rounded-lg hover:bg-white/30 transition-colors">
              <Download className="w-4 h-4" />
              <span>Reports</span>
            </button>
          </div>
        </div>
      </div>

      {/* Children Selection */}
      <div className="bg-white rounded-xl p-6 card-shadow">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Your Children</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {children.map((child) => (
            <div 
              key={child.id} 
              className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                selectedChild === child.id 
                  ? 'border-blue-500 bg-blue-50' 
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => setSelectedChild(child.id)}
            >
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold">{child.avatar}</span>
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900">{child.name}</h3>
                  <p className="text-sm text-gray-600">{child.grade} • {child.school}</p>
                  <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                    <span>{child.totalQuizzes} quizzes</span>
                    <span>{child.averageScore}% avg</span>
                    <span>#{child.rank} rank</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-green-600">{child.rewardPoints} pts</div>
                  <div className="text-xs text-gray-500">{child.lastActivity}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {overviewStats.map((stat, index) => {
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

      {/* Selected Child Details */}
      {currentChild && (
        <div className="bg-white rounded-xl p-6 card-shadow">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-xl">{currentChild.avatar}</span>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">{currentChild.name}</h2>
                <p className="text-gray-600">{currentChild.grade} • {currentChild.school}</p>
              </div>
            </div>
            <button 
              onClick={() => navigate('/child-profile')}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <User className="w-4 h-4" />
              <span>View Profile</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <BookOpen className="w-8 h-8 text-blue-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-blue-600">{currentChild.totalQuizzes}</div>
              <div className="text-sm text-gray-600">Total Quizzes</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <Target className="w-8 h-8 text-green-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-green-600">{currentChild.averageScore}%</div>
              <div className="text-sm text-gray-600">Average Score</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <Trophy className="w-8 h-8 text-purple-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-purple-600">#{currentChild.rank}</div>
              <div className="text-sm text-gray-600">Class Rank</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <Award className="w-8 h-8 text-orange-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-orange-600">{currentChild.rewardPoints}</div>
              <div className="text-sm text-gray-600">Reward Points</div>
            </div>
          </div>
        </div>
      )}

      {/* Charts Section */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Performance Comparison */}
        <div className="bg-white rounded-xl p-6 card-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Children Performance Comparison</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={childPerformance}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="john" stroke="#3B82F6" strokeWidth={2} name="John Smith" />
                <Line type="monotone" dataKey="sarah" stroke="#10B981" strokeWidth={2} name="Sarah Smith" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Subject Progress */}
        <div className="bg-white rounded-xl p-6 card-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Subject Progress ({currentChild?.name})</h3>
          <div className="space-y-4">
            {subjectProgress.map((subject, index) => (
              <div key={index}>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700">{subject.subject}</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-semibold" style={{ color: subject.color }}>
                      {subject.progress}%
                    </span>
                    <span className={`text-xs ${getTrendColor(subject.trend)}`}>
                      {subject.trend}
                    </span>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="h-2 rounded-full transition-all duration-500"
                    style={{ 
                      width: `${subject.progress}%`,
                      backgroundColor: subject.color 
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activities and Weekly Schedule */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Recent Activities */}
        <div className="bg-white rounded-xl p-6 card-shadow">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Recent Activities</h3>
            <button 
              onClick={() => navigate('/activity-log')}
              className="text-blue-600 hover:text-blue-700 flex items-center space-x-1"
            >
              <span>View All</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-4">
            {recentActivities.map((activity, index) => (
              <div key={index} className="flex items-start space-x-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                <div className="flex-shrink-0">
                  {getActivityIcon(activity.type)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-900">{activity.childName}</span>
                    <span className="text-xs text-gray-500">{activity.time}</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{activity.activity}</p>
                  {activity.score && (
                    <div className="flex items-center space-x-2 mt-1">
                      <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                        Score: {activity.score}%
                      </span>
                      {activity.subject && (
                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                          {activity.subject}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Weekly Schedule */}
        <div className="bg-white rounded-xl p-6 card-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">This Week's Schedule</h3>
          <div className="space-y-3">
            {weeklySchedule.map((day, index) => (
              <div key={index} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-sm font-medium text-blue-600">{day.day}</span>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-900">
                      {day.quizzes} {day.quizzes === 1 ? 'Quiz' : 'Quizzes'}
                    </div>
                    <div className="text-xs text-gray-600">
                      {day.subjects.length > 0 ? day.subjects.join(', ') : 'No activities'}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  {day.quizzes > 0 && (
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs text-white ${
                      day.quizzes > 2 ? 'bg-red-500' : day.quizzes > 1 ? 'bg-yellow-500' : 'bg-green-500'
                    }`}>
                      {day.quizzes}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl p-6 card-shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button 
            onClick={() => navigate('/child-reports')}
            className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors"
          >
            <BarChart3 className="w-8 h-8 text-blue-600 mb-2" />
            <span className="text-sm font-medium text-gray-700">View Reports</span>
          </button>
          <button 
            onClick={() => navigate('/schedule-quiz')}
            className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-green-300 hover:bg-green-50 transition-colors"
          >
            <Calendar className="w-8 h-8 text-green-600 mb-2" />
            <span className="text-sm font-medium text-gray-700">Schedule Quiz</span>
          </button>
          <button 
            onClick={() => navigate('/message-teacher')}
            className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-purple-300 hover:bg-purple-50 transition-colors"
          >
            <MessageSquare className="w-8 h-8 text-purple-600 mb-2" />
            <span className="text-sm font-medium text-gray-700">Message Teacher</span>
          </button>
          <button 
            onClick={() => navigate('/reward-wallet')}
            className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-orange-300 hover:bg-orange-50 transition-colors"
          >
            <Award className="w-8 h-8 text-orange-600 mb-2" />
            <span className="text-sm font-medium text-gray-700">Reward Wallet</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default ParentsDashboard