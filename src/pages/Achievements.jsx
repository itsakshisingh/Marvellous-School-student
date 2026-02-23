import { useState, useEffect } from 'react'
import {
  Trophy,
  Star,
  Medal,
  Crown,
  Target,
  BookOpen,
  Clock,
  Zap,
  Award,
  TrendingUp,
  Filter,
  Search,
  AlertCircle,
  CheckCircle,
  XCircle
} from 'lucide-react'

const API_BASE_URL = 'https://marv.bhoomi.cloud/api';

const Achievements = () => {
  const [selectedChild, setSelectedChild] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [filterBy, setFilterBy] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [childrenExams, setChildrenExams] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchChildrenExams = async () => {
      const storedUser = localStorage.getItem('user');

      if (!storedUser) {
        setError("No user found. Please log in.");
        setLoading(false);
        return;
      }

      let token;
      try {
        const userData = JSON.parse(storedUser);
        token = userData.token || userData.accessToken || userData.jwt;
      } catch (e) {
        setError("Invalid user data.");
        setLoading(false);
        return;
      }

      if (!token) {
        setError("No authentication token found.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const response = await fetch(`${API_BASE_URL}/parents/children/exams`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          if (response.status === 401) {
            setError("Session expired. Please log in again.");
          } else {
            setError(`Server error: ${response.status}`);
          }
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        if (data.children && Array.isArray(data.children)) {
          setChildrenExams(data.children);
        }
      } catch (err) {
        console.error("Fetch children exams failed:", err);
        setError(err.message || "Could not load exams data");
      } finally {
        setLoading(false);
      }
    };

    fetchChildrenExams();
  }, []);

  // Build children list from API data
  const children = [
    { id: '', name: 'All Children' },
    ...childrenExams.map(child => ({
      id: child.studentId,
      name: child.studentName
    }))
  ]

  // Convert exams to achievements format
  const achievementsData = childrenExams.reduce((acc, child) => {
    acc[child.studentId] = child.exams.map((exam, index) => ({
      id: exam.examId || `exam-${child.studentId}-${index}`,
      title: exam.examTitle || 'Exam',
      description: `Attempted on ${new Date(exam.attemptedAt).toLocaleDateString()} - Status: ${exam.status}`,
      icon: exam.isPassed ? Trophy : exam.status === 'started' ? Clock : BookOpen,
      category: 'Exam',
      rarity: exam.isPassed === true ? 'Epic' : exam.status === 'started' ? 'Common' : 'Rare',
      unlocked: exam.status === 'completed' || exam.isPassed === true,
      unlockedDate: exam.attemptedAt,
      progress: exam.score || 0,
      target: 100,
      points: exam.score || 0,
      type: 'exam',
      duration: exam.duration,
      status: exam.status,
      examData: exam
    }));
    return acc;
  }, {});

  // Sample achievements data (keeping for reference)
  const sampleAchievementsData = {
    john: [
      {
        id: 1,
        title: 'Math Master',
        description: 'Completed 50 math exercises with 90% accuracy',
        icon: BookOpen,
        category: 'Academic',
        rarity: 'Epic',
        unlocked: true,
        unlockedDate: '2024-01-08',
        progress: 50,
        target: 50,
        points: 500,
        type: 'academic'
      },
      {
        id: 2,
        title: 'Speed Reader',
        description: 'Read 10 books in one month',
        icon: Zap,
        category: 'Reading',
        rarity: 'Rare',
        unlocked: true,
        unlockedDate: '2024-01-05',
        progress: 10,
        target: 10,
        points: 300,
        type: 'reading'
      },
      {
        id: 3,
        title: 'Perfect Week',
        description: 'Complete all assignments for 7 consecutive days',
        icon: Crown,
        category: 'Consistency',
        rarity: 'Legendary',
        unlocked: false,
        progress: 5,
        target: 7,
        points: 1000,
        type: 'consistency'
      },
      {
        id: 4,
        title: 'Early Bird',
        description: 'Submit 5 assignments before deadline',
        icon: Clock,
        category: 'Timeliness',
        rarity: 'Common',
        unlocked: true,
        unlockedDate: '2024-01-03',
        progress: 5,
        target: 5,
        points: 100,
        type: 'timeliness'
      }
    ],
    sarah: [
      {
        id: 5,
        title: 'Quiz Champion',
        description: 'Score 100% on 3 consecutive quizzes',
        icon: Trophy,
        category: 'Academic',
        rarity: 'Epic',
        unlocked: true,
        unlockedDate: '2024-01-07',
        progress: 3,
        target: 3,
        points: 750,
        type: 'academic'
      },
      {
        id: 6,
        title: 'Team Player',
        description: 'Participate in 10 group activities',
        icon: Star,
        category: 'Social',
        rarity: 'Rare',
        unlocked: false,
        progress: 7,
        target: 10,
        points: 400,
        type: 'social'
      },
      {
        id: 7,
        title: 'Scientist',
        description: 'Complete all science experiments',
        icon: Award,
        category: 'Academic',
        rarity: 'Epic',
        unlocked: true,
        unlockedDate: '2024-01-09',
        progress: 15,
        target: 15,
        points: 600,
        type: 'academic'
      }
    ]
  }

  // Get current achievements based on selected child
  const getCurrentAchievements = () => {
    if (!selectedChild || selectedChild === '') {
      return Object.values(achievementsData).flat()
    }
    return achievementsData[selectedChild] || []
  }

  const currentAchievements = getCurrentAchievements()

  // Filter achievements
  const filteredAchievements = currentAchievements.filter(achievement => {
    const matchesSearch = achievement.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      achievement.description.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesFilter = filterBy === 'all' || achievement.status === filterBy

    const matchesCategory = categoryFilter === 'all' ||
      achievement.category.toLowerCase() === categoryFilter

    return matchesSearch && matchesFilter && matchesCategory
  })

  // Stats calculations - Dynamic from API data
  const unlockedCount = currentAchievements.filter(a => a.unlocked).length

  // Calculate total points from actual exam scores
  const totalPoints = currentAchievements.reduce((sum, a) => {
    return sum + (a.examData?.score || 0)
  }, 0)

  // Count passed, failed, and pending exams
  const passedCount = currentAchievements.filter(a => a.examData?.isPassed === true).length
  const failedCount = currentAchievements.filter(a => a.examData?.isPassed === false).length
  const pendingCount = currentAchievements.filter(a => a.examData?.isPassed === null || a.examData?.isPassed === undefined).length

  // Calculate average score
  const examsWithScores = currentAchievements.filter(a => a.examData?.score !== null && a.examData?.score !== undefined)
  const averageScore = examsWithScores.length > 0
    ? Math.round(examsWithScores.reduce((sum, a) => sum + (a.examData?.score || 0), 0) / examsWithScores.length)
    : 0

  const rarityCount = {
    legendary: currentAchievements.filter(a => a.unlocked && a.rarity === 'Legendary').length,
    epic: currentAchievements.filter(a => a.unlocked && a.rarity === 'Epic').length,
    rare: currentAchievements.filter(a => a.unlocked && a.rarity === 'Rare').length,
    common: currentAchievements.filter(a => a.unlocked && a.rarity === 'Common').length
  }

  const getRarityColor = (rarity) => {
    switch (rarity.toLowerCase()) {
      case 'legendary': return 'text-purple-600 bg-purple-100 border-purple-300'
      case 'epic': return 'text-orange-600 bg-orange-100 border-orange-300'
      case 'rare': return 'text-blue-600 bg-blue-100 border-blue-300'
      case 'common': return 'text-gray-600 bg-gray-100 border-gray-300'
      default: return 'text-gray-600 bg-gray-100 border-gray-300'
    }
  }

  const getProgressColor = (progress, target) => {
    const percentage = (progress / target) * 100
    if (percentage >= 100) return 'bg-green-500'
    if (percentage >= 75) return 'bg-blue-500'
    if (percentage >= 50) return 'bg-yellow-500'
    return 'bg-gray-300'
  }

  return (
    <div className="p-3 bg-gray-50 min-h-screen space-y-4">
      {/* Loading State */}
      {loading && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-center space-x-2">
          <div className="animate-spin h-5 w-5 border-2 border-blue-500 border-t-transparent rounded-full"></div>
          <span className="text-blue-700">Loading exams data...</span>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center space-x-2">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {/* Header */}
      <div className="space-y-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Exam History</h1>
          <p className="text-sm text-gray-600">Track all exam attempts and results</p>
        </div>
        <div className="flex flex-col space-y-2 sm:flex-row sm:space-y-0 sm:space-x-3">
          <select
            value={selectedChild}
            onChange={(e) => setSelectedChild(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
          >
            {children.map(child => (
              <option key={child.id} value={child.id}>{child.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Stats Overview - Mobile First */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="bg-white rounded-lg p-3 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-600">Total Exams</p>
              <p className="text-lg font-bold text-gray-900">{currentAchievements.length}</p>
              <p className="text-xs text-gray-500">attempted</p>
            </div>
            <div className="bg-green-500 p-2 rounded-lg">
              <Trophy className="w-4 h-4 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-3 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-600">Avg Score</p>
              <p className="text-lg font-bold text-gray-900">{averageScore}%</p>
              <p className="text-xs text-gray-500">overall</p>
            </div>
            <div className="bg-blue-500 p-2 rounded-lg">
              <Star className="w-4 h-4 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-3 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-600">Passed</p>
              <p className="text-lg font-bold text-green-600">{passedCount}</p>
              <p className="text-xs text-gray-500">exams</p>
            </div>
            <div className="bg-purple-500 p-2 rounded-lg">
              <Crown className="w-4 h-4 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-3 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-600">Success Rate</p>
              <p className="text-lg font-bold text-gray-900">
                {currentAchievements.length > 0 ? Math.round((passedCount / currentAchievements.length) * 100) : 0}%
              </p>
              <p className="text-xs text-gray-500">pass rate</p>
            </div>
            <div className="bg-orange-500 p-2 rounded-lg">
              <TrendingUp className="w-4 h-4 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters - Mobile First */}
      <div className="bg-white rounded-lg p-3">
        <div className="space-y-3">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search achievements..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none w-full text-sm"
            />
          </div>

          {/* Filter Buttons */}
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'all', name: 'All' },
              { id: 'started', name: 'Started' },
              { id: 'submitted', name: 'Submitted' },
              { id: 'timeout', name: 'Timeout' },
              { id: 'auto_submitted', name: 'Auto Submitted' }
            ].map((filter) => (
              <button
                key={filter.id}
                onClick={() => setFilterBy(filter.id)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${filterBy === filter.id
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-700'
                  }`}
              >
                {filter.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Achievements Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredAchievements.map((achievement) => {
          const Icon = achievement.icon
          const progressPercentage = (achievement.progress / achievement.target) * 100

          // Determine card color scheme based on exam result
          const getCardStyle = () => {
            if (achievement.examData?.isPassed === true) {
              return 'bg-gradient-to-br from-green-50 to-emerald-50 border-l-4 border-green-500 shadow-lg shadow-green-100'
            } else if (achievement.examData?.isPassed === false) {
              return 'bg-gradient-to-br from-red-50 to-rose-50 border-l-4 border-red-500 shadow-lg shadow-red-100'
            } else if (achievement.status === 'submitted') {
              return 'bg-gradient-to-br from-blue-50 to-indigo-50 border-l-4 border-blue-500 shadow-lg shadow-blue-100'
            } else if (achievement.status === 'started') {
              return 'bg-gradient-to-br from-yellow-50 to-amber-50 border-l-4 border-yellow-500 shadow-lg shadow-yellow-100'
            } else {
              return 'bg-gradient-to-br from-purple-50 to-pink-50 border-l-4 border-purple-500 shadow-lg shadow-purple-100'
            }
          }

          return (
            <div
              key={achievement.id}
              className={`${getCardStyle()} rounded-xl p-4`}
            >
              {/* Achievement Header */}
              <div className="flex items-start justify-between mb-3">
                <div className={`p-3 rounded-xl shadow-md ${achievement.examData?.isPassed === true
                  ? 'bg-gradient-to-br from-green-400 to-emerald-500 text-white'
                  : achievement.examData?.isPassed === false
                    ? 'bg-gradient-to-br from-red-400 to-rose-500 text-white'
                    : achievement.status === 'submitted'
                      ? 'bg-gradient-to-br from-blue-400 to-indigo-500 text-white'
                      : 'bg-gradient-to-br from-purple-400 to-pink-500 text-white'
                  }`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div className="flex flex-col items-end space-y-1">
                  <span className={`text-xs font-bold px-3 py-1.5 rounded-full shadow-sm ${getRarityColor(achievement.rarity)}`}>
                    {achievement.rarity}
                  </span>
                  {achievement.examData?.score !== null && achievement.examData?.score !== undefined ? (
                    <span className="text-xs font-bold text-blue-700 bg-blue-100 px-2 py-1 rounded-full">
                      Score: {achievement.examData.score}%
                    </span>
                  ) : (
                    <span className="text-xs font-medium text-gray-600 bg-gray-100 px-2 py-1 rounded-full">
                      Score: N/A
                    </span>
                  )}
                </div>
              </div>

              {/* Achievement Info */}
              <div className="space-y-2">
                <h3 className="text-base font-bold text-gray-900">
                  {achievement.title}
                </h3>
                <p className="text-sm text-gray-700 leading-relaxed font-medium">
                  {achievement.description}
                </p>

                {/* Progress Bar */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-gray-800">
                      Progress
                    </span>
                    <span className="text-xs font-bold text-gray-700">
                      {achievement.progress}/{achievement.target}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2.5 shadow-inner">
                    <div
                      className={`h-2.5 rounded-full transition-all duration-300 shadow-md ${getProgressColor(achievement.progress, achievement.target)}`}
                      style={{ width: `${Math.min(progressPercentage, 100)}%` }}
                    />
                  </div>
                  <span className="text-xs font-semibold text-gray-600">
                    {Math.round(progressPercentage)}% complete
                  </span>
                </div>

                {/* Unlock Status */}
                <div className="pt-2 border-t border-gray-100">
                  {achievement.unlocked ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-xs text-green-600 font-medium">
                        Unlocked on {new Date(achievement.unlockedDate).toLocaleDateString()}
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                      <span className="text-xs text-gray-500">
                        {achievement.target - achievement.progress} more to unlock
                      </span>
                    </div>
                  )}
                </div>

                {/* Category Badge */}
                <div className="flex items-center justify-between">
                  <span className="text-xs bg-gradient-to-r from-blue-500 to-indigo-500 text-white font-bold px-3 py-1.5 rounded-full shadow-md">
                    {achievement.category}
                  </span>
                  {achievement.unlocked && (
                    <div className="flex items-center space-x-1 bg-green-100 px-2 py-1 rounded-full">
                      <Trophy className="w-3 h-3 text-green-600" />
                      <span className="text-xs text-green-700 font-bold">Achieved</span>
                    </div>
                  )}
                </div>

                {/* Exam Details (if available) */}
                {achievement.duration && (
                  <div className="space-y-2 pt-2 border-t border-gray-200">
                    <div className="flex items-center justify-between text-xs font-semibold text-gray-700">
                      <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded-full">Duration: {achievement.duration} min</span>
                      <span className="capitalize bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full">Status: {achievement.status}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-gray-800">Result:</span>
                      {achievement.examData?.isPassed === true ? (
                        <span className="font-bold text-green-700 flex items-center space-x-1 bg-green-100 px-2 py-1 rounded-full">
                          <CheckCircle className="w-4 h-4" />
                          <span>Passed</span>
                        </span>
                      ) : achievement.examData?.isPassed === false ? (
                        <span className="font-bold text-red-700 flex items-center space-x-1 bg-red-100 px-2 py-1 rounded-full">
                          <XCircle className="w-4 h-4" />
                          <span>Failed</span>
                        </span>
                      ) : (
                        <span className="font-medium text-gray-600 bg-gray-100 px-2 py-1 rounded-full">Pending</span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Empty State */}
      {filteredAchievements.length === 0 && !loading && (
        <div className="bg-white rounded-lg p-8 text-center">
          <Trophy className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {childrenExams.length === 0 ? 'No exams data' : 'No achievements found'}
          </h3>
          <p className="text-gray-600">
            {searchTerm ? 'Try adjusting your search or filters' :
              childrenExams.length === 0 ? 'Start taking exams to see achievements!' : 'Keep learning to unlock achievements!'}
          </p>
        </div>
      )}
    </div>
  )
}

export default Achievements