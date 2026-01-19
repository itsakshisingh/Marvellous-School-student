import { 
  Users, 
  BookOpen, 
  FileText, 
  TrendingUp, 
  DollarSign,
  Award,
  Activity,
  Calendar,
  Eye,
  UserPlus
} from 'lucide-react'
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import SuperAdminRegister from '../components/SuperAdminRegister'

const SuperAdminDashboard = () => {
  const navigate = useNavigate()
  const [showRegisterModal, setShowRegisterModal] = useState(false)
  const [totalUsers, setTotalUsers] = useState(0)
  const [loading, setLoading] = useState(true)
  const [usersList, setUsersList] = useState([])
  const [error, setError] = useState('')
  const [revenueData, setRevenueData] = useState([])
  const [totalRevenue, setTotalRevenue] = useState(0)
  const [recentPayments, setRecentPayments] = useState([])
  const [revenueLoading, setRevenueLoading] = useState(false)
  const [categoriesData, setCategoriesData] = useState([])
  const [categoriesLoading, setCategoriesLoading] = useState(false)
  const [recentActivities, setRecentActivities] = useState([])
  const [activitiesLoading, setActivitiesLoading] = useState(false)
  const [recentUsers, setRecentUsers] = useState([])
  const [recentUsersLoading, setRecentUsersLoading] = useState(false)
  
  // Function to get auth token
  const getAuthToken = () => {
    // Try to get from localStorage first (recommended for production)
    const storedToken = localStorage.getItem('accessToken')
    if (storedToken) {
      return storedToken
    }
    
    // Fallback to your updated token (for testing)
    return 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5NjM2MzVjNzM1YWM1NGExMWVlNjQ2MyIsInJvbGUiOiJzdXBlcl9hZG1pbiIsImlhdCI6MTc2ODE5NzEyNiwiZXhwIjoxNzY4MTk4MDI2fQ.vk0ptJaN-1qIutn-0DaHi5nshjv6tyDbngFa_hBf-qg'
  }

  // Function to fetch recent activities
  const fetchRecentActivities = async () => {
    try {
      setActivitiesLoading(true)
      const token = getAuthToken()
      
      const response = await fetch('https://a2.onetradebot.com/api/activities/recent?limit=10', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      if (response.ok) {
        const activities = await response.json()
        setRecentActivities(activities)
      } else {
        console.error('Failed to fetch activities:', response.statusText)
        // Fallback to default activities
        setRecentActivities([
          { id: 1, action: 'New teacher registered', user: 'John Doe', time: '2 hours ago', type: 'user' },
          { id: 2, action: 'Quiz approved', user: 'Math Quiz #45', time: '3 hours ago', type: 'quiz' },
          { id: 3, action: 'Payment received', user: '$299 from premium user', time: '5 hours ago', type: 'payment' },
          { id: 4, action: 'New category created', user: 'Advanced Physics', time: '1 day ago', type: 'category' },
        ])
      }
    } catch (error) {
      console.error('Error fetching activities:', error)
      setRecentActivities([])
    } finally {
      setActivitiesLoading(false)
    }
  }

  // Function to fetch recent users (enhanced)
  const fetchRecentUsers = async () => {
    try {
      setRecentUsersLoading(true)
      const token = getAuthToken()
      
      const response = await fetch('https://a2.onetradebot.com/api/users/recent?limit=5&days=30', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      if (response.ok) {
        const recentUsersData = await response.json()
        setRecentUsers(recentUsersData)
        console.log('Recent users fetched:', recentUsersData) // Debug log
      } else {
        console.error('Failed to fetch recent users:', response.statusText)
        const errorData = await response.json().catch(() => ({ message: 'Unknown error' }))
        console.error('Recent users API error:', errorData)
        // Fallback to empty array
        setRecentUsers([])
      }
    } catch (error) {
      console.error('Error fetching recent users:', error)
      setRecentUsers([])
    } finally {
      setRecentUsersLoading(false)
    }
  }

  // Function to fetch recent payments (enhanced)
  const fetchRecentPayments = async () => {
    try {
      const token = getAuthToken()
      
      const response = await fetch('https://a2.onetradebot.com/api/payments/recent?limit=10&days=30&status=completed', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      if (response.ok) {
        const payments = await response.json()
        setRecentPayments(payments)
      }
    } catch (error) {
      console.error('Error fetching recent payments:', error)
    }
  }

  // Function to fetch revenue data
  const fetchRevenueData = async () => {
    try {
      setRevenueLoading(true)
      const token = getAuthToken()
      
      const response = await fetch('https://a2.onetradebot.com/api/payments/revenue-stats', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      if (response.ok) {
        const data = await response.json()
        setTotalRevenue(data.totalRevenue || 0)
        setRecentPayments(data.recentPayments || [])
        
        // Transform monthly revenue data for chart
        if (data.monthlyRevenue && data.monthlyRevenue.length > 0) {
          const chartData = data.monthlyRevenue.map(item => ({
            month: getMonthName(item._id.month),
            revenue: item.revenue,
            users: item.transactions * 10 // Approximate users from transactions
          }))
          setRevenueData(chartData)
        } else {
          // Fallback to default data if no revenue data
          setRevenueData([
            { month: 'Jan', revenue: 0, users: 0 },
            { month: 'Feb', revenue: 0, users: 0 },
            { month: 'Mar', revenue: 0, users: 0 },
            { month: 'Apr', revenue: 0, users: 0 },
            { month: 'May', revenue: 0, users: 0 },
            { month: 'Jun', revenue: 0, users: 0 },
          ])
        }
      } else {
        console.error('Failed to fetch revenue data:', response.statusText)
        // Keep default values on error
        setTotalRevenue(0)
        setRevenueData([])
      }
    } catch (error) {
      console.error('Error fetching revenue:', error)
      setTotalRevenue(0)
    } finally {
      setRevenueLoading(false)
    }
  }

  // Helper function to convert month number to name
  const getMonthName = (monthNumber) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    return months[monthNumber - 1] || 'Unknown'
  }

  // Function to fetch categories data
  const fetchCategoriesData = async () => {
    try {
      setCategoriesLoading(true)
      const token = getAuthToken()
      
      const response = await fetch('https://a2.onetradebot.com/api/categories/stats', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      if (response.ok) {
        const categories = await response.json()
        
        // Transform categories data for pie chart
        const colors = ['#3B82F6', '#10B981', '#8B5CF6', '#F59E0B', '#EF4444', '#06B6D4', '#F97316', '#84CC16']
        const chartData = categories.map((category, index) => ({
          name: category.name,
          value: category.percentage || 0,
          color: colors[index % colors.length],
          id: category._id,
          isActive: category.isActive,
          description: category.description,
          examCount: category.examCount,
          questionCount: category.questionCount
        }))
        
        setCategoriesData(chartData)
      } else {
        console.error('Failed to fetch categories:', response.statusText)
        // Fallback to default data
        setCategoriesData([
          { name: 'Mathematics', value: 35, color: '#3B82F6', examCount: 0, questionCount: 0 },
          { name: 'Science', value: 25, color: '#10B981', examCount: 0, questionCount: 0 },
          { name: 'English', value: 20, color: '#8B5CF6', examCount: 0, questionCount: 0 },
          { name: 'History', value: 20, color: '#F59E0B', examCount: 0, questionCount: 0 },
        ])
      }
    } catch (error) {
      console.error('Error fetching categories:', error)
      setCategoriesData([])
    } finally {
      setCategoriesLoading(false)
    }
  }
  
  // Function to fetch users data
  const fetchUsersData = async () => {
    try {
      setLoading(true)
      setError('')
      
      const token = getAuthToken()
      
      const response = await fetch('https://a2.onetradebot.com/api/users/list', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      if (response.ok) {
        const users = await response.json()
        setUsersList(users)
        setTotalUsers(users.length)
        setError('')
      } else if (response.status === 401) {
        setError('Unauthorized: Please login again')
        // Optionally redirect to login
        // navigate('/login')
      } else {
        const errorData = await response.json().catch(() => ({ message: 'Unknown error' }))
        setError(`Failed to fetch users: ${errorData.message || response.statusText}`)
        setTotalUsers(0)
      }
    } catch (error) {
      console.error('Error fetching users:', error)
      setError('Network error: Please check if backend server is running on a2.onetradebot.com')
      setTotalUsers(0)
    } finally {
      setLoading(false)
    }
  }

  // Fetch data on component mount
  useEffect(() => {
    fetchUsersData()
    fetchRecentUsers()
    fetchRevenueData()
    fetchCategoriesData()
    fetchRecentActivities()
  }, [])

  // Function to refresh all data
  const refreshAllData = async () => {
    await Promise.all([
      fetchUsersData(), 
      fetchRecentUsers(),
      fetchRevenueData(), 
      fetchRecentPayments(),
      fetchCategoriesData(),
      fetchRecentActivities()
    ])
  }
  // Calculate additional stats from users data
  const getActiveTeachers = () => {
    return usersList.filter(user => user.role === 'teacher' && user.isActive).length
  }

  const getStudentCount = () => {
    return usersList.filter(user => user.role === 'student').length
  }

  const stats = [
    { 
      title: 'Total Users', 
      value: loading ? 'Loading...' : totalUsers.toLocaleString(), 
      change: '+12%', 
      icon: Users,
      color: 'bg-blue-500'
    },
    { 
      title: 'Active Teachers', 
      value: loading ? 'Loading...' : getActiveTeachers().toString(), 
      change: '+8%', 
      icon: BookOpen,
      color: 'bg-green-500'
    },
    { 
      title: 'Total Students', 
      value: loading ? 'Loading...' : getStudentCount().toString(), 
      change: '+15%', 
      icon: FileText,
      color: 'bg-purple-500'
    },
    { 
      title: 'Revenue', 
      value: revenueLoading ? 'Loading...' : `$${totalRevenue.toLocaleString()}`, 
      change: '+23%', 
      icon: DollarSign,
      color: 'bg-yellow-500'
    }
  ]

  // Default activities if API fails

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Super Admin Dashboard</h1>
          <p className="text-gray-600 mt-1">Welcome back! Here's what's happening with your platform.</p>
          {error && (
            <div className="mt-2 p-2 bg-red-100 border border-red-300 rounded-md">
              <p className="text-sm text-red-700">Users: {error}</p>
            </div>
          )}
          {revenueLoading && (
            <div className="mt-2 p-2 bg-blue-100 border border-blue-300 rounded-md">
              <p className="text-sm text-blue-700">Loading revenue data...</p>
            </div>
          )}
        </div>
        <div className="flex items-center space-x-3 mt-4 sm:mt-0">
          <button 
            onClick={refreshAllData}
            disabled={loading || revenueLoading || categoriesLoading || activitiesLoading || recentUsersLoading}
            className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            <Calendar className="w-4 h-4" />
            <span>{loading || revenueLoading || categoriesLoading || activitiesLoading || recentUsersLoading ? 'Refreshing...' : 'Refresh Data'}</span>
          </button>
          <button className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            <Calendar className="w-4 h-4" />
            <span>Last 30 days</span>
          </button>
          <button 
            onClick={() => navigate('/analytics')}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Eye className="w-4 h-4" />
            <span>View Reports</span>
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
                  <p className="text-sm text-green-600 mt-1">{stat.change} from last month</p>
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
        {/* Revenue Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl p-6 card-shadow">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Revenue Overview</h3>
            <div className="flex items-center space-x-4 text-sm">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="text-gray-600">Revenue</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                <span className="text-gray-600">Users</span>
              </div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.1}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip />
              <Area type="monotone" dataKey="revenue" stroke="#3B82F6" fillOpacity={1} fill="url(#colorRevenue)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Category Distribution */}
        <div className="bg-white rounded-xl p-6 card-shadow">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Quiz Categories</h3>
            <button 
              onClick={() => navigate('/categories')}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              Manage Categories
            </button>
          </div>
          {categoriesLoading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
            </div>
          ) : categoriesData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoriesData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {categoriesData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value, name) => [`${value}%`, name]} />
                </PieChart>
              </ResponsiveContainer>
              <div className="mt-4 space-y-2">
                {categoriesData.map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex items-center space-x-3">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                      <div>
                        <span className="text-sm font-medium text-gray-900">{item.name}</span>
                        {item.description && (
                          <p className="text-xs text-gray-500">{item.description}</p>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-medium text-gray-900">{item.value}%</span>
                      <div className="text-xs text-gray-500">
                        <span>{item.examCount || 0} exams</span>
                        {item.questionCount !== undefined && (
                          <span className="ml-1">• {item.questionCount} questions</span>
                        )}
                      </div>
                      {item.isActive !== undefined && (
                        <p className="text-xs text-gray-500 mt-1">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                            item.isActive 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {item.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="text-center text-gray-500 py-16">
              <BookOpen className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>No categories found</p>
              <p className="text-sm">Create categories to see quiz distribution</p>
              <button 
                onClick={() => navigate('/categories')}
                className="mt-3 text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                Add Categories
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Recent Activities & Recent Users & Recent Payments */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activities */}
        <div className="bg-white rounded-xl p-6 card-shadow">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Recent Activities</h3>
            <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">View All</button>
          </div>
          {activitiesLoading ? (
            <div className="flex justify-center items-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : recentActivities.length > 0 ? (
            <div className="space-y-4">
              {recentActivities.slice(0, 4).map((activity) => (
                <div key={activity.id} className="flex items-start space-x-4 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className={`w-2 h-2 rounded-full mt-2 ${
                    activity.type === 'payment' ? 'bg-green-500' :
                    activity.type === 'user' ? 'bg-blue-500' :
                    activity.type === 'quiz' ? 'bg-purple-500' :
                    'bg-gray-500'
                  }`}></div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-900">{activity.action}</p>
                    <p className="text-sm text-gray-600">{activity.user}</p>
                    {activity.userEmail && (
                      <p className="text-xs text-gray-500">{activity.userEmail}</p>
                    )}
                  </div>
                  <span className="text-xs text-gray-500">{activity.time}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-gray-500 py-8">
              <Activity className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>No recent activities</p>
              <p className="text-sm">Activities will appear here</p>
            </div>
          )}
        </div>

        {/* Recent Users */}
        <div className="bg-white rounded-xl p-6 card-shadow">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Recent Users</h3>
            <button 
              onClick={() => navigate('/manage-users')}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              View All
            </button>
          </div>
          {recentUsersLoading ? (
            <div className="flex justify-center items-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : recentUsers.length > 0 ? (
            <div className="space-y-4">
              {recentUsers.slice(0, 4).map((user) => (
                <div key={user._id} className="flex items-center space-x-4 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                    {user.name?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{user.name}</p>
                    <p className="text-sm text-gray-600">{user.email}</p>
                    {user.timeAgo && (
                      <p className="text-xs text-gray-500">Joined {user.timeAgo}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      user.role === 'super_admin' ? 'bg-red-100 text-red-800' :
                      user.role === 'admin' ? 'bg-orange-100 text-orange-800' :
                      user.role === 'teacher' ? 'bg-green-100 text-green-800' :
                      user.role === 'student' ? 'bg-blue-100 text-blue-800' :
                      user.role === 'parent' ? 'bg-purple-100 text-purple-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {user.role?.replace('_', ' ') || 'Unknown'}
                    </span>
                    {user.isNew && (
                      <p className="text-xs text-green-600 mt-1 font-medium">New</p>
                    )}
                  </div>
                </div>
              ))}
              {recentUsers.length === 0 && (
                <div className="text-center text-gray-500 py-4">
                  <p className="text-sm">No users registered in the last 30 days</p>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center text-gray-500 py-8">
              <Users className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>No recent users found</p>
              <p className="text-sm">New user registrations will appear here</p>
              <button 
                onClick={fetchRecentUsers}
                className="mt-3 text-blue-600 hover:text-blue-700 text-sm font-medium"
              >
                Refresh Users
              </button>
            </div>
          )}
        </div>

        {/* Recent Payments */}
        <div className="bg-white rounded-xl p-6 card-shadow">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Recent Payments</h3>
            <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">View All</button>
          </div>
          {revenueLoading ? (
            <div className="flex justify-center items-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
            </div>
          ) : recentPayments.length > 0 ? (
            <div className="space-y-4">
              {recentPayments.slice(0, 4).map((payment) => (
                <div key={payment._id} className="flex items-center space-x-4 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                    <DollarSign className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">${payment.amount}</p>
                    <p className="text-sm text-gray-600">{payment.userId?.name || 'Unknown User'}</p>
                    <p className="text-xs text-gray-500">{payment.paymentType}</p>
                    {payment.timeAgo && (
                      <p className="text-xs text-gray-500">{payment.timeAgo}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      payment.status === 'completed' ? 'bg-green-100 text-green-800' :
                      payment.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {payment.status}
                    </span>
                    {payment.isRecent && (
                      <p className="text-xs text-green-600 mt-1 font-medium">New</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-gray-500 py-8">
              <DollarSign className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>No payments found</p>
              <p className="text-sm">Revenue data will appear here</p>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl p-6 card-shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button 
            onClick={() => setShowRegisterModal(true)}
            className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors"
          >
            <UserPlus className="w-8 h-8 text-blue-600 mb-2" />
            <span className="text-sm font-medium text-gray-900">Add Super Admin</span>
          </button>
          <button className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-green-300 hover:bg-green-50 transition-colors">
            <BookOpen className="w-8 h-8 text-green-600 mb-2" />
            <span className="text-sm font-medium text-gray-900">New Category</span>
          </button>
          <button className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-purple-300 hover:bg-purple-50 transition-colors">
            <Award className="w-8 h-8 text-purple-600 mb-2" />
            <span className="text-sm font-medium text-gray-900">Set Rewards</span>
          </button>
          <button className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-yellow-300 hover:bg-yellow-50 transition-colors">
            <Activity className="w-8 h-8 text-yellow-600 mb-2" />
            <span className="text-sm font-medium text-gray-900">View Analytics</span>
          </button>
        </div>
      </div>

      {/* Super Admin Registration Modal */}
      {showRegisterModal && (
        <SuperAdminRegister onClose={() => setShowRegisterModal(false)} />
      )}
    </div>
  )
}

export default SuperAdminDashboard