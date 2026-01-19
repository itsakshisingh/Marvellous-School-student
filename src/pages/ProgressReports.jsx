import { useState } from 'react'
import { 
  TrendingUp, 
  Calendar, 
  User,
  Book,
  Trophy,
  Clock,
  Target,
  Download,
  Filter,
  BarChart3,
  Eye,
  Star
} from 'lucide-react'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell } from 'recharts'

const ProgressReports = () => {
  const [selectedChild, setSelectedChild] = useState('john')
  const [selectedPeriod, setSelectedPeriod] = useState('month')

  const children = [
    { id: 'john', name: 'John Smith', grade: '10th Grade' },
    { id: 'sarah', name: 'Sarah Smith', grade: '8th Grade' }
  ]

  const performanceData = {
    john: [
      { date: 'Week 1', math: 85, physics: 78, chemistry: 82, english: 75 },
      { date: 'Week 2', math: 88, physics: 81, chemistry: 85, english: 78 },
      { date: 'Week 3', math: 90, physics: 85, chemistry: 88, english: 82 },
      { date: 'Week 4', math: 92, physics: 89, chemistry: 91, english: 85 }
    ],
    sarah: [
      { date: 'Week 1', math: 92, science: 89, english: 86, history: 88 },
      { date: 'Week 2', math: 94, science: 91, english: 88, history: 90 },
      { date: 'Week 3', math: 95, science: 93, english: 90, history: 92 },
      { date: 'Week 4', math: 96, science: 94, english: 92, history: 94 }
    ]
  }

  const subjectData = {
    john: [
      { subject: 'Mathematics', current: 92, previous: 88, improvement: 4 },
      { subject: 'Physics', current: 89, previous: 85, improvement: 4 },
      { subject: 'Chemistry', current: 91, previous: 87, improvement: 4 },
      { subject: 'English', current: 85, previous: 82, improvement: 3 }
    ],
    sarah: [
      { subject: 'Mathematics', current: 96, previous: 93, improvement: 3 },
      { subject: 'Science', current: 94, previous: 91, improvement: 3 },
      { subject: 'English', current: 92, previous: 89, improvement: 3 },
      { subject: 'History', current: 94, previous: 90, improvement: 4 }
    ]
  }

  const studyTimeData = {
    john: [
      { name: 'Mathematics', hours: 12, color: '#3B82F6' },
      { name: 'Physics', hours: 10, color: '#10B981' },
      { name: 'Chemistry', hours: 8, color: '#8B5CF6' },
      { name: 'English', hours: 6, color: '#F59E0B' }
    ],
    sarah: [
      { name: 'Mathematics', hours: 10, color: '#3B82F6' },
      { name: 'Science', hours: 8, color: '#10B981' },
      { name: 'English', hours: 7, color: '#8B5CF6' },
      { name: 'History', hours: 5, color: '#F59E0B' }
    ]
  }

  const weeklyStats = {
    john: {
      quizzesCompleted: 6,
      averageScore: 89.2,
      studyHours: 12,
      rank: 8,
      totalStudents: 156
    },
    sarah: {
      quizzesCompleted: 5,
      averageScore: 94.5,
      studyHours: 10,
      rank: 3,
      totalStudents: 134
    }
  }

  const achievements = {
    john: [
      { title: 'Math Wizard', description: 'Scored 90+ in 5 math quizzes', date: '2024-01-09', type: 'gold' },
      { title: 'Speed Demon', description: 'Completed quiz under time limit', date: '2024-01-08', type: 'silver' },
      { title: 'Perfect Score', description: 'Achieved 100% in chemistry', date: '2024-01-07', type: 'gold' }
    ],
    sarah: [
      { title: 'Top Performer', description: 'Ranked in top 5 for 3 weeks', date: '2024-01-09', type: 'gold' },
      { title: 'Consistent Learner', description: '10 day study streak', date: '2024-01-08', type: 'silver' },
      { title: 'Science Star', description: 'Perfect score in all science quizzes', date: '2024-01-06', type: 'gold' }
    ]
  }

  const selectedChildData = children.find(child => child.id === selectedChild)
  const currentPerformanceData = performanceData[selectedChild]
  const currentSubjectData = subjectData[selectedChild]
  const currentStudyTimeData = studyTimeData[selectedChild]
  const currentWeeklyStats = weeklyStats[selectedChild]
  const currentAchievements = achievements[selectedChild]

  const getScoreColor = (score) => {
    if (score >= 90) return 'text-green-600'
    if (score >= 80) return 'text-blue-600'
    if (score >= 70) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getImprovementColor = (improvement) => {
    if (improvement > 0) return 'text-green-600'
    if (improvement < 0) return 'text-red-600'
    return 'text-gray-600'
  }

  const getAchievementIcon = (type) => {
    return type === 'gold' ? 
      <Trophy className="w-5 h-5 text-yellow-500" /> : 
      <Star className="w-5 h-5 text-gray-400" />
  }

  return (
    <div className="p-4 sm:p-6 bg-gray-50 min-h-screen space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Progress Reports</h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1">Track your children's learning progress and performance</p>
        </div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-3 sm:space-y-0 sm:space-x-4">
          <select
            value={selectedChild}
            onChange={(e) => setSelectedChild(e.target.value)}
            className="w-full sm:w-auto px-3 sm:px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm sm:text-base"
          >
            {children.map(child => (
              <option key={child.id} value={child.id}>{child.name}</option>
            ))}
          </select>
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="w-full sm:w-auto px-3 sm:px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm sm:text-base"
          >
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="quarter">This Quarter</option>
          </select>
          <button className="flex items-center justify-center space-x-2 px-3 sm:px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors w-full sm:w-auto text-sm sm:text-base">
            <Download className="w-4 h-4" />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      {/* Selected Child Info */}
      <div className="bg-white rounded-xl p-4 sm:p-6 card-shadow">
        <div className="flex flex-col lg:flex-row lg:items-center space-y-4 lg:space-y-0 lg:space-x-4">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 sm:w-16 sm:h-16 bg-blue-600 text-white rounded-full flex items-center justify-center text-lg sm:text-xl font-bold">
              {selectedChildData?.name.split(' ').map(n => n[0]).join('')}
            </div>
            <div className="flex-1">
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900">{selectedChildData?.name}</h2>
              <p className="text-sm sm:text-base text-gray-600">{selectedChildData?.grade}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 w-full lg:w-auto">
            <div className="text-center p-2 sm:p-0">
              <div className="text-base sm:text-lg font-bold text-blue-600">{currentWeeklyStats?.quizzesCompleted}</div>
              <div className="text-xs sm:text-sm text-gray-600">Quizzes</div>
            </div>
            <div className="text-center p-2 sm:p-0">
              <div className={`text-base sm:text-lg font-bold ${getScoreColor(currentWeeklyStats?.averageScore)}`}>
                {currentWeeklyStats?.averageScore}%
              </div>
              <div className="text-xs sm:text-sm text-gray-600">Avg Score</div>
            </div>
            <div className="text-center p-2 sm:p-0">
              <div className="text-base sm:text-lg font-bold text-purple-600">{currentWeeklyStats?.studyHours}h</div>
              <div className="text-xs sm:text-sm text-gray-600">Study Time</div>
            </div>
            <div className="text-center p-2 sm:p-0">
              <div className="text-base sm:text-lg font-bold text-green-600">#{currentWeeklyStats?.rank}</div>
              <div className="text-xs sm:text-sm text-gray-600">Rank</div>
            </div>
          </div>
        </div>
      </div>

      {/* Performance Trends */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
        <div className="bg-white rounded-xl p-4 sm:p-6 card-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 sm:mb-6">Performance Trends</h3>
          <div className="h-48 sm:h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={currentPerformanceData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="date" 
                  fontSize={12}
                  hide={window.innerWidth < 640}
                />
                <YAxis fontSize={12} />
                <Tooltip />
                <Line type="monotone" dataKey={Object.keys(currentPerformanceData[0]).filter(key => key !== 'date')[0]} stroke="#3B82F6" strokeWidth={2} />
                <Line type="monotone" dataKey={Object.keys(currentPerformanceData[0]).filter(key => key !== 'date')[1]} stroke="#10B981" strokeWidth={2} />
                <Line type="monotone" dataKey={Object.keys(currentPerformanceData[0]).filter(key => key !== 'date')[2]} stroke="#8B5CF6" strokeWidth={2} />
                <Line type="monotone" dataKey={Object.keys(currentPerformanceData[0]).filter(key => key !== 'date')[3]} stroke="#F59E0B" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 sm:p-6 card-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 sm:mb-6">Study Time Distribution</h3>
          <div className="h-48 sm:h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={currentStudyTimeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={window.innerWidth < 640 ? 70 : 100}
                  paddingAngle={5}
                  dataKey="hours"
                >
                  {currentStudyTimeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
            {currentStudyTimeData.map((item, index) => (
              <div key={index} className="flex items-center justify-between text-sm p-2 sm:p-0">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }}></div>
                  <span className="text-gray-600 text-xs sm:text-sm">{item.name}</span>
                </div>
                <span className="font-medium text-gray-900 text-xs sm:text-sm">{item.hours}h</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Subject Performance */}
      <div className="bg-white rounded-xl p-4 sm:p-6 card-shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 sm:mb-6">Subject-wise Performance</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
          {currentSubjectData.map((subject, index) => (
            <div key={index} className="p-3 sm:p-4 border border-gray-200 rounded-lg">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-gray-900 text-sm sm:text-base">{subject.subject}</h4>
                <span className={`font-bold text-sm sm:text-base ${getScoreColor(subject.current)}`}>
                  {subject.current}%
                </span>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs sm:text-sm">
                  <span className="text-gray-600">Previous</span>
                  <span className="text-gray-900">{subject.previous}%</span>
                </div>
                <div className="flex justify-between text-xs sm:text-sm">
                  <span className="text-gray-600">Improvement</span>
                  <span className={`font-medium ${getImprovementColor(subject.improvement)}`}>
                    {subject.improvement > 0 ? '+' : ''}{subject.improvement}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${
                      subject.current >= 90 ? 'bg-green-500' : 
                      subject.current >= 80 ? 'bg-blue-500' : 
                      subject.current >= 70 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${subject.current}%` }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Achievements */}
      <div className="bg-white rounded-xl p-4 sm:p-6 card-shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 sm:mb-6">Recent Achievements</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
          {currentAchievements.map((achievement, index) => (
            <div key={index} className="p-3 sm:p-4 border border-gray-200 rounded-lg hover:border-yellow-300 hover:bg-yellow-50 transition-colors">
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0">
                  {getAchievementIcon(achievement.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-gray-900 text-sm sm:text-base">{achievement.title}</h4>
                  <p className="text-xs sm:text-sm text-gray-600 mt-1">{achievement.description}</p>
                  <p className="text-xs text-gray-500 mt-2">{achievement.date}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detailed Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <div className="bg-white rounded-xl p-4 sm:p-6 card-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 sm:mb-6">Weekly Progress Summary</h3>
          <div className="space-y-3 sm:space-y-4">
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <Book className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 flex-shrink-0" />
                <span className="font-medium text-gray-900 text-sm sm:text-base">Quizzes Completed</span>
              </div>
              <span className="text-base sm:text-lg font-bold text-blue-600">{currentWeeklyStats?.quizzesCompleted}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <Target className="w-4 h-4 sm:w-5 sm:h-5 text-green-600 flex-shrink-0" />
                <span className="font-medium text-gray-900 text-sm sm:text-base">Average Score</span>
              </div>
              <span className="text-base sm:text-lg font-bold text-green-600">{currentWeeklyStats?.averageScore}%</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600 flex-shrink-0" />
                <span className="font-medium text-gray-900 text-sm sm:text-base">Study Hours</span>
              </div>
              <span className="text-base sm:text-lg font-bold text-purple-600">{currentWeeklyStats?.studyHours}h</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <Trophy className="w-4 h-4 sm:w-5 sm:h-5 text-orange-600 flex-shrink-0" />
                <span className="font-medium text-gray-900 text-sm sm:text-base">Class Rank</span>
              </div>
              <span className="text-base sm:text-lg font-bold text-orange-600">#{currentWeeklyStats?.rank}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 sm:p-6 card-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 sm:mb-6">Performance Insights</h3>
          <div className="space-y-3 sm:space-y-4">
            <div className="p-3 bg-green-50 border-l-4 border-green-500 rounded">
              <h4 className="font-medium text-green-800 text-sm sm:text-base">Strong Performance</h4>
              <p className="text-xs sm:text-sm text-green-700 mt-1">
                {selectedChildData?.name} is excelling in Mathematics with consistent high scores.
              </p>
            </div>
            <div className="p-3 bg-blue-50 border-l-4 border-blue-500 rounded">
              <h4 className="font-medium text-blue-800 text-sm sm:text-base">Steady Improvement</h4>
              <p className="text-xs sm:text-sm text-blue-700 mt-1">
                Physics scores have improved by 4% this week, showing great progress.
              </p>
            </div>
            <div className="p-3 bg-yellow-50 border-l-4 border-yellow-500 rounded">
              <h4 className="font-medium text-yellow-800 text-sm sm:text-base">Area for Focus</h4>
              <p className="text-xs sm:text-sm text-yellow-700 mt-1">
                Consider spending more time on English to boost overall performance.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProgressReports