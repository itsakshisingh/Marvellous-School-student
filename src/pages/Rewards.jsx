import { useState } from 'react'
import { 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Eye,
  Award,
  Gift,
  Trophy,
  Star,
  MoreVertical,
  Download,
  Calendar,
  Users
} from 'lucide-react'

const Rewards = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterType, setFilterType] = useState('all')
  const [showAddModal, setShowAddModal] = useState(false)
  const [selectedReward, setSelectedReward] = useState(null)

  const rewards = [
    {
      id: 1,
      name: 'Quiz Master Badge',
      description: 'Awarded for completing 50 quizzes with 90% average score',
      type: 'badge',
      value: 0,
      currency: 'points',
      condition: 'Complete 50 quizzes with 90%+ average',
      icon: '🏆',
      color: '#F59E0B',
      status: 'active',
      recipients: 234,
      totalAwarded: 234,
      createdAt: '2024-01-15',
      validUntil: null,
      isAutomatic: true
    },
    {
      id: 2,
      name: 'Monthly Top Scorer',
      description: 'Cash reward for highest scoring student each month',
      type: 'cash',
      value: 100,
      currency: 'USD',
      condition: 'Highest monthly score',
      icon: '💰',
      color: '#10B981',
      status: 'active',
      recipients: 12,
      totalAwarded: 1200,
      createdAt: '2024-01-10',
      validUntil: '2024-12-31',
      isAutomatic: false
    },
    {
      id: 3,
      name: 'Study Streak Bonus',
      description: 'Points reward for maintaining daily quiz streak',
      type: 'points',
      value: 500,
      currency: 'points',
      condition: '30-day consecutive quiz streak',
      icon: '🔥',
      color: '#EF4444',
      status: 'active',
      recipients: 89,
      totalAwarded: 44500,
      createdAt: '2024-01-08',
      validUntil: null,
      isAutomatic: true
    },
    {
      id: 4,
      name: 'Subject Expert',
      description: 'Certificate for mastering a specific subject',
      type: 'certificate',
      value: 0,
      currency: 'certificate',
      condition: '95% average in subject with 20+ quizzes',
      icon: '🎓',
      color: '#8B5CF6',
      status: 'active',
      recipients: 156,
      totalAwarded: 156,
      createdAt: '2024-01-05',
      validUntil: null,
      isAutomatic: true
    },
    {
      id: 5,
      name: 'Premium Upgrade',
      description: 'Free premium subscription for exceptional performance',
      type: 'subscription',
      value: 19.99,
      currency: 'USD',
      condition: 'Top 5% performers monthly',
      icon: '👑',
      color: '#3B82F6',
      status: 'active',
      recipients: 25,
      totalAwarded: 499.75,
      createdAt: '2024-01-03',
      validUntil: '2024-06-30',
      isAutomatic: false
    },
    {
      id: 6,
      name: 'Early Bird Bonus',
      description: 'Extra points for completing morning quizzes',
      type: 'points',
      value: 100,
      currency: 'points',
      condition: 'Complete quiz before 9 AM',
      icon: '🌅',
      color: '#06B6D4',
      status: 'inactive',
      recipients: 67,
      totalAwarded: 6700,
      createdAt: '2024-01-01',
      validUntil: '2024-03-31',
      isAutomatic: true
    }
  ]

  const stats = [
    { 
      title: 'Total Rewards', 
      value: rewards.length, 
      change: '+2 this month', 
      color: 'bg-purple-500' 
    },
    { 
      title: 'Active Rewards', 
      value: rewards.filter(r => r.status === 'active').length, 
      change: '+1 this week', 
      color: 'bg-green-500' 
    },
    { 
      title: 'Total Recipients', 
      value: rewards.reduce((sum, r) => sum + r.recipients, 0), 
      change: '+45 this month', 
      color: 'bg-blue-500' 
    },
    { 
      title: 'Value Distributed', 
      value: `$${rewards.reduce((sum, r) => sum + (r.currency === 'USD' ? r.totalAwarded : 0), 0).toLocaleString()}`, 
      change: '+$234 this month', 
      color: 'bg-yellow-500' 
    }
  ]

  const getTypeColor = (type) => {
    switch (type) {
      case 'badge': return 'bg-yellow-100 text-yellow-800'
      case 'cash': return 'bg-green-100 text-green-800'
      case 'points': return 'bg-blue-100 text-blue-800'
      case 'certificate': return 'bg-purple-100 text-purple-800'
      case 'subscription': return 'bg-indigo-100 text-indigo-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getValueDisplay = (reward) => {
    if (reward.value === 0) return 'Free'
    return `${reward.value} ${reward.currency.toUpperCase()}`
  }

  const filteredRewards = rewards.filter(reward => {
    const matchesSearch = reward.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         reward.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === 'all' || reward.status === filterStatus
    const matchesType = filterType === 'all' || reward.type === filterType
    return matchesSearch && matchesStatus && matchesType
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Rewards Management</h1>
          <p className="text-gray-600 mt-1">Create and manage rewards to motivate and engage your users</p>
        </div>
        <div className="flex items-center space-x-3 mt-4 sm:mt-0">
          <button className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Reward</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-xl p-6 card-shadow hover:card-shadow-lg transition-all duration-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                <p className="text-sm text-green-600 mt-1">{stat.change}</p>
              </div>
              <div className={`${stat.color} p-3 rounded-lg`}>
                <Award className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-xl p-6 card-shadow">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search rewards..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none w-64"
              />
            </div>
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-gray-400" />
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option value="all">All Types</option>
                <option value="badge">Badge</option>
                <option value="cash">Cash</option>
                <option value="points">Points</option>
                <option value="certificate">Certificate</option>
                <option value="subscription">Subscription</option>
              </select>
            </div>
            <div className="flex items-center space-x-2">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
          <div className="text-sm text-gray-600">
            Showing {filteredRewards.length} of {rewards.length} rewards
          </div>
        </div>
      </div>

      {/* Rewards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredRewards.map((reward) => (
          <div key={reward.id} className="bg-white rounded-xl p-6 card-shadow hover:card-shadow-lg transition-all duration-200">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div 
                  className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl"
                  style={{ backgroundColor: `${reward.color}20`, color: reward.color }}
                >
                  {reward.icon}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{reward.name}</h3>
                  <div className="flex items-center space-x-2 mt-1">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getTypeColor(reward.type)}`}>
                      {reward.type}
                    </span>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      reward.status === 'active' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {reward.status}
                    </span>
                  </div>
                </div>
              </div>
              <div className="relative">
                <button className="p-1 hover:bg-gray-100 rounded-md transition-colors">
                  <MoreVertical className="w-4 h-4 text-gray-400" />
                </button>
              </div>
            </div>

            <p className="text-gray-600 text-sm mb-4">{reward.description}</p>

            {/* Reward Details */}
            <div className="space-y-3 mb-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Value:</span>
                <span className="font-medium">{getValueDisplay(reward)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Condition:</span>
                <span className="font-medium text-right">{reward.condition}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Type:</span>
                <span className="font-medium">{reward.isAutomatic ? 'Automatic' : 'Manual'}</span>
              </div>
              {reward.validUntil && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Valid Until:</span>
                  <span className="font-medium">{reward.validUntil}</span>
                </div>
              )}
            </div>

            {/* Statistics */}
            <div className="border-t border-gray-200 pt-4">
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="text-center">
                  <div className="flex items-center justify-center space-x-1">
                    <Users className="w-4 h-4 text-gray-400" />
                    <p className="text-lg font-bold text-gray-900">{reward.recipients}</p>
                  </div>
                  <p className="text-xs text-gray-500">Recipients</p>
                </div>
                <div className="text-center">
                  <div className="flex items-center justify-center space-x-1">
                    <Gift className="w-4 h-4 text-gray-400" />
                    <p className="text-lg font-bold text-gray-900">
                      {reward.currency === 'USD' ? `$${reward.totalAwarded}` : reward.totalAwarded}
                    </p>
                  </div>
                  <p className="text-xs text-gray-500">Total Awarded</p>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                    <Eye className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => setSelectedReward(reward)}
                    className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="text-xs text-gray-500">
                  Created: {reward.createdAt}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredRewards.length === 0 && (
        <div className="bg-white rounded-xl p-12 text-center card-shadow">
          <Award className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No rewards found</h3>
          <p className="text-gray-600 mb-4">
            {searchTerm || filterStatus !== 'all' || filterType !== 'all'
              ? 'Try adjusting your search or filter criteria.'
              : 'Get started by creating your first reward.'
            }
          </p>
          {(!searchTerm && filterStatus === 'all' && filterType === 'all') && (
            <button 
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Create Reward</span>
            </button>
          )}
        </div>
      )}

      {/* Add/Edit Modal */}
      {(showAddModal || selectedReward) && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              {selectedReward ? 'Edit Reward' : 'Add New Reward'}
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Reward Name</label>
                <input
                  type="text"
                  defaultValue={selectedReward?.name}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="Enter reward name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Icon</label>
                <input
                  type="text"
                  defaultValue={selectedReward?.icon}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="Enter emoji icon"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  defaultValue={selectedReward?.description}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  rows="3"
                  placeholder="Enter description"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Reward Type</label>
                <select
                  defaultValue={selectedReward?.type || 'points'}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                >
                  <option value="badge">Badge</option>
                  <option value="cash">Cash</option>
                  <option value="points">Points</option>
                  <option value="certificate">Certificate</option>
                  <option value="subscription">Subscription</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Value</label>
                <input
                  type="number"
                  defaultValue={selectedReward?.value}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="0"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Condition</label>
                <input
                  type="text"
                  defaultValue={selectedReward?.condition}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="Enter reward condition"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Valid Until (Optional)</label>
                <input
                  type="date"
                  defaultValue={selectedReward?.validUntil}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Color</label>
                <input
                  type="color"
                  defaultValue={selectedReward?.color || '#3B82F6'}
                  className="w-full h-10 border border-gray-300 rounded-lg"
                />
              </div>

              <div className="flex items-center space-x-4">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    defaultChecked={selectedReward?.isAutomatic ?? true}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <span className="ml-2 text-sm text-gray-700">Automatic Award</span>
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                <select
                  defaultValue={selectedReward?.status || 'active'}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>

            <div className="flex items-center space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowAddModal(false)
                  setSelectedReward(null)
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                {selectedReward ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Rewards