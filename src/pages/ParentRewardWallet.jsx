import { useState, useEffect } from 'react'
import {
  Wallet,
  Gift,
  Trophy,
  Coins,
  TrendingUp,
  Calendar,
  Download,
  AlertCircle,
  Loader,
  Award,
  Target,
  Clock
} from 'lucide-react'
import { API_BASE_URL } from '../config/api';

const ParentRewardWallet = () => {
  const [selectedTab, setSelectedTab] = useState('overview')
  const [selectedChild, setSelectedChild] = useState('')
  const [children, setChildren] = useState([])
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Fetch children wallet data from API
  useEffect(() => {
    const loadChildrenWallets = async () => {
      try {
        setLoading(true)
        setError(null)

        // Get token from localStorage
        const storedUser = localStorage.getItem('user')
        if (!storedUser) {
          throw new Error('No user found in localStorage')
        }

        const userData = JSON.parse(storedUser)
        const token = userData.token

        if (!token) {
          throw new Error('No token found')
        }

        // Fetch wallet data
        const walletResponse = await fetch(`${API_BASE_URL}/parents/children/wallets`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        })

        if (!walletResponse.ok) {
          throw new Error(`HTTP error! status: ${walletResponse.status}`)
        }

        const walletResult = await walletResponse.json()

        if (walletResult.success && walletResult.data) {
          const childrenData = walletResult.data.map(child => ({
            id: child.studentId,
            name: child.studentName,
            email: child.email,
            balance: child.walletBalance,
            rank: child.rank,
            percentile: child.percentile,
            totalUsers: child.totalUsers
          }))

          setChildren(childrenData)

          // Set first child as selected by default
          if (childrenData.length > 0) {
            setSelectedChild(childrenData[0].id)
          }
        } else {
          throw new Error('Invalid response format')
        }

        // Fetch transactions data
        const transactionsResponse = await fetch(`${API_BASE_URL}/parents/children/transactions`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        })

        if (transactionsResponse.ok) {
          const transactionsResult = await transactionsResponse.json()
          if (transactionsResult.success && transactionsResult.transactions) {
            setTransactions(transactionsResult.transactions)
          }
        }
      } catch (err) {
        console.error('Error fetching data:', err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadChildrenWallets()
  }, [])

  // Mock data for demonstration - replace with actual API calls when available
  const walletStats = {
    totalPoints: 0,
    redeemed: 0,
    available: 0,
    thisWeek: 0,
    thisMonth: 0,
    rank: 0,
    totalStudents: 0
  }

  const rewardHistory = []
  const achievements = []

  const selectedChildData = children.find(child => child.id === selectedChild)
  const currentStats = selectedChildData ? {
    totalPoints: selectedChildData.percentile,
    redeemed: selectedChildData.percentile,
    available: selectedChildData.balance,
    thisWeek: 0,
    thisMonth: 0,
    rank: selectedChildData.rank,
    totalStudents: selectedChildData.totalUsers
  } : walletStats

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <Loader className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading children wallet data...</p>
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <AlertCircle className="w-8 h-8 text-red-600 mx-auto mb-4" />
          <p className="text-red-600 mb-4">Error loading wallet data: {error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  // No children found
  if (children.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <Wallet className="w-8 h-8 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No children found in your account.</p>
        </div>
      </div>
    )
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
          {/* <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            <Download className="w-4 h-4" />
            <span>Export Report</span>
          </button> */}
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
            <p className="text-gray-600">{selectedChildData?.email}</p>
          </div>
          {/* <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{currentStats?.available || 0}</div>
            <div className="text-sm text-gray-600">Available Points</div>
          </div> */}
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">#{currentStats?.rank || 'N/A'}</div>
            <div className="text-sm text-gray-600">Class Rank</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <Coins className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <div className="text-lg font-bold text-gray-900">{currentStats?.totalPoints || 0}%</div>
            <div className="text-sm text-gray-600">Percentile</div>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <TrendingUp className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <div className="text-lg font-bold text-gray-900">+{currentStats?.thisWeek || 0}</div>
            <div className="text-sm text-gray-600">This Week</div>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <Calendar className="w-8 h-8 text-purple-600 mx-auto mb-2" />
            <div className="text-lg font-bold text-gray-900">+{currentStats?.thisMonth || 0}</div>
            <div className="text-sm text-gray-600">This Month</div>
          </div>
          <div className="text-center p-4 bg-orange-50 rounded-lg">
            <Gift className="w-8 h-8 text-orange-600 mx-auto mb-2" />
            <div className="text-lg font-bold text-gray-900">{currentStats?.redeemed || 0}%</div>
            <div className="text-sm text-gray-600">Percentile</div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white rounded-xl p-6 card-shadow">
        <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
          {[
            { id: 'overview', label: 'Overview', icon: Wallet },
            { id: 'transactions', label: 'Transactions', icon: Clock }
          ].map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedTab(tab.id)}
                className={`flex-1 flex items-center justify-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${selectedTab === tab.id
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
                <p className="text-3xl font-bold">{currentStats?.available || 0}</p>
                <p className="text-blue-100 text-sm">points</p>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-blue-400">
                <div>
                  <p className="text-blue-100 text-sm">This Week</p>
                  <p className="text-lg font-semibold">+{currentStats?.thisWeek || 0}</p>
                </div>
                <div>
                  <p className="text-blue-100 text-sm">Percentile</p>
                  <p className="text-lg font-semibold">{currentStats?.redeemed || 0}%</p>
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
                <span className="text-lg font-bold text-blue-600">#{currentStats?.rank || 'N/A'}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Target className="w-5 h-5 text-green-600" />
                  <span className="font-medium text-gray-900">Percentile</span>
                </div>
                <span className="text-lg font-bold text-green-600">{currentStats?.totalPoints || 0}%</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Award className="w-5 h-5 text-purple-600" />
                  <span className="font-medium text-gray-900">Achievements</span>
                </div>
                <span className="text-lg font-bold text-purple-600">{achievements?.length || 0}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedTab === 'transactions' && (
        <div className="bg-white rounded-xl p-6 card-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Transaction History</h3>
          {(() => {
            const childTransactions = transactions.filter(t => t.student._id === selectedChildData?.id)

            if (childTransactions.length === 0) {
              return (
                <div className="text-center py-8">
                  <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No transactions found for {selectedChildData?.name}.</p>
                </div>
              )
            }

            return (
              <div className="space-y-4">
                {childTransactions.map((transaction) => (
                  <div key={transaction._id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-blue-300 transition-colors">
                    <div className="flex items-center space-x-4 flex-1">
                      <div className={`p-2 rounded-lg ${transaction.paymentStatus === 'success' ? 'bg-green-100' : 'bg-yellow-100'
                        }`}>
                        <Gift className={`w-5 h-5 ${transaction.paymentStatus === 'success' ? 'text-green-600' : 'text-yellow-600'
                          }`} />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">
                          {transaction.exam ? transaction.exam.title : 'General Transaction'}
                        </h4>
                        <p className="text-sm text-gray-600">
                          {transaction.exam ? `Exam Fee: ₹${transaction.amount}` : `Amount: ₹${transaction.amount}`}
                        </p>
                        <div className="flex items-center space-x-3 mt-1">
                          <span className="text-xs text-gray-500">
                            {new Date(transaction.createdAt).toLocaleDateString('en-IN', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric'
                            })}
                          </span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${transaction.paymentStatus === 'success'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-yellow-100 text-yellow-800'
                            }`}>
                            {transaction.paymentStatus === 'success' ? 'Paid' : 'Pending'}
                          </span>
                          {transaction.amount === 0 && (
                            <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                              Free
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className={`font-bold text-lg ${transaction.paymentStatus === 'success' ? 'text-green-600' : 'text-yellow-600'
                      }`}>
                      ₹{transaction.amount}
                    </div>
                  </div>
                ))}
              </div>
            )
          })()}
        </div>
      )}

      {/* Quick Insights */}
      <div className="bg-white rounded-xl p-6 card-shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Quick Insights</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-4 bg-green-50 border-l-4 border-green-500 rounded">
            <h4 className="font-medium text-green-800">Wallet Balance</h4>
            <p className="text-sm text-green-700 mt-1">
              {selectedChildData?.name} has {currentStats?.available || 0} points available in their wallet.
            </p>
          </div>
          <div className="p-4 bg-blue-50 border-l-4 border-blue-500 rounded">
            <h4 className="font-medium text-blue-800">Account Status</h4>
            <p className="text-sm text-blue-700 mt-1">
              Account is active and ready for earning rewards through quizzes and activities.
            </p>
          </div>
          <div className="p-4 bg-purple-50 border-l-4 border-purple-500 rounded">
            <h4 className="font-medium text-purple-800">Next Steps</h4>
            <p className="text-sm text-purple-700 mt-1">
              Encourage {selectedChildData?.name} to participate in more quizzes to earn points!
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ParentRewardWallet