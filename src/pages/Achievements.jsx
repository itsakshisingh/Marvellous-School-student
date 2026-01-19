import { useState } from 'react'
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
  Search
} from 'lucide-react'

const Achievements = () => {
  const [selectedChild, setSelectedChild] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [filterBy, setFilterBy] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')

  const children = [
    { id: '', name: 'All Children' },
    { id: 'john', name: 'John Smith' },
    { id: 'sarah', name: 'Sarah Smith' }
  ]

  // Sample achievements data
  const achievementsData = {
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
    
    const matchesFilter = filterBy === 'all' || 
                         (filterBy === 'unlocked' && achievement.unlocked) ||
                         (filterBy === 'locked' && !achievement.unlocked) ||
                         achievement.type === filterBy
    
    const matchesCategory = categoryFilter === 'all' || 
                           achievement.category.toLowerCase() === categoryFilter

    return matchesSearch && matchesFilter && matchesCategory
  })

  // Stats calculations
  const unlockedCount = currentAchievements.filter(a => a.unlocked).length
  const totalPoints = currentAchievements.filter(a => a.unlocked).reduce((sum, a) => sum + a.points, 0)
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
      {/* Header */}
      <div className="space-y-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Achievements</h1>
          <p className="text-sm text-gray-600">Track learning milestones and progress</p>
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
              <p className="text-xs text-gray-600">Unlocked</p>
              <p className="text-lg font-bold text-gray-900">{unlockedCount}</p>
              <p className="text-xs text-gray-500">of {currentAchievements.length}</p>
            </div>
            <div className="bg-green-500 p-2 rounded-lg">
              <Trophy className="w-4 h-4 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-3 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-600">Points</p>
              <p className="text-lg font-bold text-gray-900">{totalPoints}</p>
              <p className="text-xs text-gray-500">earned</p>
            </div>
            <div className="bg-blue-500 p-2 rounded-lg">
              <Star className="w-4 h-4 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-3 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-600">Epic+</p>
              <p className="text-lg font-bold text-gray-900">{rarityCount.legendary + rarityCount.epic}</p>
              <p className="text-xs text-gray-500">rare items</p>
            </div>
            <div className="bg-purple-500 p-2 rounded-lg">
              <Crown className="w-4 h-4 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-3 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-600">Progress</p>
              <p className="text-lg font-bold text-gray-900">
                {Math.round((unlockedCount / currentAchievements.length) * 100)}%
              </p>
              <p className="text-xs text-gray-500">complete</p>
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
              { id: 'unlocked', name: 'Unlocked' },
              { id: 'locked', name: 'Locked' },
              { id: 'academic', name: 'Academic' },
              { id: 'reading', name: 'Reading' },
              { id: 'social', name: 'Social' }
            ].map((filter) => (
              <button
                key={filter.id}
                onClick={() => setFilterBy(filter.id)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filterBy === filter.id
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-700'
                }`}
              >
                {filter.name}
              </button>
            ))}
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap gap-2">
            {['all', 'academic', 'reading', 'social', 'consistency', 'timeliness'].map((category) => (
              <button
                key={category}
                onClick={() => setCategoryFilter(category)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  categoryFilter === category
                    ? 'bg-purple-500 text-white'
                    : 'bg-purple-100 text-purple-700'
                }`}
              >
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Achievements Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredAchievements.map((achievement) => {
          const Icon = achievement.icon
          const progressPercentage = (achievement.progress / achievement.target) * 100

          return (
            <div
              key={achievement.id}
              className={`bg-white rounded-lg p-4 shadow-sm hover:shadow-md transition-all duration-200 border-l-4 ${
                achievement.unlocked 
                  ? 'border-green-500 opacity-100' 
                  : 'border-gray-300 opacity-75'
              }`}
            >
              {/* Achievement Header */}
              <div className="flex items-start justify-between mb-3">
                <div className={`p-3 rounded-lg ${
                  achievement.unlocked 
                    ? 'bg-green-100 text-green-600' 
                    : 'bg-gray-100 text-gray-400'
                }`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div className="flex flex-col items-end space-y-1">
                  <span className={`text-xs font-medium px-2 py-1 rounded-full border ${getRarityColor(achievement.rarity)}`}>
                    {achievement.rarity}
                  </span>
                  <span className="text-xs text-gray-500">
                    +{achievement.points} pts
                  </span>
                </div>
              </div>

              {/* Achievement Info */}
              <div className="space-y-2">
                <h3 className={`text-base font-semibold ${
                  achievement.unlocked ? 'text-gray-900' : 'text-gray-500'
                }`}>
                  {achievement.title}
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {achievement.description}
                </p>

                {/* Progress Bar */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-medium text-gray-700">
                      Progress
                    </span>
                    <span className="text-xs text-gray-500">
                      {achievement.progress}/{achievement.target}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all duration-300 ${getProgressColor(achievement.progress, achievement.target)}`}
                      style={{ width: `${Math.min(progressPercentage, 100)}%` }}
                    />
                  </div>
                  <span className="text-xs text-gray-500">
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
                  <span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded-full">
                    {achievement.category}
                  </span>
                  {achievement.unlocked && (
                    <div className="flex items-center space-x-1">
                      <Trophy className="w-3 h-3 text-green-500" />
                      <span className="text-xs text-green-600 font-medium">Achieved</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Empty State */}
      {filteredAchievements.length === 0 && (
        <div className="bg-white rounded-lg p-8 text-center">
          <Trophy className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No achievements found</h3>
          <p className="text-gray-600">
            {searchTerm ? 'Try adjusting your search or filters' : 'Keep learning to unlock achievements!'}
          </p>
        </div>
      )}
    </div>
  )
}

export default Achievements