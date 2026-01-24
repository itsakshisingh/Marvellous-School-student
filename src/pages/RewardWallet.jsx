import { useState, useEffect } from 'react'
import {
  Wallet,
  History,
  Calendar,
  ShoppingBag,
  BookOpen,
  Loader,
  IndianRupee
} from 'lucide-react'

const API_BASE_URL = 'https://a2.onetradebot.com/api';

const RewardWallet = () => {
  const [selectedTab, setSelectedTab] = useState('overview')
  const [loading, setLoading] = useState(true)
  const [purchases, setPurchases] = useState([])
  const [totalPurchases, setTotalPurchases] = useState(0)

  const token = localStorage.getItem('accessToken');

  // Fetch purchased exams
  useEffect(() => {
    const fetchPurchases = async () => {
      try {
        setLoading(true);

        const response = await fetch(`${API_BASE_URL}/exam-purchase/my`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (response.ok) {
          const data = await response.json();
          console.log('Purchases data:', data);

          // Handle both 'purchases' and 'transactions' array from API
          const transactionsData = data.transactions || data.purchases || [];
          setPurchases(transactionsData);
          setTotalPurchases(data.count || data.totalPurchases || transactionsData.length);
        }
      } catch (err) {
        console.error('Error fetching purchases:', err);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchPurchases();
    }
  }, [token]);

  // Calculate total amount spent
  const totalSpent = purchases.reduce((sum, purchase) => sum + (purchase.amount || 0), 0);

  const walletStats = [
    {
      title: 'Total Purchases',
      value: totalPurchases.toString(),
      change: 'Exams purchased',
      color: 'bg-blue-500',
      icon: ShoppingBag
    },
    {
      title: 'Total Spent',
      value: `₹${totalSpent}`,
      change: 'All time spending',
      color: 'bg-purple-500',
      icon: IndianRupee
    },
    {
      title: 'This Month',
      value: purchases.filter(p => {
        const purchaseDate = new Date(p.createdAt);
        const now = new Date();
        return purchaseDate.getMonth() === now.getMonth() &&
          purchaseDate.getFullYear() === now.getFullYear();
      }).length.toString(),
      change: 'Purchases this month',
      color: 'bg-green-500',
      icon: Calendar
    },
    {
      title: 'Transactions',
      value: purchases.length.toString(),
      change: 'Total history',
      color: 'bg-orange-500',
      icon: History
    }
  ];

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
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Transaction History</h1>
          <p className="text-gray-600 mt-1 text-sm sm:text-base">View your exam purchase history and transactions</p>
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
        <div className="flex space-x-0.5 sm:space-x-1 bg-gray-100 rounded-lg p-0.5 sm:p-1">
          {[
            { id: 'overview', label: 'Overview', icon: Wallet },
            { id: 'history', label: 'Transaction History', icon: History }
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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {/* Purchase Summary */}
          <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl p-4 sm:p-6 text-white">
            <div className="flex items-center justify-between mb-4 sm:mb-6">
              <h3 className="text-base sm:text-lg font-semibold">Purchase Summary</h3>
              <ShoppingBag className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div className="space-y-3 sm:space-y-4">
              <div>
                <p className="text-blue-100 text-sm">Total Purchases</p>
                <p className="text-2xl sm:text-3xl font-bold">{totalPurchases}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <p className="text-blue-100 text-xs sm:text-sm">Total Spent</p>
                  <p className="text-base sm:text-lg font-semibold">₹{totalSpent}</p>
                </div>
                <div>
                  <p className="text-blue-100 text-xs sm:text-sm">This Month</p>
                  <p className="text-base sm:text-lg font-semibold">
                    {purchases.filter(p => {
                      const purchaseDate = new Date(p.createdAt);
                      const now = new Date();
                      return purchaseDate.getMonth() === now.getMonth() &&
                        purchaseDate.getFullYear() === now.getFullYear();
                    }).length}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Purchases */}
          <div className="bg-white rounded-xl p-4 sm:p-6 card-shadow">
            <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">Recent Purchases</h3>
            {purchases.length === 0 ? (
              <div className="text-center py-8">
                <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-600 text-sm">No purchases yet</p>
              </div>
            ) : (
              <div className="space-y-2 sm:space-y-3">
                {purchases.slice(0, 3).map((purchase) => (
                  <div key={purchase._id} className="flex items-center space-x-3 p-2 sm:p-3 border border-gray-200 rounded-lg">
                    <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-gray-900 text-sm truncate">
                        {purchase.exam?.title || 'Exam Purchase'}
                      </div>
                      <div className="text-xs text-gray-500">
                        {new Date(purchase.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="font-semibold text-blue-600 text-sm">
                      ₹{purchase.amount}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {selectedTab === 'history' && (
        <div className="bg-white rounded-xl p-4 sm:p-6 card-shadow">
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4 sm:mb-6">Transaction History</h3>
          {purchases.length === 0 ? (
            <div className="text-center py-12">
              <History className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Transactions Yet</h3>
              <p className="text-gray-600">Your purchase history will appear here</p>
            </div>
          ) : (
            <div className="space-y-3 sm:space-y-4">
              {purchases.map((purchase) => (
                <div key={purchase._id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 sm:p-4 border border-gray-200 rounded-lg space-y-2 sm:space-y-0">
                  <div className="flex items-center space-x-3 w-full sm:w-auto">
                    <div className="p-1.5 sm:p-2 rounded-lg bg-blue-100">
                      <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 text-sm sm:text-base">
                        {purchase.exam?.title || 'Exam Purchase'}
                      </h4>
                      <p className="text-xs sm:text-sm text-gray-600">
                        {purchase.exam?.subject?.name || 'Subject'} • {purchase.exam?.category?.name || 'Category'}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(purchase.createdAt).toLocaleDateString()} at {new Date(purchase.createdAt).toLocaleTimeString()}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`inline-block px-2 py-0.5 rounded text-xs ${purchase.paymentStatus === 'success' ? 'bg-green-100 text-green-700' :
                            purchase.paymentStatus === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                              purchase.paymentStatus === 'failed' ? 'bg-red-100 text-red-700' :
                                'bg-gray-100 text-gray-700'
                          }`}>
                          {purchase.paymentStatus === 'success' ? '✓ Paid' :
                            purchase.paymentStatus === 'pending' ? '⏳ Pending' :
                              purchase.paymentStatus === 'failed' ? '✗ Failed' :
                                purchase.paymentStatus || 'completed'}
                        </span>
                        {purchase.paymentId && (
                          <span className="text-xs text-gray-400">
                            ID: {purchase.paymentId.slice(0, 15)}...
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end">
                    <div className="font-semibold text-sm sm:text-base text-blue-600">
                      ₹{purchase.amount}
                    </div>
                    {purchase.exam?.fee !== undefined && purchase.exam.fee === 0 && (
                      <span className="text-xs text-green-600 mt-1">Free</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default RewardWallet