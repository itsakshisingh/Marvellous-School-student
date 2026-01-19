import { useState } from 'react'
import { 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Eye,
  Clock,
  MoreVertical,
  Download,
  FileText
} from 'lucide-react'

const ExamTypes = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [showAddModal, setShowAddModal] = useState(false)
  const [selectedExamType, setSelectedExamType] = useState(null)

  const examTypes = [
    {
      id: 1,
      name: 'Quick Quiz',
      description: 'Short quizzes with 5-10 questions for quick assessment',
      duration: '5-15 minutes',
      questionCount: '5-10',
      passingScore: 60,
      attempts: 3,
      randomizeQuestions: true,
      showResults: 'immediate',
      status: 'active',
      examsCount: 156,
      createdAt: '2024-01-15',
      icon: '⚡',
      color: '#10B981'
    },
    {
      id: 2,
      name: 'Standard Test',
      description: 'Regular tests with moderate difficulty and time limit',
      duration: '30-60 minutes',
      questionCount: '20-50',
      passingScore: 70,
      attempts: 2,
      randomizeQuestions: true,
      showResults: 'immediate',
      status: 'active',
      examsCount: 89,
      createdAt: '2024-01-12',
      icon: '📝',
      color: '#3B82F6'
    },
    {
      id: 3,
      name: 'Final Exam',
      description: 'Comprehensive examination covering entire syllabus',
      duration: '90-180 minutes',
      questionCount: '50-100',
      passingScore: 80,
      attempts: 1,
      randomizeQuestions: true,
      showResults: 'after_submission',
      status: 'active',
      examsCount: 34,
      createdAt: '2024-01-10',
      icon: '🎓',
      color: '#8B5CF6'
    },
    {
      id: 4,
      name: 'Practice Test',
      description: 'Unlimited practice tests for skill improvement',
      duration: '15-45 minutes',
      questionCount: '10-30',
      passingScore: 50,
      attempts: -1, // Unlimited
      randomizeQuestions: true,
      showResults: 'immediate',
      status: 'active',
      examsCount: 203,
      createdAt: '2024-01-08',
      icon: '🏋️',
      color: '#F59E0B'
    },
    {
      id: 5,
      name: 'Timed Challenge',
      description: 'Fast-paced quizzes with strict time limits',
      duration: '2-5 minutes',
      questionCount: '5-15',
      passingScore: 75,
      attempts: 5,
      randomizeQuestions: true,
      showResults: 'immediate',
      status: 'active',
      examsCount: 67,
      createdAt: '2024-01-06',
      icon: '⏱️',
      color: '#EF4444'
    },
    {
      id: 6,
      name: 'Certification Exam',
      description: 'Official certification exams with strict rules',
      duration: '120-240 minutes',
      questionCount: '80-150',
      passingScore: 85,
      attempts: 2,
      randomizeQuestions: false,
      showResults: 'manual_review',
      status: 'inactive',
      examsCount: 12,
      createdAt: '2024-01-04',
      icon: '🏆',
      color: '#6366F1'
    }
  ]

  const stats = [
    { title: 'Total Exam Types', value: examTypes.length, change: '+1 this month', color: 'bg-blue-500' },
    { title: 'Active Types', value: examTypes.filter(e => e.status === 'active').length, change: 'No change', color: 'bg-green-500' },
    { title: 'Total Exams', value: examTypes.reduce((sum, e) => sum + e.examsCount, 0), change: '+67 this month', color: 'bg-purple-500' },
    { title: 'Avg Pass Rate', value: '76%', change: '+3% improvement', color: 'bg-yellow-500' }
  ]

  const getResultsDisplayText = (showResults) => {
    switch (showResults) {
      case 'immediate': return 'Immediate'
      case 'after_submission': return 'After Submission'
      case 'manual_review': return 'Manual Review'
      default: return 'Not Set'
    }
  }

  const filteredExamTypes = examTypes.filter(examType => {
    const matchesSearch = examType.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         examType.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterStatus === 'all' || examType.status === filterStatus
    return matchesSearch && matchesFilter
  })

  return (
    <div className="w-full min-w-0 max-w-full overflow-x-hidden p-2 sm:p-4 lg:p-6">
      <div className="w-full space-y-3 sm:space-y-6">
        {/* Header */}
        <div className="w-full">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div className="w-full sm:w-auto min-w-0">
              <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 truncate">Exam Types Management</h1>
              <p className="text-xs sm:text-sm text-gray-600 mt-1 line-clamp-2">Configure different types of examinations with specific rules and settings</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 w-full sm:w-auto mt-3 sm:mt-0">
              <button className="flex items-center justify-center space-x-2 px-3 sm:px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-xs sm:text-sm">
                <Download className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="truncate">Export</span>
              </button>
              <button 
                onClick={() => setShowAddModal(true)}
                className="flex items-center justify-center space-x-2 px-3 sm:px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-xs sm:text-sm"
              >
                <Plus className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="truncate">Add Exam Type</span>
              </button>
            </div>
          </div>
        </div>

      {/* Stats Cards */}
      <div className="w-full grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4 sm:gap-3 lg:gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-6 card-shadow hover:card-shadow-lg transition-all duration-200 min-w-0">
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm font-medium text-gray-600 truncate">{stat.title}</p>
                <p className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 mt-1 truncate">{stat.value}</p>
                <p className="text-xs sm:text-sm text-green-600 mt-1 truncate">{stat.change}</p>
              </div>
              <div className={`${stat.color} p-2 sm:p-3 rounded-lg flex-shrink-0 ml-2`}>
                <FileText className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters and Search */}
      <div className="w-full bg-white rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-6 card-shadow min-w-0">
        <div className="w-full flex flex-col space-y-3 md:flex-row md:items-center md:justify-between md:space-y-0">
          <div className="flex flex-col space-y-2 sm:flex-row sm:items-center sm:space-y-0 sm:space-x-4 w-full md:w-auto">
            <div className="relative w-full sm:w-auto">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3 sm:w-4 sm:h-4" />
              <input
                type="text"
                placeholder="Search exam types..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full sm:w-48 lg:w-64 pl-8 sm:pl-10 pr-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>
            <div className="flex items-center space-x-2 w-full sm:w-auto">
              <Filter className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="flex-1 sm:flex-none px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
          <div className="text-xs sm:text-sm text-gray-600 text-center sm:text-left">
            Showing {filteredExamTypes.length} of {examTypes.length} exam types
          </div>
        </div>
      </div>

      {/* Exam Types Grid */}
      <div className="w-full grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-2 lg:gap-6">
        {filteredExamTypes.map((examType) => (
          <div key={examType.id} className="bg-white rounded-lg sm:rounded-xl p-4 sm:p-5 lg:p-6 card-shadow hover:card-shadow-lg transition-all duration-200 min-w-0">
            <div className="flex items-start justify-between mb-3 sm:mb-4">
              <div className="flex items-center space-x-2 sm:space-x-3 min-w-0 flex-1">
                <div 
                  className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 rounded-lg flex items-center justify-center text-base sm:text-lg lg:text-2xl flex-shrink-0"
                  style={{ backgroundColor: `${examType.color}20`, color: examType.color }}
                >
                  {examType.icon}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm sm:text-base font-semibold text-gray-900 truncate">{examType.name}</h3>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                    examType.status === 'active' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {examType.status}
                  </span>
                </div>
              </div>
              <div className="relative flex-shrink-0">
                <button className="p-1 hover:bg-gray-100 rounded-md transition-colors">
                  <MoreVertical className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400" />
                </button>
              </div>
            </div>

            <p className="text-gray-600 text-xs sm:text-sm mb-3 sm:mb-4 line-clamp-2">{examType.description}</p>

            {/* Configuration Details */}
            <div className="space-y-2 sm:space-y-3 mb-3 sm:mb-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 text-xs sm:text-sm">
                <div className="flex items-center space-x-1 sm:space-x-2">
                  <Clock className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 flex-shrink-0" />
                  <span className="text-gray-600 truncate">Duration:</span>
                  <span className="font-medium truncate">{examType.duration}</span>
                </div>
                <div className="flex items-center space-x-1 sm:space-x-2">
                  <FileText className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 flex-shrink-0" />
                  <span className="text-gray-600 truncate">Questions:</span>
                  <span className="font-medium truncate">{examType.questionCount}</span>
                </div>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 text-xs sm:text-sm">
                <div className="truncate">
                  <span className="text-gray-600">Pass Score:</span>
                  <span className="font-medium ml-1 sm:ml-2">{examType.passingScore}%</span>
                </div>
                <div className="truncate">
                  <span className="text-gray-600">Attempts:</span>
                  <span className="font-medium ml-1 sm:ml-2">
                    {examType.attempts === -1 ? 'Unlimited' : examType.attempts}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 text-xs sm:text-sm">
                <div className="truncate">
                  <span className="text-gray-600">Randomize:</span>
                  <span className="font-medium ml-1 sm:ml-2">
                    {examType.randomizeQuestions ? 'Yes' : 'No'}
                  </span>
                </div>
                <div className="truncate">
                  <span className="text-gray-600">Results:</span>
                  <span className="font-medium ml-1 sm:ml-2">
                    {getResultsDisplayText(examType.showResults)}
                  </span>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="border-t border-gray-200 pt-3 sm:pt-4">
              <div className="flex items-center justify-between">
                <div className="text-center min-w-0 flex-1">
                  <p className="text-base sm:text-lg font-bold text-gray-900 truncate">{examType.examsCount}</p>
                  <p className="text-xs text-gray-500">Total Exams</p>
                </div>
                <div className="flex items-center space-x-1 sm:space-x-2 flex-shrink-0 ml-2">
                  <button className="p-1.5 sm:p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                    <Eye className="w-3 h-3 sm:w-4 sm:h-4" />
                  </button>
                  <button 
                    onClick={() => setSelectedExamType(examType)}
                    className="p-1.5 sm:p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                  >
                    <Edit className="w-3 h-3 sm:w-4 sm:h-4" />
                  </button>
                  <button className="p-1.5 sm:p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 className="w-3 h-3 sm:w-4 sm:h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredExamTypes.length === 0 && (
        <div className="w-full bg-white rounded-lg sm:rounded-xl p-6 sm:p-8 lg:p-12 text-center card-shadow min-w-0">
          <FileText className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 text-gray-400 mx-auto mb-3 sm:mb-4" />
          <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">No exam types found</h3>
          <p className="text-xs sm:text-sm text-gray-600 mb-4">
            {searchTerm || filterStatus !== 'all' 
              ? 'Try adjusting your search or filter criteria.'
              : 'Get started by creating your first exam type.'
            }
          </p>
          {(!searchTerm && filterStatus === 'all') && (
            <button 
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-xs sm:text-sm"
            >
              <Plus className="w-3 h-3 sm:w-4 sm:h-4" />
              <span>Create Exam Type</span>
            </button>
          )}
        </div>
      )}

      {/* Add/Edit Modal */}
      {(showAddModal || selectedExamType) && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-2 sm:p-4 z-50">
          <div className="bg-white rounded-lg sm:rounded-xl p-4 sm:p-6 w-full max-w-sm sm:max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-base sm:text-lg font-semibold text-gray-900 mb-4 truncate">
              {selectedExamType ? 'Edit Exam Type' : 'Add New Exam Type'}
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">Name</label>
                <input
                  type="text"
                  defaultValue={selectedExamType?.name}
                  className="w-full px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="Enter exam type name"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">Icon</label>
                <input
                  type="text"
                  defaultValue={selectedExamType?.icon}
                  className="w-full px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="Enter emoji icon"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  defaultValue={selectedExamType?.description}
                  className="w-full px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
                  rows="3"
                  placeholder="Enter description"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">Duration</label>
                <input
                  type="text"
                  defaultValue={selectedExamType?.duration}
                  className="w-full px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="e.g., 30-60 minutes"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">Question Count</label>
                <input
                  type="text"
                  defaultValue={selectedExamType?.questionCount}
                  className="w-full px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="e.g., 20-50"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">Passing Score (%)</label>
                <input
                  type="number"
                  defaultValue={selectedExamType?.passingScore}
                  className="w-full px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  min="0"
                  max="100"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">Max Attempts</label>
                <input
                  type="number"
                  defaultValue={selectedExamType?.attempts === -1 ? '' : selectedExamType?.attempts}
                  className="w-full px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  min="-1"
                  placeholder="-1 for unlimited"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">Show Results</label>
                <select
                  defaultValue={selectedExamType?.showResults || 'immediate'}
                  className="w-full px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                >
                  <option value="immediate">Immediate</option>
                  <option value="after_submission">After Submission</option>
                  <option value="manual_review">Manual Review</option>
                </select>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">Color</label>
                <input
                  type="color"
                  defaultValue={selectedExamType?.color || '#3B82F6'}
                  className="w-full h-8 sm:h-10 border border-gray-300 rounded-lg"
                />
              </div>

              <div className="flex items-center space-x-4">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    defaultChecked={selectedExamType?.randomizeQuestions ?? true}
                    className="h-3 w-3 sm:h-4 sm:w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-xs sm:text-sm text-gray-700">Randomize Questions</span>
                </label>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">Status</label>
                <select
                  defaultValue={selectedExamType?.status || 'active'}
                  className="w-full px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowAddModal(false)
                  setSelectedExamType(null)
                }}
                className="w-full sm:flex-1 px-4 py-2 text-xs sm:text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button className="w-full sm:flex-1 px-4 py-2 text-xs sm:text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                {selectedExamType ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
    </div>
  )
}

export default ExamTypes