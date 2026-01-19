import { 
  Users, 
  FileText, 
  BookOpen, 
  CheckCircle,
  XCircle,
  Clock,
  TrendingUp,
  Award,
  Eye,
  Filter
} from 'lucide-react'
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const AdminDashboard = () => {
  const stats = [
    { 
      title: 'Active Teachers', 
      value: '124', 
      change: '+8%', 
      icon: Users,
      color: 'bg-blue-500'
    },
    { 
      title: 'Pending Approvals', 
      value: '23', 
      change: '-5%', 
      icon: Clock,
      color: 'bg-yellow-500'
    },
    { 
      title: 'Approved Quizzes', 
      value: '567', 
      change: '+15%', 
      icon: CheckCircle,
      color: 'bg-green-500'
    },
    { 
      title: 'Total Questions', 
      value: '8,945', 
      change: '+22%', 
      icon: BookOpen,
      color: 'bg-purple-500'
    }
  ]

  const approvalData = [
    { week: 'Week 1', approved: 45, rejected: 5, pending: 12 },
    { week: 'Week 2', approved: 52, rejected: 3, pending: 8 },
    { week: 'Week 3', approved: 48, rejected: 7, pending: 15 },
    { week: 'Week 4', approved: 61, rejected: 4, pending: 9 },
  ]

  const teacherPerformance = [
    { month: 'Jan', quizzes: 120, questions: 1200 },
    { month: 'Feb', quizzes: 135, questions: 1350 },
    { month: 'Mar', quizzes: 148, questions: 1480 },
    { month: 'Apr', quizzes: 162, questions: 1620 },
    { month: 'May', quizzes: 175, questions: 1750 },
    { month: 'Jun', quizzes: 189, questions: 1890 },
  ]

  const pendingApprovals = [
    {
      id: 1,
      title: 'Advanced Mathematics Quiz',
      teacher: 'Dr. Sarah Johnson',
      category: 'Mathematics',
      questions: 25,
      submittedAt: '2 hours ago',
      priority: 'high'
    },
    {
      id: 2,
      title: 'Physics Fundamentals',
      teacher: 'Prof. Michael Chen',
      category: 'Physics',
      questions: 30,
      submittedAt: '4 hours ago',
      priority: 'medium'
    },
    {
      id: 3,
      title: 'English Literature Review',
      teacher: 'Ms. Emily Davis',
      category: 'English',
      questions: 20,
      submittedAt: '6 hours ago',
      priority: 'low'
    },
    {
      id: 4,
      title: 'World History Timeline',
      teacher: 'Mr. Robert Wilson',
      category: 'History',
      questions: 35,
      submittedAt: '1 day ago',
      priority: 'medium'
    }
  ]

  const topTeachers = [
    { name: 'Dr. Sarah Johnson', quizzes: 45, rating: 4.9, students: 1250 },
    { name: 'Prof. Michael Chen', quizzes: 42, rating: 4.8, students: 1180 },
    { name: 'Ms. Emily Davis', quizzes: 38, rating: 4.7, students: 1050 },
    { name: 'Mr. Robert Wilson', quizzes: 35, rating: 4.6, students: 980 },
  ]

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800'
      case 'medium': return 'bg-yellow-100 text-yellow-800'
      case 'low': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-1">Manage teachers, approve content, and monitor platform activity.</p>
        </div>
        <div className="flex items-center space-x-3 mt-4 sm:mt-0">
          <button className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            <Filter className="w-4 h-4" />
            <span>Filter</span>
          </button>
          <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            <Eye className="w-4 h-4" />
            <span>View All</span>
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
                  <p className={`text-sm mt-1 ${stat.change.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                    {stat.change} from last month
                  </p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quiz Approval Trends */}
        <div className="bg-white rounded-xl p-6 card-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Quiz Approval Trends</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={approvalData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="week" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip />
              <Bar dataKey="approved" fill="#10B981" name="Approved" />
              <Bar dataKey="pending" fill="#F59E0B" name="Pending" />
              <Bar dataKey="rejected" fill="#EF4444" name="Rejected" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Teacher Performance */}
        <div className="bg-white rounded-xl p-6 card-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Teacher Performance</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={teacherPerformance}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip />
              <Line type="monotone" dataKey="quizzes" stroke="#3B82F6" strokeWidth={2} name="Quizzes Created" />
              <Line type="monotone" dataKey="questions" stroke="#8B5CF6" strokeWidth={2} name="Questions Added" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pending Approvals */}
        <div className="lg:col-span-2 bg-white rounded-xl p-6 card-shadow">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Pending Approvals</h3>
            <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm font-medium">
              {pendingApprovals.length} Pending
            </span>
          </div>
          <div className="space-y-4">
            {pendingApprovals.map((quiz) => (
              <div key={quiz.id} className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h4 className="font-medium text-gray-900">{quiz.title}</h4>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(quiz.priority)}`}>
                        {quiz.priority}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">by {quiz.teacher}</p>
                    <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                      <span>{quiz.category}</span>
                      <span>•</span>
                      <span>{quiz.questions} questions</span>
                      <span>•</span>
                      <span>{quiz.submittedAt}</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors">
                      <CheckCircle className="w-5 h-5" />
                    </button>
                    <button className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                      <XCircle className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <button className="w-full mt-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
            View All Pending Approvals
          </button>
        </div>

        {/* Top Teachers */}
        <div className="bg-white rounded-xl p-6 card-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Top Teachers</h3>
          <div className="space-y-4">
            {topTeachers.map((teacher, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-medium text-sm">
                      {teacher.name.split(' ').map(n => n[0]).join('')}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{teacher.name}</p>
                    <div className="flex items-center space-x-2 text-xs text-gray-500">
                      <span>{teacher.quizzes} quizzes</span>
                      <span>•</span>
                      <span>⭐ {teacher.rating}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">{teacher.students}</p>
                  <p className="text-xs text-gray-500">students</p>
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
          <button className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors">
            <CheckCircle className="w-8 h-8 text-blue-600 mb-2" />
            <span className="text-sm font-medium text-gray-900">Approve Quiz</span>
          </button>
          <button className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-green-300 hover:bg-green-50 transition-colors">
            <Users className="w-8 h-8 text-green-600 mb-2" />
            <span className="text-sm font-medium text-gray-900">Add Teacher</span>
          </button>
          <button className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-purple-300 hover:bg-purple-50 transition-colors">
            <BookOpen className="w-8 h-8 text-purple-600 mb-2" />
            <span className="text-sm font-medium text-gray-900">Question Bank</span>
          </button>
          <button className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-yellow-300 hover:bg-yellow-50 transition-colors">
            <Award className="w-8 h-8 text-yellow-600 mb-2" />
            <span className="text-sm font-medium text-gray-900">View Results</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard