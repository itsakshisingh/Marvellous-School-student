import { useState } from 'react'
import { 
  Wallet, 
  Gift, 
  Trophy, 
  Star,
  Coins,
  User,
  TrendingUp,
  Calendar,
  CheckCircle,
  Clock,
  Award,
  Target,
  Eye,
  Download
} from 'lucide-react'

const ParentRewardWallet = () => {
  const [selectedTab, setSelectedTab] = useState('overview')
  const [selectedChild, setSelectedChild] = useState('john')

  const children = [
    { id: 'john', name: 'John Smith', grade: '10th Grade' },
    { id: 'sarah', name: 'Sarah Smith', grade: '8th Grade' }
  ]

  const walletStats = {
    john: {
      totalPoints: 1850,
      redeemed: 800,
      available: 1050,
      thisWeek: 150,
      thisMonth: 680,
      rank: 8,
      totalStudents: 156
    },
    sarah: {
      totalPoints: 2240,
      redeemed: 500,
      available: 1740,
      thisWeek: 180,
      thisMonth: 720,
      rank: 3,
      totalStudents: 134
    }
  }

  const rewardHistory = {
    john: [
      {
        id: 1,
        type: 'earned',
        title: 'Advanced Mathematics Quiz',
        description: 'Scored 92% - Perfect performance',
        points: 100,
        date: '2024-01-09',
        time: '14:30',
        category: 'Academic'
      },
      {
        id: 2,
        type: 'earned',
        title: 'Speed Demon Achievement',
        description: 'Completed quiz under time limit',
        points: 300,
        date: '2024-01-08',
        time: '16:45',
        category: 'Achievement'
      },
      {
        id: 3,
        type: 'redeemed',
        title: 'Amazon Gift Card',
        description: '$10 Amazon Gift Card redeemed',
        points: -1000,
        date: '2024-01-07',
        time: '10:15',
        category: 'Redemption'
      },
      {
        id: 4,
        type: 'earned',
        title: 'Daily Login Bonus',
        description: '7-day streak reward',
        points: 50,
        date: '2024-01-07',
        time: '09:00',
        category: 'Bonus'
      }
    ],
    sarah: [
      {
        id: 1,
        type: 'earned',
        title: 'Top Performer Badge',
        description: 'Ranked in top 5 for 3 weeks',
        points: 500,
        date: '2024-01-09',
        time: '15:20',
        category: 'Achievement'
      },
      {
        id: 2,
        type: 'earned',
        title: 'Science Excellence Quiz',
        description: 'Scored 96% in Algebra',
        points: 130,
        date: '2024-01-09',
        time: '11:30',
        category: 'Academic'
      },
      {
        id: 3,
        type: 'earned',
        title: 'Perfect Score Achievement',
        description: 'Multiple perfect scores this month',
        points: 400,
        date: '2024-01-08',
        time: '14:00',
        category: 'Achievement'
      }
    ]
  }

  const achievements = {
    john: [
      {
        title: 'Math Wizard',
        description: 'Mastered advanced mathematics',
        points: 500,
        unlocked: true,
        rarity: 'Epic',
        date: '2024-01-09'
      },
      {
        title: 'Speed Demon',
        description: 'Consistent fast completion',
        points: 300,
        unlocked: true,
        rarity: 'Rare',
        date: '2024-01-08'
      },
      {
        title: 'Perfect Scorer',
        description: 'Multiple 100% quiz scores',
        points: 250,
        unlocked: true,
        rarity: 'Rare',
        date: '2024-01-07'
      }
    ],
    sarah: [
      {
        title: 'Top Performer',
        description: 'Consistently ranked in top 5',
        points: 500,
        unlocked: true,
        rarity: 'Epic',
        date: '2024-01-09'
      },
      {
        title: 'Science Star',
        description: 'Excellence in all science subjects',
        points: 450,
        unlocked: true,
        rarity: 'Epic',
        date: '2024-01-08'
      },
      {
        title: 'Consistent Learner',
        description: 'Perfect attendance streak',
        points: 200,
        unlocked: true,
        rarity: 'Rare',
        date: '2024-01-06'
      }
    ]
  }

  const selectedChildData = children.find(child => child.id === selectedChild)
  const currentStats = walletStats[selectedChild]
  const currentHistory = rewardHistory[selectedChild]
  const currentAchievements = achievements[selectedChild]

  const getRarityColor = (rarity) => {
    switch (rarity) {
      case 'Common': return 'bg-gray-100 text-gray-800'
      case 'Rare': return 'bg-blue-100 text-blue-800'
      case 'Epic': return 'bg-purple-100 text-purple-800'
      case 'Legendary': return 'bg-yellow-100 text-yellow-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getCategoryColor = (category) => {
    switch (category) {
      case 'Academic': return 'bg-blue-100 text-blue-800'
      case 'Achievement': return 'bg-yellow-100 text-yellow-800'
      case 'Bonus': return 'bg-green-100 text-green-800'
      case 'Redemption': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reward Wallet</h1>
          <p className="text-gray-600 mt-1">Monitor your children's reward points and achievements</p>
        </div>
        <div className="flex items-center space-x-3">
          <select
            value={selectedChild}
            onChange={(e) => setSelectedChild(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          >
            {children.map(child => (
              <option key={child.id} value={child.id}>{child.name}</option>
            ))}
          </select>
          <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            <Download className="w-4 h-4" />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      {/* Child Info & Stats */}
      <div className="bg-white rounded-xl p-6 card-shadow">
        <div className="flex items-center space-x-6 mb-6">
          <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center text-xl font-bold">
            {selectedChildData?.name.split(' ').map(n => n[0]).join('')}
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-semibold text-gray-900">{selectedChildData?.name}</h2>
            <p className="text-gray-600">{selectedChildData?.grade}</p>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{currentStats?.available}</div>
            <div className="text-sm text-gray-600">Available Points</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">#{currentStats?.rank}</div>
            <div className="text-sm text-gray-600">Class Rank</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <Coins className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <div className="text-lg font-bold text-gray-900">{currentStats?.totalPoints}</div>
            <div className="text-sm text-gray-600">Total Earned</div>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <TrendingUp className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <div className="text-lg font-bold text-gray-900">+{currentStats?.thisWeek}</div>
            <div className="text-sm text-gray-600">This Week</div>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <Calendar className="w-8 h-8 text-purple-600 mx-auto mb-2" />
            <div className="text-lg font-bold text-gray-900">+{currentStats?.thisMonth}</div>
            <div className="text-sm text-gray-600">This Month</div>
          </div>
          <div className="text-center p-4 bg-orange-50 rounded-lg">
            <Gift className="w-8 h-8 text-orange-600 mx-auto mb-2" />
            <div className="text-lg font-bold text-gray-900">{currentStats?.redeemed}</div>
            <div className="text-sm text-gray-600">Points Redeemed</div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white rounded-xl p-6 card-shadow">
        <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
          {[
            { id: 'overview', label: 'Overview', icon: Wallet },
            { id: 'history', label: 'Point History', icon: Clock },
            { id: 'achievements', label: 'Achievements', icon: Trophy }
          ].map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedTab(tab.id)}
                className={`flex-1 flex items-center justify-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  selectedTab === tab.id
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Tab Content */}
      {selectedTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Points Balance Card */}
          <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold">Reward Wallet</h3>
              <Wallet className="w-6 h-6" />
            </div>
            <div className="space-y-4">
              <div>
                <p className="text-blue-100">Available Balance</p>
                <p className="text-3xl font-bold">{currentStats?.available}</p>
                <p className="text-blue-100 text-sm">points</p>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-blue-400">
                <div>
                  <p className="text-blue-100 text-sm">This Week</p>
                  <p className="text-lg font-semibold">+{currentStats?.thisWeek}</p>
                </div>
                <div>
                  <p className="text-blue-100 text-sm">Redeemed</p>
                  <p className="text-lg font-semibold">{currentStats?.redeemed}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Performance Summary */}
          <div className="bg-white rounded-xl p-6 card-shadow">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Summary</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Trophy className="w-5 h-5 text-blue-600" />
                  <span className="font-medium text-gray-900">Class Rank</span>
                </div>
                <span className="text-lg font-bold text-blue-600">#{currentStats?.rank}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Target className="w-5 h-5 text-green-600" />
                  <span className="font-medium text-gray-900">Total Points</span>
                </div>
                <span className="text-lg font-bold text-green-600">{currentStats?.totalPoints}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Award className="w-5 h-5 text-purple-600" />
                  <span className="font-medium text-gray-900">Achievements</span>
                </div>
                <span className="text-lg font-bold text-purple-600">{currentAchievements?.length}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedTab === 'history' && (
        <div className="bg-white rounded-xl p-6 card-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Point History</h3>
          <div className="space-y-4">
            {currentHistory?.map((item) => (
              <div key={item.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-blue-300 transition-colors">
                <div className="flex items-center space-x-4">
                  <div className={`p-2 rounded-lg ${
                    item.type === 'earned' ? 'bg-green-100' : 'bg-red-100'
                  }`}>
                    {item.type === 'earned' ? 
                      <TrendingUp className="w-5 h-5 text-green-600" /> :
                      <Gift className="w-5 h-5 text-red-600" />
                    }
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{item.title}</h4>
                    <p className="text-sm text-gray-600">{item.description}</p>
                    <div className="flex items-center space-x-3 mt-1">
                      <span className="text-xs text-gray-500">{item.date} at {item.time}</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(item.category)}`}>
                        {item.category}
                      </span>
                    </div>
                  </div>
                </div>
                <div className={`font-bold text-lg ${
                  item.type === 'earned' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {item.type === 'earned' ? '+' : ''}{item.points}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedTab === 'achievements' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {currentAchievements?.map((achievement, index) => (
            <div key={index} className="bg-white rounded-xl p-6 card-shadow ring-2 ring-green-200">
              <div className="flex items-start justify-between mb-4">
                <div className="bg-yellow-500 p-3 rounded-lg">
                  <Trophy className="w-6 h-6 text-white" />
                </div>
                <div className="flex flex-col items-end space-y-1">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${getRarityColor(achievement.rarity)}`}>
                    {achievement.rarity}
                  </span>
                </div>
              </div>

              <div className="mb-4">
                <h3 className="text-lg font-semibold text-gray-900">{achievement.title}</h3>
                <p className="text-sm text-gray-600 mt-1">{achievement.description}</p>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-blue-600">
                    {achievement.points} points
                  </span>
                  <span className="text-sm text-gray-500">
                    Unlocked on {achievement.date}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="h-2 rounded-full bg-green-500 w-full"></div>
                </div>
                <div className="text-sm text-green-600 font-medium">
                  Achievement Completed!
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Quick Insights */}
      <div className="bg-white rounded-xl p-6 card-shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Quick Insights</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-4 bg-green-50 border-l-4 border-green-500 rounded">
            <h4 className="font-medium text-green-800">Great Progress!</h4>
            <p className="text-sm text-green-700 mt-1">
              {selectedChildData?.name} earned {currentStats?.thisWeek} points this week - above average!
            </p>
          </div>
          <div className="p-4 bg-blue-50 border-l-4 border-blue-500 rounded">
            <h4 className="font-medium text-blue-800">Class Ranking</h4>
            <p className="text-sm text-blue-700 mt-1">
              Currently ranked #{currentStats?.rank} out of {currentStats?.totalStudents} students.
            </p>
          </div>
          <div className="p-4 bg-purple-50 border-l-4 border-purple-500 rounded">
            <h4 className="font-medium text-purple-800">Achievements</h4>
            <p className="text-sm text-purple-700 mt-1">
              Unlocked {currentAchievements?.length} achievements - keep up the excellent work!
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ParentRewardWallet