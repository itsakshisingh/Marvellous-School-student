import { useState, useEffect } from 'react'
import {
  Wallet,
  History,
  Calendar,
  ShoppingBag,
  BookOpen,
  Loader,
  IndianRupee,
  Plus,
  CreditCard,
  CheckCircle,
  AlertCircle,
  Gift,
  Star,
  Award
} from 'lucide-react'

const API_BASE_URL = 'https://a2.onetradebot.com/api';

const RewardWallet = () => {
  const [selectedTab, setSelectedTab] = useState('recharge')
  const [loading, setLoading] = useState(true)
  const [purchases, setPurchases] = useState([])
  const [totalPurchases, setTotalPurchases] = useState(0)

  // Wallet Recharge States
  const [rechargeAmount, setRechargeAmount] = useState('')
  const [rechargeLoading, setRechargeLoading] = useState(false)
  const [rechargeError, setRechargeError] = useState('')
  const [rechargeSuccess, setRechargeSuccess] = useState('')
  const [walletBalance, setWalletBalance] = useState(0)

  const token = localStorage.getItem('accessToken');

  // Quick recharge amounts
  const quickAmounts = [100, 200, 500, 1000, 2000, 5000]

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

          // Handle the API response structure
          const purchasesData = data.purchases || [];
          setPurchases(purchasesData);
          setTotalPurchases(data.totalPurchases || purchasesData.length);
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

  // Fetch wallet balance
  useEffect(() => {
    const fetchWalletBalance = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/wallet/balance`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
          const data = await response.json();
          setWalletBalance(data.balance || 0);
        }
      } catch (err) {
        console.error('Error fetching wallet balance:', err);
      }
    };

    if (token) {
      fetchWalletBalance();
    }
  }, [token, rechargeSuccess]);

  // Load Razorpay Script
  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  // Handle Wallet Recharge
  const handleRecharge = async () => {
    const amount = parseInt(rechargeAmount);

    if (!amount || amount < 1) {
      setRechargeError('Please enter a valid amount (minimum ₹1)');
      return;
    }

    if (amount > 100000) {
      setRechargeError('Maximum recharge amount is ₹1,00,000');
      return;
    }

    setRechargeLoading(true);
    setRechargeError('');
    setRechargeSuccess('');

    try {
      // Load Razorpay script
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        setRechargeError('Failed to load payment gateway. Please try again.');
        setRechargeLoading(false);
        return;
      }

      // Step 1: Create order
      const orderResponse = await fetch(`${API_BASE_URL}/wallet/recharge/order`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ amount })
      });

      if (!orderResponse.ok) {
        const errorData = await orderResponse.json();
        throw new Error(errorData.message || 'Failed to create order');
      }

      const orderData = await orderResponse.json();
      console.log('Order created:', orderData);

      // Step 2: Open Razorpay Checkout
      const options = {
        key: orderData.razorpayKeyId || orderData.key_id || 'rzp_live_RSrilgOcH9i3IQ',
        amount: orderData.amount || amount * 100,
        currency: orderData.currency || 'INR',
        name: 'Marvellous Teacher',
        description: `Wallet Recharge - ₹${amount}`,
        order_id: orderData.orderId || orderData.order_id,
        handler: async function (response) {
          console.log('Payment successful:', response);

          // Step 3: Verify payment
          try {
            const verifyResponse = await fetch(`${API_BASE_URL}/wallet/recharge/verify`, {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                amount: amount
              })
            });

            if (verifyResponse.ok) {
              const verifyData = await verifyResponse.json();
              setRechargeSuccess(`Successfully recharged ₹${amount} to your wallet!`);
              setRechargeAmount('');
              setWalletBalance(prev => prev + amount);
            } else {
              const errorData = await verifyResponse.json();
              setRechargeError(errorData.message || 'Payment verification failed');
            }
          } catch (verifyErr) {
            console.error('Verification error:', verifyErr);
            setRechargeError('Payment verification failed. Please contact support.');
          }
        },
        prefill: {
          name: localStorage.getItem('userName') || '',
          email: localStorage.getItem('userEmail') || '',
          contact: localStorage.getItem('userPhone') || ''
        },
        theme: {
          color: '#3B82F6'
        },
        modal: {
          ondismiss: function () {
            setRechargeLoading(false);
          }
        }
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (response) {
        console.error('Payment failed:', response.error);
        setRechargeError(`Payment failed: ${response.error.description}`);
        setRechargeLoading(false);
      });
      rzp.open();

    } catch (err) {
      console.error('Recharge error:', err);
      setRechargeError(err.message || 'Failed to initiate recharge. Please try again.');
    } finally {
      setRechargeLoading(false);
    }
  };

  // Calculate total amount spent
  const totalSpent = purchases.reduce((sum, purchase) => sum + (purchase.amount || 0), 0);

  // Calculate this month's purchases
  const thisMonthPurchases = purchases.filter(p => {
    const purchaseDate = new Date(p.purchasedAt || p.createdAt);
    const now = new Date();
    return purchaseDate.getMonth() === now.getMonth() &&
      purchaseDate.getFullYear() === now.getFullYear();
  }).length;

  const walletStats = [
    {
      title: 'Reward Balance',
      value: `₹${walletBalance}`,
      change: '🎁 Earned from rewards',
      color: 'bg-gradient-to-r from-green-500 to-emerald-500',
      icon: Gift
    },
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
      value: thisMonthPurchases.toString(),
      change: 'Purchases this month',
      color: 'bg-orange-500',
      icon: Calendar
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
          <div className="flex items-center space-x-2">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Reward Wallet</h1>
            <span className="px-2 py-1 bg-gradient-to-r from-yellow-400 to-orange-400 text-white text-xs font-bold rounded-full">🎁 REWARDS</span>
          </div>
          <p className="text-gray-600 mt-1 text-sm sm:text-base">Your reward points from admin • Use wallet balance for exam purchases</p>
        </div>
      </div>

      {/* Reward Info Banner */}
      <div className="bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200 rounded-xl p-4">
        <div className="flex items-start space-x-3">
          <div className="p-2 bg-amber-100 rounded-lg flex-shrink-0">
            <Star className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <h3 className="font-semibold text-amber-900">💰 Your Reward Wallet</h3>
            <p className="text-sm text-amber-700 mt-1">
              This wallet contains reward points credited by admin. You can use this balance to purchase exams and courses at discounted prices!
            </p>
          </div>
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
        <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
          {[
            { id: 'recharge', label: 'Recharge Wallet', mobileLabel: 'Recharge', icon: Plus },
            { id: 'history', label: 'Transaction History', mobileLabel: 'History', icon: History }
          ].map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setSelectedTab(tab.id)}
                className={`flex-1 flex items-center justify-center space-x-1 sm:space-x-2 px-2 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all duration-200 ${selectedTab === tab.id
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
                  }`}
              >
                <Icon className="w-4 h-4" />
                <span className="sm:hidden">{tab.mobileLabel}</span>
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            )
          })}
        </div>
      </div>


      {/* Recharge Wallet Tab */}
      {selectedTab === 'recharge' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {/* Recharge Form */}
          <div className="bg-white rounded-xl p-4 sm:p-6 card-shadow">
            <div className="flex items-center space-x-3 mb-6">
              <div className="p-3 bg-green-100 rounded-lg">
                <CreditCard className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Recharge Wallet</h3>
                <p className="text-sm text-gray-600">Add money to your wallet</p>
              </div>
            </div>

            {/* Current Balance */}
            <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-lg p-4 mb-6 text-white">
              <p className="text-sm text-green-100">Current Balance</p>
              <p className="text-3xl font-bold">₹{walletBalance}</p>
            </div>

            {/* Amount Input */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Enter Amount
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium">₹</span>
                <input
                  type="number"
                  value={rechargeAmount}
                  onChange={(e) => {
                    setRechargeAmount(e.target.value);
                    setRechargeError('');
                    setRechargeSuccess('');
                  }}
                  placeholder="Enter amount"
                  className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-lg"
                  min="1"
                  max="100000"
                />
              </div>
            </div>

            {/* Quick Amount Buttons */}
            <div className="mb-6">
              <p className="text-sm text-gray-600 mb-2">Quick Select</p>
              <div className="grid grid-cols-3 gap-2">
                {quickAmounts.map((amount) => (
                  <button
                    key={amount}
                    onClick={() => {
                      setRechargeAmount(amount.toString());
                      setRechargeError('');
                      setRechargeSuccess('');
                    }}
                    className={`py-2 px-3 rounded-lg border text-sm font-medium transition-colors ${rechargeAmount === amount.toString()
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                      }`}
                  >
                    ₹{amount}
                  </button>
                ))}
              </div>
            </div>

            {/* Error Message */}
            {rechargeError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-2">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                <p className="text-sm text-red-700">{rechargeError}</p>
              </div>
            )}

            {/* Success Message */}
            {rechargeSuccess && (
              <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                <p className="text-sm text-green-700">{rechargeSuccess}</p>
              </div>
            )}

            {/* Recharge Button */}
            <button
              onClick={handleRecharge}
              disabled={rechargeLoading || !rechargeAmount}
              className="w-full py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
            >
              {rechargeLoading ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <Plus className="w-5 h-5" />
                  <span>Recharge ₹{rechargeAmount || '0'}</span>
                </>
              )}
            </button>

            <p className="text-xs text-gray-500 mt-4 text-center">
              Secure payment powered by Razorpay
            </p>
          </div>

          {/* Recharge Benefits */}
          <div className="bg-white rounded-xl p-4 sm:p-6 card-shadow">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Why Recharge Wallet?</h3>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">Quick Purchases</h4>
                  <p className="text-sm text-gray-600">Buy exams instantly without payment delays</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">Secure & Safe</h4>
                  <p className="text-sm text-gray-600">Your money is protected with bank-level security</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">Track Spending</h4>
                  <p className="text-sm text-gray-600">View all your transactions in one place</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">No Extra Charges</h4>
                  <p className="text-sm text-gray-600">Recharge without any hidden fees</p>
                </div>
              </div>
            </div>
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
                      {purchase.exam && (
                        <p className="text-xs sm:text-sm text-gray-600">
                          Duration: {purchase.exam.duration} mins • Fee: ₹{purchase.exam.fee}
                        </p>
                      )}
                      <p className="text-xs text-gray-500">
                        {new Date(purchase.purchasedAt || purchase.createdAt).toLocaleDateString()} at {new Date(purchase.purchasedAt || purchase.createdAt).toLocaleTimeString()}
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
                      <div className="text-xs text-gray-500 mt-1">
                        Attempts: {purchase.attemptsUsed}/{purchase.maxAttempts}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end">
                    <div className="font-semibold text-sm sm:text-base text-blue-600">
                      ₹{purchase.amount}
                    </div>
                    {purchase.isPaid && (
                      <span className="text-xs text-green-600 mt-1">Paid</span>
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