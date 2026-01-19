import { useState, useEffect } from 'react'
import { 
  Wallet, 
  Gift, 
  Trophy, 
  Star,
  Coins,
  ShoppingCart,
  History,
  TrendingUp,
  Calendar,
  CheckCircle,
  Clock,
  Zap,
  Award,
  Target,
  Crown,
  Loader
} from 'lucide-react'

const API_BASE_URL = 'https://a2.onetradebot.com/api';

const RewardWallet = () => {
  const [selectedTab, setSelectedTab] = useState('overview')
  const [selectedReward, setSelectedReward] = useState(null)
  const [showRedeemModal, setShowRedeemModal] = useState(false)
  const [loading, setLoading] = useState(true)
  const [walletBalance, setWalletBalance] = useState(0)
  const [transactions, setTransactions] = useState([])
  
  const token = localStorage.getItem('accessToken');

  // Fetch wallet data
  useEffect(() => {
    const fetchWalletData = async () => {
      try {
        setLoading(true);
        
        // Fetch wallet balance
        const balanceRes = await fetch(`${API_BASE_URL}/wallet/balance`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (balanceRes.ok) {
          const balanceData = await balanceRes.json();
          setWalletBalance(balanceData.balance || 0);
        }
        
        // Fetch transaction history
        const txRes = await fetch(`${API_BASE_URL}/wallet/transactions`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (txRes.ok) {
          const txData = await txRes.json();
          setTransactions(txData);
        }
      } catch (err) {
        console.error('Error fetching wallet data:', err);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchWalletData();
    }
  }, [token]);

  // Calculate stats from real data
  const totalEarned = transactions
    .filter(tx => tx.type === 'credit')
    .reduce((sum, tx) => sum + tx.amount, 0);
  
  const totalRedeemed = transactions
    .filter(tx => tx.type === 'debit' || tx.type === 'withdraw')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const walletStats = [
    { 
      title: 'Current Balance', 
      value: `₹${walletBalance}`, 
      change: 'Available balance', 
      color: 'bg-blue-500', 
      icon: Coins 
    },
    { 
      title: 'Total Earned', 
      value: `₹${totalEarned}`, 
      change: 'All time earnings', 
      color: 'bg-green-500', 
      icon: Trophy 
    },
    { 
      title: 'Total Redeemed', 
      value: `₹${totalRedeemed}`, 
      change: `${transactions.filter(tx => tx.type === 'debit').length} transactions`, 
      color: 'bg-purple-500', 
      icon: Gift 
    },
    { 
      title: 'Transactions', 
      value: transactions.length.toString(), 
      change: 'Total history', 
      color: 'bg-orange-500', 
      icon: History 
    }
  ];

  const availableRewards = [
    {
      id: 1,
      title: 'Amazon Gift Card',
      description: '$10 Amazon Gift Card',
      points: 1000,
      image: '/api/placeholder/100/100',
      category: 'Gift Cards',
      available: 15,
      popularity: 95,
      difficulty: 'Easy'
    },
    {
      id: 2,
      title: 'Netflix Subscription',
      description: '1 Month Netflix Premium',
      points: 1500,
      image: '/api/placeholder/100/100',
      category: 'Subscriptions',
      available: 8,
      popularity: 88,
      difficulty: 'Medium'
    },
    {
      id: 3,
      title: 'Educational Course',
      description: 'Free Udemy Course Access',
      points: 800,
      image: '/api/placeholder/100/100',
      category: 'Education',
      available: 25,
      popularity: 92,
      difficulty: 'Easy'
    },
    {
      id: 4,
      title: 'Gaming Voucher',
      description: 'Steam $20 Gift Card',
      points: 2000,
      image: '/api/placeholder/100/100',
      category: 'Gaming',
      available: 5,
      popularity: 85,
      difficulty: 'Hard'
    },
    {
      id: 5,
      title: 'Book Collection',
      description: '5 Premium E-books',
      points: 600,
      image: '/api/placeholder/100/100',
      category: 'Education',
      available: 30,
      popularity: 78,
      difficulty: 'Easy'
    },
    {
      id: 6,
      title: 'Premium Badge',
      description: 'Exclusive Profile Badge',
      points: 500,
      image: '/api/placeholder/100/100',
      category: 'Badges',
      available: 50,
      popularity: 70,
      difficulty: 'Easy'
    }
  ];

  // Format transaction history from API
  const transactionHistory = transactions.map(tx => ({
    id: tx._id,
    type: tx.type === 'credit' ? 'earned' : 'redeemed',
    title: tx.reason || (tx.type === 'credit' ? 'Reward Earned' : 'Amount Used'),
    description: tx.reason || '-',
    points: tx.type === 'credit' ? tx.amount : -tx.amount,
    date: new Date(tx.createdAt).toLocaleDateString(),
    time: new Date(tx.createdAt).toLocaleTimeString(),
    status: tx.status
  }));

  const achievements = [
    {
      id: 1,
      title: 'Quiz Master',
      description: 'Complete 25 quizzes',
      progress: 24,
      target: 25,
      points: 500,
      icon: Crown,
      color: 'bg-yellow-500',
      unlocked: false
    },
    {
      id: 2,
      title: 'Perfect Scorer',
      description: 'Get 100% in 5 quizzes',
      progress: 3,
      target: 5,
      points: 300,
      icon: Target,
      color: 'bg-green-500',
      unlocked: false
    },
    {
      id: 3,
      title: 'Speed Demon',
      description: 'Complete 10 quizzes under time limit',
      progress: 10,
      target: 10,
      points: 250,
      icon: Zap,
      color: 'bg-blue-500',
      unlocked: true
    },
    {
      id: 4,
      title: 'Consistent Learner',
      description: 'Login for 30 consecutive days',
      progress: 12,
      target: 30,
      points: 400,
      icon: Calendar,
      color: 'bg-purple-500',
      unlocked: false
    }
  ]

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Easy': return 'bg-green-100 text-green-800'
      case 'Medium': return 'bg-yellow-100 text-yellow-800'
      case 'Hard': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const RedeemModal = ({ reward, onClose }) => {
    if (!reward) return null

    const handleRedeem = async () => {
      try {
        if (walletBalance < reward.points) {
          alert('Insufficient balance!');
          return;
        }

        const res = await fetch(`${API_BASE_URL}/wallet/debit`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            amount: reward.points,
            description: `Redeemed: ${reward.title}`
          })
        });

        if (res.ok) {
          alert('Reward redeemed successfully!');
          setWalletBalance(prev => prev - reward.points);
          onClose();
          // Refresh transactions
          window.location.reload();
        } else {
          const error = await res.json();
          alert(error.message || 'Failed to redeem reward');
        }
      } catch (err) {
        alert('Error redeeming reward');
      }
    };

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl max-w-md w-full mx-4">
          <div className="p-4 sm:p-6 border-b border-gray-200">
            <h3 className="text-base sm:text-lg font-semibold text-gray-900">Redeem Reward</h3>
          </div>
          
          <div className="p-4 sm:p-6 space-y-3 sm:space-y-4">
            <div className="text-center">
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gray-200 rounded-lg mx-auto mb-3 sm:mb-4"></div>
              <h4 className="font-medium text-gray-900 text-sm sm:text-base">{reward.title}</h4>
              <p className="text-gray-600 text-xs sm:text-sm">{reward.description}</p>
            </div>

            <div className="bg-blue-50 p-3 sm:p-4 rounded-lg">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-gray-600">Points Required:</span>
                <span className="text-xl font-bold text-blue-600">₹{reward.points}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Your Balance:</span>
                <span className={`text-lg font-semibold ${walletBalance >= reward.points ? 'text-green-600' : 'text-red-600'}`}>
                  ₹{walletBalance}
                </span>
              </div>
            </div>

            <div className="text-xs sm:text-sm text-gray-600">
              <p>• Reward will be processed immediately</p>
              <p>• Points will be deducted from your balance</p>
              <p>• Transaction will appear in your history</p>
            </div>

            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3">
              <button 
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm"
              >
                Cancel
              </button>
              <button 
                onClick={handleRedeem}
                disabled={walletBalance < reward.points}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                Redeem Now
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
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Reward Wallet</h1>
          <p className="text-gray-600 mt-1 text-sm sm:text-base">Earn points by completing quizzes and redeem exciting rewards</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {walletStats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <div key={index} className="bg-white rounded-xl p-4 sm:p-6 card-shadow hover:card-shadow-lg transition-all duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-xl sm:text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                  <p className="text-xs sm:text-sm text-green-600 mt-1">{stat.change}</p>
                </div>
                <div className={`${stat.color} p-2 sm:p-3 rounded-lg`}>
                  <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Tab Navigation */}
      <div className="bg-white rounded-xl p-3 sm:p-6 card-shadow">
        <div className="flex space-x-0.5 sm:space-x-1 bg-gray-100 rounded-lg p-0.5 sm:p-1 overflow-x-auto">
          {[
            { id: 'overview', label: 'Overview', icon: Wallet },
            { id: 'rewards', label: 'Available Rewards', icon: Gift },
            { id: 'history', label: 'Transaction History', icon: History },
            { id: 'achievements', label: 'Achievements', icon: Trophy }
          ].map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedTab(tab.id)}
                className={`flex-1 flex flex-col sm:flex-row items-center justify-center space-y-1 sm:space-y-0 sm:space-x-2 px-1 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200 whitespace-nowrap ${
                  selectedTab === tab.id
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Icon className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="hidden md:inline text-xs sm:text-sm">{tab.label}</span>
                <span className="md:hidden text-xs">{tab.id === 'rewards' ? 'Rewards' : tab.id === 'history' ? 'History' : tab.id === 'achievements' ? 'Awards' : tab.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Tab Content */}
      {selectedTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {/* Points Balance */}
          <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl p-4 sm:p-6 text-white">
            <div className="flex items-center justify-between mb-4 sm:mb-6">
              <h3 className="text-base sm:text-lg font-semibold">Your Wallet</h3>
              <Wallet className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="space-y-3 sm:space-y-4">
              <div>
                <p className="text-blue-100 text-sm">Available Balance</p>
                <p className="text-2xl sm:text-3xl font-bold">₹{walletBalance}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <p className="text-blue-100 text-xs sm:text-sm">Total Earned</p>
                  <p className="text-base sm:text-lg font-semibold">₹{totalEarned}</p>
                </div>
                <div>
                  <p className="text-blue-100 text-xs sm:text-sm">Total Spent</p>
                  <p className="text-base sm:text-lg font-semibold">₹{totalRedeemed}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-xl p-4 sm:p-6 card-shadow">
            <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">Quick Actions</h3>
            <div className="space-y-2 sm:space-y-3">
              <button className="w-full flex items-center space-x-3 p-2 sm:p-3 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors">
                <Gift className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 flex-shrink-0" />
                <span className="text-left flex-1">
                  <div className="font-medium text-gray-900 text-sm sm:text-base">Browse Rewards</div>
                  <div className="text-xs sm:text-sm text-gray-500">See available rewards</div>
                </span>
              </button>
              <button className="w-full flex items-center space-x-3 p-2 sm:p-3 border border-gray-200 rounded-lg hover:border-green-300 hover:bg-green-50 transition-colors">
                <Trophy className="w-4 h-4 sm:w-5 sm:h-5 text-green-600 flex-shrink-0" />
                <span className="text-left flex-1">
                  <div className="font-medium text-gray-900 text-sm sm:text-base">Take Quiz</div>
                  <div className="text-xs sm:text-sm text-gray-500">Earn more points</div>
                </span>
              </button>
              <button className="w-full flex items-center space-x-3 p-2 sm:p-3 border border-gray-200 rounded-lg hover:border-purple-300 hover:bg-purple-50 transition-colors">
                <Star className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600 flex-shrink-0" />
                <span className="text-left flex-1">
                  <div className="font-medium text-gray-900 text-sm sm:text-base">View Achievements</div>
                  <div className="text-xs sm:text-sm text-gray-500">Track your progress</div>
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedTab === 'rewards' && (
        <div className="space-y-4 sm:space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {availableRewards.map((reward) => (
              <div key={reward.id} className="bg-white rounded-xl p-4 sm:p-6 card-shadow hover:card-shadow-lg transition-all duration-200">
                <div className="w-full h-24 sm:h-32 bg-gray-200 rounded-lg mb-3 sm:mb-4"></div>
                <div className="space-y-2 sm:space-y-3">
                  <div>
                    <h3 className="font-semibold text-gray-900 text-sm sm:text-base">{reward.title}</h3>
                    <p className="text-xs sm:text-sm text-gray-600">{reward.description}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(reward.difficulty)}`}>
                      {reward.difficulty}
                    </span>
                    <span className="text-xs text-gray-500">{reward.available} left</span>
                  </div>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-2 sm:space-y-0 pt-2 border-t border-gray-200">
                    <div className="flex items-center space-x-1">
                      <Coins className="w-3 h-3 sm:w-4 sm:h-4 text-blue-600" />
                      <span className="font-semibold text-blue-600 text-sm">{reward.points}</span>
                    </div>
                    <button 
                      onClick={() => {setSelectedReward(reward); setShowRedeemModal(true)}}
                      className="w-full sm:w-auto px-3 sm:px-4 py-1.5 sm:py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-xs sm:text-sm"
                      disabled={2850 < reward.points}
                    >
                      {2850 >= reward.points ? 'Redeem' : 'Not Enough Points'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedTab === 'history' && (
        <div className="bg-white rounded-xl p-4 sm:p-6 card-shadow">
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4 sm:mb-6">Transaction History</h3>
          {transactionHistory.length === 0 ? (
            <div className="text-center py-12">
              <History className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Transactions Yet</h3>
              <p className="text-gray-600">Your transaction history will appear here</p>
            </div>
          ) : (
            <div className="space-y-3 sm:space-y-4">
              {transactionHistory.map((transaction) => (
                <div key={transaction.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 sm:p-4 border border-gray-200 rounded-lg space-y-2 sm:space-y-0">
                  <div className="flex items-center space-x-3 w-full sm:w-auto">
                    <div className={`p-1.5 sm:p-2 rounded-lg ${
                      transaction.type === 'earned' ? 'bg-green-100' : 'bg-red-100'
                    }`}>
                      {transaction.type === 'earned' ? 
                        <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-green-600" /> :
                        <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5 text-red-600" />
                      }
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 text-sm sm:text-base">{transaction.title}</h4>
                      <p className="text-xs sm:text-sm text-gray-600">{transaction.description}</p>
                      <p className="text-xs text-gray-500">{transaction.date} at {transaction.time}</p>
                      {transaction.status && (
                        <span className={`inline-block px-2 py-0.5 rounded text-xs ${
                          transaction.status === 'approved' ? 'bg-green-100 text-green-700' :
                          transaction.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {transaction.status}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className={`font-semibold text-sm sm:text-base ${
                    transaction.type === 'earned' ? 'text-green-600' : 'text-red-600'
                  } self-end sm:self-center`}>
                    {transaction.points > 0 ? '+' : ''}₹{Math.abs(transaction.points)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {selectedTab === 'achievements' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {achievements.map((achievement) => {
            const Icon = achievement.icon
            return (
              <div key={achievement.id} className={`bg-white rounded-xl p-4 sm:p-6 card-shadow ${
                achievement.unlocked ? 'ring-2 ring-green-200' : ''
              }`}>
                <div className="flex items-start justify-between mb-3 sm:mb-4">
                  <div className="flex items-center space-x-2 sm:space-x-3">
                    <div className={`${achievement.color} p-2 sm:p-3 rounded-lg ${
                      achievement.unlocked ? '' : 'opacity-50'
                    }`}>
                      <Icon className="w-4 h-4 sm:w-6 sm:h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 text-sm sm:text-base">{achievement.title}</h3>
                      <p className="text-xs sm:text-sm text-gray-600">{achievement.description}</p>
                    </div>
                  </div>
                  {achievement.unlocked && (
                    <CheckCircle className="w-5 h-5 sm:w-6 sm:h-6 text-green-600 flex-shrink-0" />
                  )}
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-xs sm:text-sm">
                    <span className="text-gray-600">Progress</span>
                    <span className="font-medium">
                      {achievement.progress}/{achievement.target}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1.5 sm:h-2">
                    <div 
                      className={`h-1.5 sm:h-2 rounded-full transition-all duration-300 ${
                        achievement.unlocked ? 'bg-green-500' : 'bg-blue-500'
                      }`}
                      style={{ width: `${(achievement.progress / achievement.target) * 100}%` }}
                    ></div>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center space-y-1 sm:space-y-0">
                    <span className="text-xs sm:text-sm text-gray-600">
                      {achievement.unlocked ? 'Completed!' : `${achievement.target - achievement.progress} more to go`}
                    </span>
                    <span className="text-xs sm:text-sm font-medium text-blue-600">
                      {achievement.points} points
                    </span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Redeem Modal */}
      {showRedeemModal && (
        <RedeemModal 
          reward={selectedReward} 
          onClose={() => {setShowRedeemModal(false); setSelectedReward(null)}} 
        />
      )}
    </div>
  )
}

export default RewardWallet