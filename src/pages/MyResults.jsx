import { useState, useEffect } from 'react'
import {
  Trophy,
  Target,
  Clock,
  Calendar,
  TrendingUp,
  Award,
  BarChart3,
  Eye,
  Download,
  Filter,
  Search,
  CheckCircle,
  XCircle,
  Star,
  Loader
} from 'lucide-react'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const API_BASE_URL = 'https://a2.onetradebot.com/api';

const MyResults = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterBy, setFilterBy] = useState('all')
  const [selectedResult, setSelectedResult] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [loading, setLoading] = useState(true)
  const [results, setResults] = useState([])
  const [examAttempts, setExamAttempts] = useState([])

  const token = localStorage.getItem('accessToken');

  // Fetch exam attempts and results
  useEffect(() => {
    const fetchResultsData = async () => {
      try {
        setLoading(true);
        console.log('🔄 Fetching exam results...');

        // Fetch exam history (attempts) - CORRECT API
        const historyRes = await fetch(`${API_BASE_URL}/exam-attempts/history`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        console.log('📡 History API response:', historyRes.status);

        if (historyRes.ok) {
          const attempts = await historyRes.json();
          console.log('📋 Exam attempts:', attempts);

          // Filter only submitted attempts
          const submittedAttempts = attempts.filter(a => a.status === 'submitted');
          console.log('✅ Submitted attempts:', submittedAttempts.length);

          setExamAttempts(submittedAttempts);

          // Transform attempts to results format
          const transformedResults = submittedAttempts.map(attempt => {
            console.log('🔍 Processing attempt:', attempt.exam?.title);
            console.log('  - Score:', attempt.score);
            console.log('  - Correct Answers:', attempt.correctAnswers);
            console.log('  - Wrong Answers:', attempt.wrongAnswers);
            console.log('  - Total Marks:', attempt.exam?.totalMarks);
            console.log('  - Answers:', attempt.answers?.length);

            // Calculate percentage if score is available
            const totalMarks = attempt.exam?.totalMarks || 100;
            const score = attempt.score || 0;
            const percentage = (score / totalMarks) * 100;

            console.log('  - Calculated Percentage:', percentage);

            return {
              examId: attempt.exam?._id || attempt.exam,
              examTitle: attempt.exam?.title || 'Exam',
              score: score,
              totalMarks: totalMarks,
              correctAnswers: attempt.correctAnswers || 0,
              wrongAnswers: attempt.wrongAnswers || 0,
              totalQuestions: attempt.exam?.questions?.length || 0,
              attemptedAt: attempt.startedAt || attempt.createdAt,
              submittedAt: attempt.submittedAt || attempt.updatedAt,
              duration: attempt.exam?.duration || 0,
              subject: attempt.exam?.subject?.name || 'General',
              category: attempt.exam?.category?.name || 'General',
              answers: attempt.answers || [],
              rank: attempt.rank || null,
              percentage: percentage,
              status: attempt.status || 'submitted',
              createdAt: attempt.submittedAt || attempt.updatedAt
            };
          });

          console.log('📊 Transformed results:', transformedResults);
          setResults(transformedResults);
        } else {
          console.error('❌ Failed to fetch history:', historyRes.status);
        }
      } catch (err) {
        console.error('💥 Error fetching results:', err);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchResultsData();
    } else {
      console.error('❌ No token found');
    }
  }, [token]);

  // Calculate stats from actual data
  const stats = [
    {
      title: 'Exams Taken',
      value: examAttempts.length.toString(),
      change: `${examAttempts.length} total attempts`,
      color: 'bg-blue-500',
      icon: Trophy
    },
    {
      title: 'Average Score',
      value: results.length > 0
        ? `${(results.reduce((acc, r) => acc + (r.percentage || 0), 0) / results.length).toFixed(1)}%`
        : '0%',
      change: `${results.length} results published`,
      color: 'bg-green-500',
      icon: Target
    },
    {
      title: 'Best Rank',
      value: results.length > 0 && results.some(r => r.rank)
        ? `#${Math.min(...results.filter(r => r.rank).map(r => r.rank))}`
        : '-',
      change: 'Across all exams',
      color: 'bg-purple-500',
      icon: Award
    },
    {
      title: 'Published Results',
      value: results.length.toString(),
      change: '0 pending',
      color: 'bg-orange-500',
      icon: Clock
    }
  ];

  const performanceData = results.slice(-6).map((result, idx) => ({
    date: new Date(result.submittedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    score: result.percentage || 0,
    average: results.reduce((acc, r) => acc + (r.percentage || 0), 0) / results.length
  }));

  const subjectPerformance = [];

  const getGrade = (score) => {
    if (score >= 90) return 'A+';
    if (score >= 85) return 'A';
    if (score >= 80) return 'A-';
    if (score >= 75) return 'B+';
    if (score >= 70) return 'B';
    if (score >= 65) return 'B-';
    if (score >= 60) return 'C+';
    if (score >= 55) return 'C';
    return 'F';
  };

  const getGradeColor = (grade) => {
    if (grade.includes('A')) return 'text-green-600 bg-green-100'
    if (grade.includes('B')) return 'text-blue-600 bg-blue-100'
    if (grade.includes('C')) return 'text-yellow-600 bg-yellow-100'
    return 'text-red-600 bg-red-100'
  }

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Easy': return 'text-green-600 bg-green-100'
      case 'Medium': return 'text-yellow-600 bg-yellow-100'
      case 'Hard': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getScoreColor = (percentage) => {
    if (percentage >= 90) return 'text-green-600'
    if (percentage >= 80) return 'text-blue-600'
    if (percentage >= 70) return 'text-yellow-600'
    return 'text-red-600'
  }

  const filteredResults = results.filter(result => {
    const matchesSearch = (result.examTitle || '').toLowerCase().includes(searchTerm.toLowerCase())
    return matchesSearch
  })

  const ResultModal = ({ result, onClose }) => {
    if (!result) return null

    const grade = getGrade(result.score || 0);
    const correctAnswers = result.answers?.length || 0;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-gray-900">Exam Result Details</h3>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                <XCircle className="w-6 h-6" />
              </button>
            </div>
          </div>

          <div className="p-6 space-y-6">
            <div className="text-center">
              <h4 className="text-lg font-medium text-gray-900">{result.examTitle}</h4>
              <div className={`inline-flex px-3 py-1 rounded-full text-sm font-medium mt-2 ${getGradeColor(grade)}`}>
                Grade: {grade}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <Target className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-blue-600">{result.score || 0}</div>
                <div className="text-sm text-gray-600">Final Score</div>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <Award className="w-8 h-8 text-green-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-green-600">Rank #{result.rank || '-'}</div>
                <div className="text-sm text-gray-600">Position</div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <label className="font-medium text-gray-700">Attempted:</label>
                <p className="text-gray-900">{new Date(result.attemptedAt).toLocaleDateString()}</p>
              </div>
              <div>
                <label className="font-medium text-gray-700">Submitted:</label>
                <p className="text-gray-900">{new Date(result.submittedAt).toLocaleDateString()}</p>
              </div>
              <div>
                <label className="font-medium text-gray-700">Status:</label>
                <span className="inline-block px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-600">
                  {result.status}
                </span>
              </div>
              <div>
                <label className="font-medium text-gray-700">Total Answers:</label>
                <p className="text-gray-900">{correctAnswers}</p>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader className="w-10 h-10 animate-spin text-blue-600" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Exam Results</h1>
        <p className="text-gray-600 mt-1">Track your performance and view detailed exam results</p>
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

      {/* Performance Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Performance Trends */}
        <div className="bg-white rounded-xl p-6 card-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Performance Trends</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="score" stroke="#3B82F6" strokeWidth={3} name="Your Score" />
                <Line type="monotone" dataKey="average" stroke="#10B981" strokeWidth={2} strokeDasharray="5 5" name="Average" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Subject Performance */}
        <div className="bg-white rounded-xl p-6 card-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Subject Performance</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectPerformance}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="subject" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="average" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl p-6 card-shadow">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search results..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none w-64"
              />
            </div>
            <select
              value={filterBy}
              onChange={(e) => setFilterBy(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            >
              <option value="all">All Subjects</option>
              <option value="mathematics">Mathematics</option>
              <option value="physics">Physics</option>
              <option value="chemistry">Chemistry</option>
              <option value="english">English</option>
              <option value="history">History</option>
              <option value="biology">Biology</option>
            </select>
          </div>
          <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            <Download className="w-4 h-4" />
            <span>Export Results</span>
          </button>
        </div>
      </div>

      {/* Results Table */}
      <div className="bg-white rounded-xl card-shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Exam Results</h2>
        </div>

        {results.length === 0 ? (
          <div className="p-12 text-center">
            <Trophy className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Results Yet</h3>
            <p className="text-gray-600">Your exam results will appear here once published by the instructor.</p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Exam</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Score</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Grade</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rank</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredResults.map((result) => {
                    const grade = getGrade(result.score || 0);
                    return (
                      <tr key={result._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div>
                            <div className="font-medium text-gray-900">{result.examTitle}</div>
                            <div className="text-sm text-gray-500">{result.status}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-semibold text-blue-600">
                            {result.score || 0}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getGradeColor(grade)}`}>
                            {grade}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-gray-900">#{result.rank || '-'}</div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {new Date(result.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4">
                          <button
                            onClick={() => { setSelectedResult(result); setShowModal(true) }}
                            className="text-blue-600 hover:text-blue-800"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-gray-200">
              {filteredResults.map((result) => {
                const grade = getGrade(result.score || 0);
                return (
                  <div key={result._id} className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900">{result.examTitle}</h3>
                        <p className="text-sm text-gray-600 mb-2">{result.status}</p>
                        <div className="flex items-center space-x-2 mb-2">
                          <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getGradeColor(grade)}`}>
                            {grade}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => { setSelectedResult(result); setShowModal(true) }}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-gray-500">Score</p>
                        <p className="font-semibold text-blue-600">{result.score || 0}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Rank</p>
                        <p className="font-semibold text-gray-900">#{result.rank || '-'}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Date</p>
                        <p className="font-medium text-gray-900">{new Date(result.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {showModal && <ResultModal result={selectedResult} onClose={() => setShowModal(false)} />}
    </div>
  )
}

export default MyResults