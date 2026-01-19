import { useState } from 'react'
import { 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Eye,
  BookOpen,
  FileText,
  Users,
  Clock,
  Download,
  Upload,
  MoreVertical,
  Star,
  Copy,
  CheckCircle
} from 'lucide-react'

const QuestionBank = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterCategory, setFilterCategory] = useState('all')
  const [filterDifficulty, setFilterDifficulty] = useState('all')
  const [filterType, setFilterType] = useState('all')
  const [selectedQuestions, setSelectedQuestions] = useState([])
  const [showAddModal, setShowAddModal] = useState(false)

  const questions = [
    {
      id: 1,
      question: 'What is the derivative of sin(x)?',
      type: 'Multiple Choice',
      category: 'Mathematics',
      subject: 'Calculus',
      difficulty: 'Intermediate',
      options: ['cos(x)', '-cos(x)', 'sin(x)', '-sin(x)'],
      correctAnswer: 'cos(x)',
      createdBy: 'Dr. Sarah Johnson',
      createdAt: '2024-01-20',
      usedInQuizzes: 15,
      averageScore: 78,
      tags: ['Derivatives', 'Trigonometry']
    },
    {
      id: 2,
      question: 'Explain Newton\'s First Law of Motion and provide an example.',
      type: 'Essay',
      category: 'Science',
      subject: 'Physics',
      difficulty: 'Beginner',
      options: null,
      correctAnswer: null,
      createdBy: 'Prof. Michael Chen',
      createdAt: '2024-01-19',
      usedInQuizzes: 8,
      averageScore: 82,
      tags: ['Newton\'s Laws', 'Motion', 'Physics']
    },
    {
      id: 3,
      question: 'Which element has the chemical symbol "Au"?',
      type: 'Multiple Choice',
      category: 'Science',
      subject: 'Chemistry',
      difficulty: 'Beginner',
      options: ['Silver', 'Gold', 'Aluminum', 'Argon'],
      correctAnswer: 'Gold',
      createdBy: 'Dr. Lisa Anderson',
      createdAt: '2024-01-18',
      usedInQuizzes: 22,
      averageScore: 85,
      tags: ['Elements', 'Chemistry', 'Periodic Table']
    },
    {
      id: 4,
      question: 'Analyze the theme of betrayal in Shakespeare\'s "Macbeth".',
      type: 'Essay',
      category: 'Literature',
      subject: 'English',
      difficulty: 'Advanced',
      options: null,
      correctAnswer: null,
      createdBy: 'Ms. Emily Davis',
      createdAt: '2024-01-17',
      usedInQuizzes: 5,
      averageScore: 75,
      tags: ['Shakespeare', 'Macbeth', 'Literary Analysis', 'Themes']
    },
    {
      id: 5,
      question: 'What year did World War II end?',
      type: 'Short Answer',
      category: 'History',
      subject: 'World History',
      difficulty: 'Beginner',
      options: null,
      correctAnswer: '1945',
      createdBy: 'Mr. Robert Wilson',
      createdAt: '2024-01-16',
      usedInQuizzes: 18,
      averageScore: 92,
      tags: ['World War II', 'History', 'Dates']
    },
    {
      id: 6,
      question: 'Calculate the area of a circle with radius 5 units.',
      type: 'Numerical',
      category: 'Mathematics',
      subject: 'Geometry',
      difficulty: 'Intermediate',
      options: null,
      correctAnswer: '78.54',
      createdBy: 'Dr. Sarah Johnson',
      createdAt: '2024-01-15',
      usedInQuizzes: 12,
      averageScore: 68,
      tags: ['Geometry', 'Area', 'Circle', 'Pi']
    }
  ]

  const stats = [
    { title: 'Total Questions', value: questions.length, change: '+12 this week', color: 'bg-blue-500', icon: BookOpen },
    { title: 'MCQ Questions', value: questions.filter(q => q.type === 'Multiple Choice').length, change: '61.4% of total', color: 'bg-green-500', icon: FileText },
    { title: 'Essay Questions', value: questions.filter(q => q.type === 'Essay').length, change: '15.9% of total', color: 'bg-purple-500', icon: Users },
    { title: 'Avg Usage', value: Math.round(questions.reduce((sum, q) => sum + q.usedInQuizzes, 0) / questions.length), change: 'per question', color: 'bg-orange-500', icon: Star }
  ]

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Beginner': return 'bg-green-100 text-green-800'
      case 'Intermediate': return 'bg-yellow-100 text-yellow-800'
      case 'Advanced': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getTypeColor = (type) => {
    switch (type) {
      case 'Multiple Choice': return 'bg-blue-100 text-blue-800'
      case 'Essay': return 'bg-purple-100 text-purple-800'
      case 'Short Answer': return 'bg-green-100 text-green-800'
      case 'Numerical': return 'bg-orange-100 text-orange-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const filteredQuestions = questions.filter(question => {
    const matchesSearch = question.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         question.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         question.createdBy.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = filterCategory === 'all' || question.category === filterCategory
    const matchesDifficulty = filterDifficulty === 'all' || question.difficulty === filterDifficulty
    const matchesType = filterType === 'all' || question.type === filterType
    return matchesSearch && matchesCategory && matchesDifficulty && matchesType
  })

  const handleSelectQuestion = (questionId) => {
    setSelectedQuestions(prev => 
      prev.includes(questionId) 
        ? prev.filter(id => id !== questionId)
        : [...prev, questionId]
    )
  }

  const handleSelectAll = () => {
    setSelectedQuestions(
      selectedQuestions.length === filteredQuestions.length 
        ? [] 
        : filteredQuestions.map(q => q.id)
    )
  }

  return (
    <div className="p-3 space-y-4">
      {/* Header */}
      <div className="space-y-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Question Bank</h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1">Manage and organize quiz questions across all subjects</p>
        </div>
        <div className="flex flex-col space-y-2 sm:flex-row sm:space-y-0 sm:space-x-3">
          <button className="flex items-center justify-center space-x-2 px-3 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm">
            <Upload className="w-4 h-4" />
            <span>Import</span>
          </button>
          <button className="flex items-center justify-center space-x-2 px-3 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm">
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex items-center justify-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Question</span>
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

      {/* Filters and Search */}
      <div className="bg-white rounded-xl p-4 card-shadow">
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search questions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none w-full"
            />
          </div>
          <div className="space-y-3">
            <div className="flex items-center space-x-2 mb-3">
              <Filter className="w-4 h-4 text-gray-400" />
              <span className="text-sm font-medium text-gray-700">Filters</span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm w-full"
              >
                <option value="all">All Categories</option>
                <option value="Mathematics">Mathematics</option>
                <option value="Science">Science</option>
                <option value="Literature">Literature</option>
                <option value="History">History</option>
              </select>
              <select
                value={filterDifficulty}
                onChange={(e) => setFilterDifficulty(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm w-full"
              >
                <option value="all">All Difficulty</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm w-full"
              >
                <option value="all">All Types</option>
                <option value="Multiple Choice">Multiple Choice</option>
                <option value="Essay">Essay</option>
                <option value="Short Answer">Short Answer</option>
                <option value="Numerical">Numerical</option>
              </select>
            </div>
          </div>
          <div className="flex flex-col space-y-2 sm:flex-row sm:items-center sm:justify-between sm:space-y-0 pt-2 border-t border-gray-200">
            <div className="text-sm text-gray-600">
              {filteredQuestions.length} questions found
            </div>
            {selectedQuestions.length > 0 && (
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">{selectedQuestions.length} selected</span>
                <button className="px-3 py-1 bg-red-100 text-red-700 rounded text-sm hover:bg-red-200 transition-colors">
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Questions Table */}
      <div className="bg-white rounded-xl card-shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Questions</h2>
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={selectedQuestions.length === filteredQuestions.length && filteredQuestions.length > 0}
                onChange={handleSelectAll}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-600">Select All</span>
            </label>
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Question</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Difficulty</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Usage</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Score</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredQuestions.map((question) => (
                <tr key={question.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-start space-x-3">
                      <input
                        type="checkbox"
                        checked={selectedQuestions.includes(question.id)}
                        onChange={() => handleSelectQuestion(question.id)}
                        className="mt-1 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900 line-clamp-2">
                          {question.question}
                        </p>
                        <p className="text-sm text-gray-500 mt-1">by {question.createdBy}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getTypeColor(question.type)}`}>
                      {question.type}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{question.category}</div>
                    <div className="text-sm text-gray-500">{question.subject}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getDifficultyColor(question.difficulty)}`}>
                      {question.difficulty}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{question.usedInQuizzes} quizzes</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{question.averageScore}%</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {question.createdAt}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button className="p-1 text-blue-600 hover:bg-blue-50 rounded transition-colors">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="p-1 text-green-600 hover:bg-green-50 rounded transition-colors">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button className="p-1 text-gray-600 hover:bg-gray-50 rounded transition-colors">
                        <Copy className="w-4 h-4" />
                      </button>
                      <button className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors">
                        <Trash2 className="w-4 h-4" />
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
          {filteredQuestions.map((question) => (
            <div key={question.id} className="p-4">
              <div className="flex items-start space-x-3">
                <input
                  type="checkbox"
                  checked={selectedQuestions.includes(question.id)}
                  onChange={() => handleSelectQuestion(question.id)}
                  className="mt-1 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between mb-2">
                    <p className="font-medium text-gray-900 text-sm pr-2 line-clamp-2">
                      {question.question}
                    </p>
                    <button className="p-1 hover:bg-gray-100 rounded transition-colors flex-shrink-0">
                      <MoreVertical className="w-4 h-4 text-gray-400" />
                    </button>
                  </div>
                  
                  <div className="flex flex-wrap gap-2 mb-2">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getTypeColor(question.type)}`}>
                      {question.type}
                    </span>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getDifficultyColor(question.difficulty)}`}>
                      {question.difficulty}
                    </span>
                  </div>
                  
                  <div className="text-xs text-gray-600 space-y-1">
                    <p className="truncate">{question.category} • {question.subject}</p>
                    <p className="truncate">by {question.createdBy}</p>
                    <div className="flex items-center space-x-4">
                      <span>{question.usedInQuizzes} uses</span>
                      <span>{question.averageScore}% avg</span>
                      <span>{question.createdAt}</span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 mt-3">
                    <button className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors">
                      <Eye className="w-3 h-3" />
                    </button>
                    <button className="p-1.5 text-green-600 hover:bg-green-50 rounded transition-colors">
                      <Edit className="w-3 h-3" />
                    </button>
                    <button className="p-1.5 text-gray-600 hover:bg-gray-50 rounded transition-colors">
                      <Copy className="w-3 h-3" />
                    </button>
                    <button className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors">
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Empty State */}
      {filteredQuestions.length === 0 && (
        <div className="bg-white rounded-xl p-12 text-center card-shadow">
          <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No questions found</h3>
          <p className="text-gray-600 mb-4">
            {searchTerm || filterCategory !== 'all' || filterDifficulty !== 'all' || filterType !== 'all'
              ? 'Try adjusting your search or filter criteria.'
              : 'Start building your question bank by adding your first question.'
            }
          </p>
          <button 
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Add Question
          </button>
        </div>
      )}

      {/* Add Question Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">Add New Question</h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 hover:bg-gray-100 rounded transition-colors"
              >
                <Eye className="w-5 h-5 text-gray-400" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Question</label>
                <textarea
                  placeholder="Enter your question..."
                  rows="3"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none">
                    <option>Multiple Choice</option>
                    <option>Essay</option>
                    <option>Short Answer</option>
                    <option>Numerical</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none">
                    <option>Mathematics</option>
                    <option>Science</option>
                    <option>Literature</option>
                    <option>History</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
                  <input
                    type="text"
                    placeholder="Enter subject"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Difficulty</label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none">
                    <option>Beginner</option>
                    <option>Intermediate</option>
                    <option>Advanced</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-3 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                Add Question
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default QuestionBank