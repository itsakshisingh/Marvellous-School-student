import { useState } from 'react'
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  Eye, 
  Filter, 
  Search,
  BookOpen,
  Users,
  Calendar,
  FileText,
  AlertCircle,
  MoreVertical,
  Download,
  Star
} from 'lucide-react'

const QuizApprovals = () => {
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterPriority, setFilterPriority] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedQuiz, setSelectedQuiz] = useState(null)
  const [showPreviewModal, setShowPreviewModal] = useState(false)

  const pendingQuizzes = [
    {
      id: 1,
      title: 'Advanced Mathematics Quiz - Calculus',
      teacher: {
        name: 'Dr. Sarah Johnson',
        email: 'sarah.j@school.edu',
        avatar: 'SJ'
      },
      category: 'Mathematics',
      subject: 'Calculus',
      difficulty: 'Advanced',
      questions: 25,
      estimatedTime: '45 minutes',
      submittedAt: '2024-01-20 10:30 AM',
      priority: 'high',
      status: 'pending',
      description: 'Comprehensive calculus quiz covering derivatives, integrals, and applications',
      tags: ['Derivatives', 'Integrals', 'Applications'],
      targetAudience: 'Grade 12, University Prep'
    },
    {
      id: 2,
      title: 'Physics Fundamentals - Mechanics',
      teacher: {
        name: 'Prof. Michael Chen',
        email: 'michael.c@school.edu',
        avatar: 'MC'
      },
      category: 'Science',
      subject: 'Physics',
      difficulty: 'Intermediate',
      questions: 30,
      estimatedTime: '50 minutes',
      submittedAt: '2024-01-20 08:15 AM',
      priority: 'medium',
      status: 'pending',
      description: 'Fundamental physics concepts including motion, forces, and energy',
      tags: ['Motion', 'Forces', 'Energy', 'Kinematics'],
      targetAudience: 'Grade 11'
    },
    {
      id: 3,
      title: 'English Literature Review - Shakespeare',
      teacher: {
        name: 'Ms. Emily Davis',
        email: 'emily.d@school.edu',
        avatar: 'ED'
      },
      category: 'Literature',
      subject: 'English',
      difficulty: 'Intermediate',
      questions: 20,
      estimatedTime: '35 minutes',
      submittedAt: '2024-01-19 04:20 PM',
      priority: 'low',
      status: 'pending',
      description: 'Analysis of Shakespeare\'s major works including themes and characters',
      tags: ['Shakespeare', 'Drama', 'Poetry', 'Analysis'],
      targetAudience: 'Grade 10-12'
    },
    {
      id: 4,
      title: 'World History Timeline - Industrial Revolution',
      teacher: {
        name: 'Mr. Robert Wilson',
        email: 'robert.w@school.edu',
        avatar: 'RW'
      },
      category: 'History',
      subject: 'World History',
      difficulty: 'Beginner',
      questions: 35,
      estimatedTime: '40 minutes',
      submittedAt: '2024-01-19 02:45 PM',
      priority: 'medium',
      status: 'pending',
      description: 'Comprehensive overview of the Industrial Revolution and its impact',
      tags: ['Industrial Revolution', 'Technology', 'Social Change'],
      targetAudience: 'Grade 9-10'
    },
    {
      id: 5,
      title: 'Chemistry Basics - Atomic Structure',
      teacher: {
        name: 'Dr. Lisa Anderson',
        email: 'lisa.a@school.edu',
        avatar: 'LA'
      },
      category: 'Science',
      subject: 'Chemistry',
      difficulty: 'Beginner',
      questions: 28,
      estimatedTime: '40 minutes',
      submittedAt: '2024-01-19 11:30 AM',
      priority: 'high',
      status: 'pending',
      description: 'Introduction to atomic structure, elements, and periodic table',
      tags: ['Atoms', 'Elements', 'Periodic Table', 'Electrons'],
      targetAudience: 'Grade 9-11'
    }
  ]

  const stats = [
    { title: 'Total Pending', value: pendingQuizzes.length, color: 'bg-yellow-500', icon: Clock },
    { title: 'High Priority', value: pendingQuizzes.filter(q => q.priority === 'high').length, color: 'bg-red-500', icon: AlertCircle },
    { title: 'This Week', value: 12, color: 'bg-blue-500', icon: Calendar },
    { title: 'Avg Review Time', value: '2.5 hrs', color: 'bg-green-500', icon: Clock }
  ]

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200'
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'low': return 'bg-green-100 text-green-800 border-green-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Beginner': return 'bg-green-100 text-green-800'
      case 'Intermediate': return 'bg-yellow-100 text-yellow-800'
      case 'Advanced': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const filteredQuizzes = pendingQuizzes.filter(quiz => {
    const matchesSearch = quiz.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         quiz.teacher.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         quiz.category.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === 'all' || quiz.status === filterStatus
    const matchesPriority = filterPriority === 'all' || quiz.priority === filterPriority
    return matchesSearch && matchesStatus && matchesPriority
  })

  const handleApprove = (quizId) => {
    console.log('Approving quiz:', quizId)
    // Add approval logic here
  }

  const handleReject = (quizId) => {
    console.log('Rejecting quiz:', quizId)
    // Add rejection logic here
  }

  const handlePreview = (quiz) => {
    setSelectedQuiz(quiz)
    setShowPreviewModal(true)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Quiz Approvals</h1>
          <p className="text-gray-600 mt-1">Review and approve quiz submissions from teachers</p>
        </div>
        <div className="flex items-center space-x-3 mt-4 sm:mt-0">
          <button className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            <Download className="w-4 h-4" />
            <span>Export Report</span>
          </button>
          <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            <CheckCircle className="w-4 h-4" />
            <span>Approve All</span>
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
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-xl p-6 card-shadow">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search quizzes, teachers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none w-64"
              />
            </div>
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-gray-400" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
            <div className="flex items-center space-x-2">
              <select
                value={filterPriority}
                onChange={(e) => setFilterPriority(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option value="all">All Priority</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>
          <div className="text-sm text-gray-600">
            Showing {filteredQuizzes.length} of {pendingQuizzes.length} quizzes
          </div>
        </div>
      </div>

      {/* Quiz Cards */}
      <div className="grid grid-cols-1 gap-6">
        {filteredQuizzes.map((quiz) => (
          <div key={quiz.id} className="bg-white rounded-xl p-6 card-shadow hover:card-shadow-lg transition-all duration-200">
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between space-y-4 lg:space-y-0">
              {/* Main Content */}
              <div className="flex-1 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex-1">
                    <div className="flex items-start space-x-3 mb-2">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 mb-1">{quiz.title}</h3>
                        <div className="flex items-center space-x-3 mb-2">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getPriorityColor(quiz.priority)}`}>
                            {quiz.priority} priority
                          </span>
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getDifficultyColor(quiz.difficulty)}`}>
                            {quiz.difficulty}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    {/* Teacher Info */}
                    <div className="flex items-center space-x-3 mb-3">
                      <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                        <span className="text-white font-medium text-xs">{quiz.teacher.avatar}</span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{quiz.teacher.name}</p>
                        <p className="text-sm text-gray-600">{quiz.teacher.email}</p>
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-gray-600 mb-3">{quiz.description}</p>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      {quiz.tags.map((tag, index) => (
                        <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-md">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Quiz Details */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <BookOpen className="w-4 h-4" />
                    <span>{quiz.questions} Questions</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Clock className="w-4 h-4" />
                    <span>{quiz.estimatedTime}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <FileText className="w-4 h-4" />
                    <span>{quiz.category}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Users className="w-4 h-4" />
                    <span>{quiz.targetAudience}</span>
                  </div>
                </div>

                <div className="text-sm text-gray-500">
                  Submitted: {quiz.submittedAt}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center space-x-3 lg:ml-6">
                <button 
                  onClick={() => handlePreview(quiz)}
                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  title="Preview Quiz"
                >
                  <Eye className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => handleApprove(quiz.id)}
                  className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                  title="Approve Quiz"
                >
                  <CheckCircle className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => handleReject(quiz.id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Reject Quiz"
                >
                  <XCircle className="w-5 h-5" />
                </button>
                <button className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
                  <MoreVertical className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredQuizzes.length === 0 && (
        <div className="bg-white rounded-xl p-12 text-center card-shadow">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No quizzes found</h3>
          <p className="text-gray-600 mb-4">
            {searchTerm || filterStatus !== 'all' || filterPriority !== 'all'
              ? 'Try adjusting your search or filter criteria.'
              : 'No quiz submissions are currently pending approval.'
            }
          </p>
        </div>
      )}

      {/* Preview Modal */}
      {showPreviewModal && selectedQuiz && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">Quiz Preview</h2>
              <button
                onClick={() => setShowPreviewModal(false)}
                className="p-1 hover:bg-gray-100 rounded transition-colors"
              >
                <XCircle className="w-5 h-5 text-gray-400" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-gray-900">{selectedQuiz.title}</h3>
                <p className="text-gray-600">{selectedQuiz.description}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium text-gray-700">Teacher:</span>
                  <p>{selectedQuiz.teacher.name}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Category:</span>
                  <p>{selectedQuiz.category}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Questions:</span>
                  <p>{selectedQuiz.questions}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Duration:</span>
                  <p>{selectedQuiz.estimatedTime}</p>
                </div>
              </div>

              <div>
                <span className="font-medium text-gray-700">Tags:</span>
                <div className="flex flex-wrap gap-2 mt-1">
                  {selectedQuiz.tags.map((tag, index) => (
                    <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-3 mt-6">
              <button
                onClick={() => setShowPreviewModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Close
              </button>
              <button
                onClick={() => {
                  handleApprove(selectedQuiz.id)
                  setShowPreviewModal(false)
                }}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Approve
              </button>
              <button
                onClick={() => {
                  handleReject(selectedQuiz.id)
                  setShowPreviewModal(false)
                }}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default QuizApprovals