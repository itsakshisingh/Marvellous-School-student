import { useState, useEffect } from 'react'
import { 
  Trophy, 
  Medal, 
  Crown, 
  Star, 
  Users, 
  TrendingUp,
  Calendar,
  Award,
  Target,
  BarChart3,
  Search,
  Filter,
  Download,
  RefreshCw,
  Clock,
  BookOpen,
  CheckCircle,
  Flame,
  Zap,
  Loader
} from 'lucide-react'
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const API_BASE_URL = 'https://a2.onetradebot.com/api';

const Leaderboard = () => {
  const [timeFilter, setTimeFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [activeTab, setActiveTab] = useState('overall')
  const [loading, setLoading] = useState(true)
  const [exams, setExams] = useState([])
  const [selectedExam, setSelectedExam] = useState(null)
  const [leaderboardData, setLeaderboardData] = useState([])
  const [stats, setStats] = useState([
    { title: 'Total Participants', value: '0', change: '-', color: 'bg-blue-500', icon: Users },
    { title: 'Top Score', value: '0', change: '-', color: 'bg-green-500', icon: Trophy },
    { title: 'Average Score', value: '0', change: '-', color: 'bg-purple-500', icon: Target },
    { title: 'Total Results', value: '0', change: '-', color: 'bg-orange-500', icon: Award }
  ])
  
  const token = localStorage.getItem('accessToken');

  // Fetch published exams
  useEffect(() => {
    const fetchExams = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${API_BASE_URL}/exams`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.ok) {
          const data = await response.json();
          const publishedExams = data.filter(exam => exam.isPublished);
          setExams(publishedExams);
          
          // Auto-select first exam
          if (publishedExams.length > 0) {
            setSelectedExam(publishedExams[0]._id);
          }
        }
      } catch (err) {
        console.error('Error fetching exams:', err);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchExams();
    }
  }, [token]);

  // Fetch leaderboard data when exam is selected
  useEffect(() => {
    const fetchLeaderboard = async () => {
      if (!selectedExam) return;
      
      try {
        setLoading(true);
        const response = await fetch(`${API_BASE_URL}/results/leaderboard/${selectedExam}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.ok) {
          const data = await response.json();
          setLeaderboardData(data);
          
          // Calculate stats
          const totalParticipants = data.length;
          const topScore = data.length > 0 ? Math.max(...data.map(r => r.score || 0)) : 0;
          const avgScore = data.length > 0 
            ? (data.reduce((acc, r) => acc + (r.score || 0), 0) / data.length).toFixed(1)
            : 0;
          
          setStats([
            { title: 'Total Participants', value: totalParticipants.toString(), change: `${totalParticipants} students`, color: 'bg-blue-500', icon: Users },
            { title: 'Top Score', value: topScore.toString(), change: 'Best performance', color: 'bg-green-500', icon: Trophy },
            { title: 'Average Score', value: avgScore.toString(), change: 'Overall average', color: 'bg-purple-500', icon: Target },
            { title: 'Total Results', value: data.filter(r => r.rank).length.toString(), change: 'Published results', color: 'bg-orange-500', icon: Award }
          ]);
        }
      } catch (err) {
        console.error('Error fetching leaderboard:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, [selectedExam, token]);



  const getRankIcon = (rank) => {
    switch (rank) {
      case 1: return <Crown className="w-6 h-6 text-yellow-500" />
      case 2: return <Medal className="w-6 h-6 text-gray-400" />
      case 3: return <Medal className="w-6 h-6 text-amber-600" />
      default: return <span className="text-lg font-bold text-gray-700">#{rank}</span>
    }
  }

  const getRankBgColor = (rank) => {
    switch (rank) {
      case 1: return 'bg-gradient-to-r from-yellow-400 to-yellow-500'
      case 2: return 'bg-gradient-to-r from-gray-300 to-gray-400'
      case 3: return 'bg-gradient-to-r from-amber-500 to-amber-600'
      default: return 'bg-gradient-to-r from-blue-600 to-purple-600'
    }
  }

  const filteredPerformers = leaderboardData.filter(performer => {
    const matchesSearch = (performer.user?.name || '').toLowerCase().includes(searchTerm.toLowerCase())
    return matchesSearch
  })

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader className="w-10 h-10 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Leaderboard & Rankings</h1>
          <p className="text-gray-600 mt-1">Track top performers and celebrate achievements</p>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-2 sm:space-y-0 sm:space-x-3 mt-4 sm:mt-0">
          <select
            value={selectedExam || ''}
            onChange={(e) => setSelectedExam(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          >
            <option value="">Select Exam</option>
            {exams.map(exam => (
              <option key={exam._id} value={exam._id}>{exam.title}</option>
            ))}
          </select>
          <button 
            onClick={() => window.location.reload()}
            className="flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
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

      {/* Top 3 Podium */}
      {leaderboardData.length >= 3 ? (
        <div className="bg-white rounded-xl p-6 card-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-6 text-center">🏆 Top Performers 🏆</h3>
          <div className="flex justify-center items-end space-x-2 sm:space-x-4 mb-8">
            {/* 2nd Place */}
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-r from-gray-300 to-gray-400 rounded-full flex items-center justify-center mb-3 relative">
                <span className="text-white font-bold text-lg sm:text-xl">
                  {leaderboardData[1]?.user?.name?.charAt(0).toUpperCase() || '?'}
                </span>
                <div className="absolute -top-2 -right-1">
                  <Medal className="w-5 h-5 sm:w-6 sm:h-6 text-gray-500" />
                </div>
              </div>
              <h4 className="font-semibold text-gray-900 text-sm sm:text-base text-center">
                {leaderboardData[1]?.user?.name || 'Anonymous'}
              </h4>
              <p className="text-xs sm:text-sm text-gray-600">{leaderboardData[1]?.score || 0} pts</p>
              <div className="w-16 h-12 sm:w-20 sm:h-16 bg-gray-200 mt-2 rounded-t-lg flex items-center justify-center">
                <span className="text-gray-600 font-bold text-sm sm:text-base">#2</span>
              </div>
            </div>

            {/* 1st Place */}
            <div className="flex flex-col items-center">
              <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-full flex items-center justify-center mb-3 relative">
                <span className="text-white font-bold text-lg sm:text-xl">
                  {leaderboardData[0]?.user?.name?.charAt(0).toUpperCase() || '?'}
                </span>
                <div className="absolute -top-3 -right-2">
                  <Crown className="w-6 h-6 sm:w-8 sm:h-8 text-yellow-600" />
                </div>
              </div>
              <h4 className="font-semibold text-gray-900 text-sm sm:text-base text-center">
                {leaderboardData[0]?.user?.name || 'Anonymous'}
              </h4>
              <p className="text-xs sm:text-sm text-gray-600">{leaderboardData[0]?.score || 0} pts</p>
              <div className="w-20 h-16 sm:w-24 sm:h-20 bg-yellow-300 mt-2 rounded-t-lg flex items-center justify-center">
                <span className="text-yellow-800 font-bold text-sm sm:text-base">#1</span>
              </div>
            </div>

            {/* 3rd Place */}
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-r from-amber-500 to-amber-600 rounded-full flex items-center justify-center mb-3 relative">
                <span className="text-white font-bold text-lg sm:text-xl">
                  {leaderboardData[2]?.user?.name?.charAt(0).toUpperCase() || '?'}
                </span>
                <div className="absolute -top-2 -right-1">
                  <Medal className="w-5 h-5 sm:w-6 sm:h-6 text-amber-700" />
                </div>
              </div>
              <h4 className="font-semibold text-gray-900 text-sm sm:text-base text-center">
                {leaderboardData[2]?.user?.name || 'Anonymous'}
              </h4>
              <p className="text-xs sm:text-sm text-gray-600">{leaderboardData[2]?.score || 0} pts</p>
              <div className="w-16 h-10 sm:w-20 sm:h-12 bg-amber-200 mt-2 rounded-t-lg flex items-center justify-center">
                <span className="text-amber-800 font-bold text-sm sm:text-base">#3</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl p-6 card-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-6 text-center">🏆 Top Performers 🏆</h3>
          <div className="text-center py-12">
            <Trophy className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">Not enough results published yet</p>
          </div>
        </div>
      )}

      {/* Charts Section - Hidden for now as we don't have this data from backend */}
      {/*
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 card-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Performance Trends</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={performanceTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="topScore" stroke="#F59E0B" strokeWidth={3} name="Top Score" />
                <Line type="monotone" dataKey="avgScore" stroke="#3B82F6" strokeWidth={3} name="Average Score" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 card-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Category Leaders</h3>
          <div className="space-y-4">
            {categoryLeaders.map((category, index) => (
              <div key={index} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-blue-300 transition-colors">
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-gray-900">{category.category}</h4>
                    <div className="flex items-center space-x-2">
                      <Trophy className="w-4 h-4 text-yellow-500" />
                      <span className="font-semibold text-gray-900">{category.score}%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <span>Leader: {category.leader}</span>
                    <span>{category.participants} participants</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      */}

      {/* Search and Filters */}
      <div className="bg-white rounded-xl p-6 card-shadow">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search students..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none w-64"
              />
            </div>
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-gray-400" />
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option value="all">All Categories</option>
                <option value="mathematics">Mathematics</option>
                <option value="physics">Physics</option>
                <option value="chemistry">Chemistry</option>
                <option value="english">English</option>
                <option value="history">History</option>
              </select>
            </div>
          </div>
          <div className="text-sm text-gray-600">
            Showing top {filteredPerformers.length} performers
          </div>
        </div>
      </div>

      {/* Detailed Rankings */}
      <div className="bg-white rounded-xl card-shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Detailed Rankings</h2>
        </div>

        {filteredPerformers.length === 0 ? (
          <div className="text-center py-12">
            <Trophy className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No results found</p>
            <p className="text-sm text-gray-400 mt-2">
              {selectedExam ? 'No published results for this exam yet' : 'Please select an exam'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredPerformers.map((performer, index) => (
              <div key={performer._id} className="p-4 sm:p-6 hover:bg-gray-50 transition-colors">
                <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-3 sm:space-y-0 sm:space-x-4">
                  {/* Rank */}
                  <div className="flex-shrink-0 self-center sm:self-auto">
                    <div className={`w-10 h-10 sm:w-12 sm:h-12 ${getRankBgColor(performer.rank || index + 1)} rounded-full flex items-center justify-center`}>
                      {(performer.rank || index + 1) <= 3 ? (
                        getRankIcon(performer.rank || index + 1)
                      ) : (
                        <span className="text-white font-bold text-sm sm:text-base">#{performer.rank || index + 1}</span>
                      )}
                    </div>
                  </div>

                  {/* Profile */}
                  <div className="flex-1 w-full">
                    <div className="flex flex-col sm:flex-row items-start sm:items-start justify-between space-y-3 sm:space-y-0">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                          <span className="text-white font-medium text-sm sm:text-base">
                            {performer.user?.name?.charAt(0).toUpperCase() || '?'}
                          </span>
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900 text-sm sm:text-base">
                            {performer.user?.name || 'Anonymous'}
                          </h3>
                          <p className="text-xs sm:text-sm text-gray-600">
                            {performer.user?.email || 'N/A'}
                          </p>
                        </div>
                      </div>

                      <div className="text-right sm:text-left">
                        <div className="flex items-center space-x-2 mb-1 justify-end sm:justify-start">
                          <Trophy className="w-4 h-4 text-yellow-500" />
                          <span className="text-lg sm:text-xl font-bold text-gray-900">{performer.score || 0}</span>
                          <span className="text-sm text-gray-600">pts</span>
                        </div>
                        {performer.percentage && (
                          <p className="text-sm text-gray-600">Score: {performer.percentage}%</p>
                        )}
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mt-4 pt-4 border-t border-gray-100">
                      <div className="text-center">
                        <p className="text-xs text-gray-600">Rank</p>
                        <p className="text-sm sm:text-base font-semibold text-gray-900">#{performer.rank || index + 1}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-gray-600">Score</p>
                        <p className="text-sm sm:text-base font-semibold text-gray-900">{performer.score || 0}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-gray-600">Status</p>
                        <p className="text-sm sm:text-base font-semibold text-green-600 capitalize">{performer.status || 'Published'}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-gray-600">Submitted</p>
                        <p className="text-sm sm:text-base font-semibold text-gray-900">
                          {performer.createdAt ? new Date(performer.createdAt).toLocaleDateString() : 'N/A'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default Leaderboard