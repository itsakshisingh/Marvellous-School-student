import { useState } from 'react'
import { 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  PieChart, 
  Pie, 
  Cell,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts'
import { 
  Users, 
  TrendingUp, 
  Calendar,
  Eye,
  Clock,
  Award,
  Download,
  Filter,
  RefreshCw,
  ChevronDown,
  Activity,
  BookOpen,
  Target
} from 'lucide-react'

const Analytics = () => {
  const [dateRange, setDateRange] = useState('7d')
  const [activeMetric, setActiveMetric] = useState('users')

  // Sample data for charts
  const userActivityData = [
    { name: 'Mon', users: 1200, sessions: 1800, quizzes: 450 },
    { name: 'Tue', users: 1400, sessions: 2100, quizzes: 520 },
    { name: 'Wed', users: 1100, sessions: 1650, quizzes: 380 },
    { name: 'Thu', users: 1600, sessions: 2400, quizzes: 610 },
    { name: 'Fri', users: 1350, sessions: 2025, quizzes: 490 },
    { name: 'Sat', users: 900, sessions: 1350, quizzes: 320 },
    { name: 'Sun', users: 800, sessions: 1200, quizzes: 280 }
  ]

  const revenueData = [
    { month: 'Jan', revenue: 12000, subscriptions: 45 },
    { month: 'Feb', revenue: 15000, subscriptions: 52 },
    { month: 'Mar', revenue: 18000, subscriptions: 61 },
    { month: 'Apr', revenue: 22000, subscriptions: 78 },
    { month: 'May', revenue: 25000, subscriptions: 85 },
    { month: 'Jun', revenue: 28000, subscriptions: 92 }
  ]

  const planDistributionData = [
    { name: 'Basic', value: 45, users: 450, color: '#3B82F6' },
    { name: 'Premium', value: 35, users: 350, color: '#10B981' },
    { name: 'Pro', value: 20, users: 200, color: '#8B5CF6' }
  ]

  const topSubjectsData = [
    { subject: 'Mathematics', quizzes: 156, avgScore: 85, participants: 1240 },
    { subject: 'Science', quizzes: 142, avgScore: 78, participants: 1100 },
    { subject: 'English', quizzes: 128, avgScore: 82, participants: 980 },
    { subject: 'History', quizzes: 94, avgScore: 76, participants: 750 },
    { subject: 'Geography', quizzes: 86, avgScore: 79, participants: 680 }
  ]

  const stats = [
    { 
      title: 'Total Users', 
      value: '12,847', 
      change: '+12.5%', 
      changeType: 'increase',
      icon: Users,
      color: 'bg-blue-500' 
    },
    { 
      title: 'Active Sessions', 
      value: '3,428', 
      change: '+8.2%', 
      changeType: 'increase',
      icon: Activity,
      color: 'bg-green-500' 
    },
    { 
      title: 'Quiz Completions', 
      value: '8,924', 
      change: '+15.7%', 
      changeType: 'increase',
      icon: Target,
      color: 'bg-purple-500' 
    },
    { 
      title: 'Avg. Session Time', 
      value: '24m 32s', 
      change: '+3.1%', 
      changeType: 'increase',
      icon: Clock,
      color: 'bg-orange-500' 
    }
  ]

  const engagementMetrics = [
    { metric: 'Daily Active Users', value: '8,247', trend: '+5.2%', trendType: 'up' },
    { metric: 'Session Duration', value: '24m 32s', trend: '+3.1%', trendType: 'up' },
    { metric: 'Bounce Rate', value: '23.5%', trend: '-2.8%', trendType: 'down' },
    { metric: 'Quiz Completion Rate', value: '87.3%', trend: '+4.5%', trendType: 'up' },
    { metric: 'User Retention (7-day)', value: '68.2%', trend: '+1.9%', trendType: 'up' },
    { metric: 'Average Quiz Score', value: '78.6%', trend: '+2.3%', trendType: 'up' }
  ]

  return (
    <div className="p-3 space-y-4">
      {/* Header */}
      <div className="flex flex-col space-y-3 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Analytics Dashboard</h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1">Monitor platform performance and user engagement</p>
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

      {/* Key Stats */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <div key={index} className="bg-white rounded-xl p-4 card-shadow hover:card-shadow-lg transition-all duration-200">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                  <div className="flex items-center mt-2">
                    <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                    <span className="text-xs text-green-600">{stat.change}</span>
                  </div>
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
        {/* User Activity Chart */}
        <div className="bg-white rounded-xl p-4 card-shadow">
          <div className="flex flex-col space-y-3 sm:flex-row sm:items-center sm:justify-between sm:space-y-0 mb-4">
            <h3 className="text-lg font-semibold text-gray-900">User Activity</h3>
            <div className="flex flex-wrap gap-2">
              <button 
                onClick={() => setActiveMetric('users')}
                className={`px-3 py-1 text-sm rounded-lg transition-colors ${
                  activeMetric === 'users' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                Users
              </button>
              <button 
                onClick={() => setActiveMetric('sessions')}
                className={`px-3 py-1 text-sm rounded-lg transition-colors ${
                  activeMetric === 'sessions' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                Sessions
              </button>
              <button 
                onClick={() => setActiveMetric('quizzes')}
                className={`px-3 py-1 text-sm rounded-lg transition-colors ${
                  activeMetric === 'quizzes' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                Quizzes
              </button>
            </div>
          </div>
          <div className="h-64 lg:h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={userActivityData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar 
                  dataKey={activeMetric} 
                  fill="#3B82F6" 
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Revenue Chart */}
        <div className="bg-white rounded-xl p-4 card-shadow">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Revenue Growth</h3>
            <div className="text-sm text-gray-600">Monthly</div>
          </div>
          <div className="h-64 lg:h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value, name) => [`$${value}`, name === 'revenue' ? 'Revenue' : 'Subscriptions']} />
                <Line 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#10B981" 
                  strokeWidth={3}
                  dot={{ fill: '#10B981', strokeWidth: 2, r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Additional Charts Section */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Plan Distribution */}
        <div className="bg-white rounded-xl p-4 card-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Subscription Plans</h3>
          <div className="h-64 lg:h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={planDistributionData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, value }) => `${name} ${value}%`}
                >
                  {planDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 space-y-2">
            {planDistributionData.map((plan, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className={`w-3 h-3 rounded-full`} style={{ backgroundColor: plan.color }}></div>
                  <span className="text-sm text-gray-700">{plan.name}</span>
                </div>
                <div className="text-sm text-gray-600">{plan.users} users</div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Subjects */}
        <div className="bg-white rounded-xl p-4 card-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Performing Subjects</h3>
          <div className="space-y-3">
            {topSubjectsData.map((subject, index) => (
              <div key={index} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">{subject.subject}</h4>
                  <div className="flex flex-wrap gap-2 mt-1">
                    <span className="text-sm text-gray-600">{subject.quizzes} quizzes</span>
                    <span className="text-sm text-gray-600">{subject.participants} participants</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-semibold text-green-600">{subject.avgScore}%</div>
                  <div className="text-sm text-gray-500">Avg Score</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Engagement Metrics */}
      <div className="bg-white rounded-xl p-4 card-shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Engagement Metrics</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {engagementMetrics.map((metric, index) => (
            <div key={index} className="p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">{metric.metric}</p>
                  <p className="text-xl font-bold text-gray-900 mt-1">{metric.value}</p>
                </div>
                <div className={`flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                  metric.trendType === 'up' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  <TrendingUp className={`w-3 h-3 mr-1 ${
                    metric.trendType === 'up' ? 'text-green-600' : 'text-red-600 transform rotate-180'
                  }`} />
                  {metric.trend}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Insights */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Recent Activity */}
        <div className="bg-white rounded-xl p-4 card-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
          <div className="space-y-4">
            <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                <Users className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">245 new users registered today</p>
                <p className="text-xs text-gray-600">2 hours ago</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg">
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                <Target className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">1,234 quizzes completed this hour</p>
                <p className="text-xs text-gray-600">1 hour ago</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3 p-3 bg-purple-50 rounded-lg">
              <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                <Award className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">56 users achieved perfect scores</p>
                <p className="text-xs text-gray-600">3 hours ago</p>
              </div>
            </div>
          </div>
        </div>

        {/* Performance Summary */}
        <div className="bg-white rounded-xl p-4 card-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Summary</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
              <div>
                <p className="text-sm font-medium text-gray-900">System Uptime</p>
                <p className="text-xs text-gray-600">Last 30 days</p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-green-600">99.9%</p>
                <p className="text-xs text-gray-500">Excellent</p>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
              <div>
                <p className="text-sm font-medium text-gray-900">Average Response Time</p>
                <p className="text-xs text-gray-600">API endpoints</p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-blue-600">245ms</p>
                <p className="text-xs text-gray-500">Good</p>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
              <div>
                <p className="text-sm font-medium text-gray-900">User Satisfaction</p>
                <p className="text-xs text-gray-600">Based on feedback</p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-purple-600">4.8/5</p>
                <p className="text-xs text-gray-500">Excellent</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Analytics