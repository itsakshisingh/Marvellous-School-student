import { useState } from 'react'
import { 
  Search, 
  Filter, 
  Eye, 
  Download,
  Trophy,
  Users,
  BookOpen,
  Clock,
  Calendar,
  TrendingUp,
  Award,
  BarChart3,
  FileText,
  CheckCircle,
  XCircle,
  Star,
  MoreVertical
} from 'lucide-react'
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const Results = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterSubject, setFilterSubject] = useState('all')
  const [filterPeriod, setFilterPeriod] = useState('all')
  const [selectedResult, setSelectedResult] = useState(null)
  const [showDetailsModal, setShowDetailsModal] = useState(false)

  const quizResults = [
    {
      id: 1,
      quizTitle: 'Advanced Mathematics - Calculus',
      teacher: 'Dr. Sarah Johnson',
      subject: 'Mathematics',
      date: '2024-01-20',
      participants: 145,
      averageScore: 78.5,
      highestScore: 98,
      lowestScore: 45,
      passRate: 82,
      duration: '45 minutes',
      totalQuestions: 25,
      difficulty: 'Advanced',
      topPerformers: ['Alice Johnson - 98%', 'Bob Smith - 95%', 'Carol Davis - 93%']
    },
    {
      id: 2,
      quizTitle: 'Physics Fundamentals - Mechanics',
      teacher: 'Prof. Michael Chen',
      subject: 'Physics',
      date: '2024-01-19',
      participants: 128,
      averageScore: 71.2,
      highestScore: 94,
      lowestScore: 38,
      passRate: 75,
      duration: '50 minutes',
      totalQuestions: 30,
      difficulty: 'Intermediate',
      topPerformers: ['David Wilson - 94%', 'Emma Brown - 89%', 'Frank Miller - 87%']
    },
    {
      id: 3,
      quizTitle: 'English Literature - Shakespeare',
      teacher: 'Ms. Emily Davis',
      subject: 'English',
      date: '2024-01-18',
      participants: 98,
      averageScore: 84.3,
      highestScore: 96,
      lowestScore: 52,
      passRate: 89,
      duration: '35 minutes',
      totalQuestions: 20,
      difficulty: 'Intermediate',
      topPerformers: ['Grace Taylor - 96%', 'Henry Lee - 92%', 'Ivy Chen - 90%']
    },
    {
      id: 4,
      quizTitle: 'World History - Industrial Revolution',
      teacher: 'Mr. Robert Wilson',
      subject: 'History',
      date: '2024-01-17',
      participants: 156,
      averageScore: 76.8,
      highestScore: 99,
      lowestScore: 41,
      passRate: 78,
      duration: '40 minutes',
      totalQuestions: 35,
      difficulty: 'Beginner',
      topPerformers: ['Jack Anderson - 99%', 'Kate Thompson - 94%', 'Liam Garcia - 91%']
    },
    {
      id: 5,
      quizTitle: 'Chemistry Basics - Atomic Structure',
      teacher: 'Dr. Lisa Anderson',
      subject: 'Chemistry',
      date: '2024-01-16',
      participants: 134,
      averageScore: 69.4,
      highestScore: 93,
      lowestScore: 35,
      passRate: 71,
      duration: '40 minutes',
      totalQuestions: 28,
      difficulty: 'Beginner',
      topPerformers: ['Mia Rodriguez - 93%', 'Noah White - 88%', 'Olivia Martin - 85%']
    }
  ]

  const performanceData = [
    { subject: 'Mathematics', avgScore: 78.5, participants: 145, passRate: 82 },
    { subject: 'Physics', avgScore: 71.2, participants: 128, passRate: 75 },
    { subject: 'English', avgScore: 84.3, participants: 98, passRate: 89 },
    { subject: 'History', avgScore: 76.8, participants: 156, passRate: 78 },
    { subject: 'Chemistry', avgScore: 69.4, participants: 134, passRate: 71 }
  ]

  const weeklyTrends = [
    { week: 'Week 1', averageScore: 72, participants: 580, passRate: 76 },
    { week: 'Week 2', averageScore: 75, participants: 620, passRate: 79 },
    { week: 'Week 3', averageScore: 78, participants: 661, passRate: 81 },
    { week: 'Week 4', averageScore: 74, participants: 595, passRate: 77 }
  ]

  const scoreDistribution = [
    { range: '90-100', count: 89, percentage: 14 },
    { range: '80-89', count: 156, percentage: 25 },
    { range: '70-79', count: 198, percentage: 32 },
    { range: '60-69', count: 124, percentage: 20 },
    { range: '50-59', count: 45, percentage: 7 },
    { range: '0-49', count: 12, percentage: 2 }
  ]

  const stats = [
    { title: 'Total Participants', value: '661', change: '+12%', color: 'bg-blue-500', icon: Users },
    { title: 'Average Score', value: '76.2%', change: '+5.3%', color: 'bg-green-500', icon: TrendingUp },
    { title: 'Pass Rate', value: '79%', change: '+3.1%', color: 'bg-purple-500', icon: CheckCircle },
    { title: 'Completed Quizzes', value: '24', change: '+8%', color: 'bg-orange-500', icon: BookOpen }
  ]

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Beginner': return 'bg-green-100 text-green-800'
      case 'Intermediate': return 'bg-yellow-100 text-yellow-800'
      case 'Advanced': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getScoreColor = (score) => {
    if (score >= 85) return 'text-green-600'
    if (score >= 70) return 'text-yellow-600'
    return 'text-red-600'
  }

  const filteredResults = quizResults.filter(result => {
    const matchesSearch = result.quizTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         result.teacher.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesSubject = filterSubject === 'all' || result.subject === filterSubject
    return matchesSearch && matchesSubject
  })

  const handleViewDetails = (result) => {
    setSelectedResult(result)
    setShowDetailsModal(true)
  }

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#6B7280']

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Quiz Results & Analytics</h1>
          <p className="text-gray-600 mt-1">Analyze quiz performance and student achievements</p>
        </div>
        <div className="flex items-center space-x-3 mt-4 sm:mt-0">
          <button className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            <Download className="w-4 h-4" />
            <span>Export Results</span>
          </button>
          <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            <BarChart3 className="w-4 h-4" />
            <span>Generate Report</span>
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

      {/* Charts Section */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Performance by Subject */}
        <div className="bg-white rounded-xl p-6 card-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Performance by Subject</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="subject" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="avgScore" fill="#3B82F6" name="Average Score %" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weekly Trends */}
        <div className="bg-white rounded-xl p-6 card-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Weekly Performance Trends</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weeklyTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="week" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="averageScore" stroke="#10B981" strokeWidth={3} name="Avg Score %" />
                <Line type="monotone" dataKey="passRate" stroke="#8B5CF6" strokeWidth={3} name="Pass Rate %" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Score Distribution */}
        <div className="bg-white rounded-xl p-6 card-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Score Distribution</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={scoreDistribution}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="count"
                  label={({ range, percentage }) => `${range}: ${percentage}%`}
                >
                  {scoreDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pass Rate Overview */}
        <div className="bg-white rounded-xl p-6 card-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Pass Rate by Subject</h3>
          <div className="space-y-4">
            {performanceData.map((subject, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-900">{subject.subject}</span>
                    <span className="text-sm font-medium text-gray-700">{subject.passRate}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        subject.passRate >= 85 ? 'bg-green-500' :
                        subject.passRate >= 75 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${subject.passRate}%` }}
                    ></div>
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs text-gray-500">{subject.participants} participants</span>
                    <span className="text-xs text-gray-500">Avg: {subject.avgScore}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-xl p-6 card-shadow">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search quizzes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none w-64"
              />
            </div>
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-gray-400" />
              <select
                value={filterSubject}
                onChange={(e) => setFilterSubject(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option value="all">All Subjects</option>
                <option value="Mathematics">Mathematics</option>
                <option value="Physics">Physics</option>
                <option value="English">English</option>
                <option value="History">History</option>
                <option value="Chemistry">Chemistry</option>
              </select>
            </div>
          </div>
          <div className="text-sm text-gray-600">
            Showing {filteredResults.length} quiz results
          </div>
        </div>
      </div>

      {/* Results Table */}
      <div className="bg-white rounded-xl card-shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Recent Quiz Results</h2>
        </div>

        {/* Desktop Table */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quiz</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Teacher</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Participants</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Average Score</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Pass Rate</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredResults.map((result) => (
                <tr key={result.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{result.quizTitle}</div>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className="text-sm text-gray-500">{result.subject}</span>
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getDifficultyColor(result.difficulty)}`}>
                          {result.difficulty}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{result.teacher}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Users className="w-4 h-4 text-gray-400 mr-1" />
                      <span className="text-sm text-gray-900">{result.participants}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className={`text-sm font-medium ${getScoreColor(result.averageScore)}`}>
                      {result.averageScore}%
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className={`text-sm font-medium ${getScoreColor(result.passRate)}`}>
                      {result.passRate}%
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {result.date}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button 
                        onClick={() => handleViewDetails(result)}
                        className="p-1 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="p-1 text-green-600 hover:bg-green-50 rounded transition-colors">
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="lg:hidden divide-y divide-gray-200">
          {filteredResults.map((result) => (
            <div key={result.id} className="p-6">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900 mb-1">{result.quizTitle}</h3>
                  <p className="text-sm text-gray-600">{result.teacher} • {result.subject}</p>
                  <div className="flex items-center space-x-2 mt-2">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getDifficultyColor(result.difficulty)}`}>
                      {result.difficulty}
                    </span>
                  </div>
                </div>
                <button className="p-1 hover:bg-gray-100 rounded transition-colors">
                  <MoreVertical className="w-4 h-4 text-gray-400" />
                </button>
              </div>
              
              <div className="grid grid-cols-3 gap-4 mb-4">
                <div>
                  <p className="text-lg font-semibold text-gray-900">{result.participants}</p>
                  <p className="text-sm text-gray-500">Participants</p>
                </div>
                <div>
                  <p className={`text-lg font-semibold ${getScoreColor(result.averageScore)}`}>{result.averageScore}%</p>
                  <p className="text-sm text-gray-500">Avg Score</p>
                </div>
                <div>
                  <p className={`text-lg font-semibold ${getScoreColor(result.passRate)}`}>{result.passRate}%</p>
                  <p className="text-sm text-gray-500">Pass Rate</p>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">{result.date}</span>
                <button 
                  onClick={() => handleViewDetails(result)}
                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  <Eye className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Details Modal */}
      {showDetailsModal && selectedResult && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">Quiz Result Details</h2>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="p-1 hover:bg-gray-100 rounded transition-colors"
              >
                <XCircle className="w-5 h-5 text-gray-400" />
              </button>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Quiz Info */}
              <div className="lg:col-span-2 space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">{selectedResult.quizTitle}</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Teacher:</span>
                      <p className="font-medium">{selectedResult.teacher}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Subject:</span>
                      <p className="font-medium">{selectedResult.subject}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Date:</span>
                      <p className="font-medium">{selectedResult.date}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Duration:</span>
                      <p className="font-medium">{selectedResult.duration}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Questions:</span>
                      <p className="font-medium">{selectedResult.totalQuestions}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Difficulty:</span>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getDifficultyColor(selectedResult.difficulty)}`}>
                        {selectedResult.difficulty}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Top Performers</h4>
                  <div className="space-y-2">
                    {selectedResult.topPerformers.map((performer, index) => (
                      <div key={index} className="flex items-center space-x-3 p-2 bg-gray-50 rounded-lg">
                        <div className="w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center">
                          <span className="text-xs font-bold text-white">{index + 1}</span>
                        </div>
                        <span className="text-sm text-gray-900">{performer}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Statistics */}
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900">Performance Statistics</h4>
                <div className="space-y-4">
                  <div className="p-4 bg-blue-50 rounded-lg text-center">
                    <Users className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-blue-600">{selectedResult.participants}</p>
                    <p className="text-sm text-gray-600">Participants</p>
                  </div>
                  
                  <div className="p-4 bg-green-50 rounded-lg text-center">
                    <TrendingUp className="w-8 h-8 text-green-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-green-600">{selectedResult.averageScore}%</p>
                    <p className="text-sm text-gray-600">Average Score</p>
                  </div>
                  
                  <div className="p-4 bg-purple-50 rounded-lg text-center">
                    <CheckCircle className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-purple-600">{selectedResult.passRate}%</p>
                    <p className="text-sm text-gray-600">Pass Rate</p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="p-3 bg-gray-50 rounded text-center">
                      <p className="font-bold text-gray-900">{selectedResult.highestScore}%</p>
                      <p className="text-gray-600">Highest</p>
                    </div>
                    <div className="p-3 bg-gray-50 rounded text-center">
                      <p className="font-bold text-gray-900">{selectedResult.lowestScore}%</p>
                      <p className="text-gray-600">Lowest</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-3 mt-6">
              <button
                onClick={() => setShowDetailsModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Close
              </button>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                Download Report
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Results