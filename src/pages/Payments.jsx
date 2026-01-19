import { useState } from 'react'
import { 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Eye,
  CreditCard,
  DollarSign,
  CheckCircle,
  XCircle,
  Clock,
  MoreVertical,
  Download,
  RefreshCw,
  AlertCircle
} from 'lucide-react'

const Payments = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterMethod, setFilterMethod] = useState('all')
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [selectedPayment, setSelectedPayment] = useState(null)

  const payments = [
    {
      id: 1,
      transactionId: 'TXN-2024-001',
      user: {
        name: 'John Doe',
        email: 'john.doe@email.com',
        avatar: 'JD'
      },
      plan: 'Premium Plan',
      amount: 19.99,
      currency: 'USD',
      paymentMethod: 'Credit Card',
      cardLast4: '4242',
      status: 'completed',
      date: '2024-01-20',
      time: '10:30 AM',
      gateway: 'Stripe',
      gatewayFee: 0.89,
      netAmount: 19.10,
      billingCycle: 'Monthly',
      nextBilling: '2024-02-20'
    },
    {
      id: 2,
      transactionId: 'TXN-2024-002',
      user: {
        name: 'Sarah Wilson',
        email: 'sarah.wilson@email.com',
        avatar: 'SW'
      },
      plan: 'Pro Plan',
      amount: 49.99,
      currency: 'USD',
      paymentMethod: 'PayPal',
      cardLast4: null,
      status: 'pending',
      date: '2024-01-19',
      time: '2:15 PM',
      gateway: 'PayPal',
      gatewayFee: 1.75,
      netAmount: 48.24,
      billingCycle: 'Monthly',
      nextBilling: '2024-02-19'
    },
    {
      id: 3,
      transactionId: 'TXN-2024-003',
      user: {
        name: 'Mike Johnson',
        email: 'mike.j@email.com',
        avatar: 'MJ'
      },
      plan: 'Basic Plan',
      amount: 9.99,
      currency: 'USD',
      paymentMethod: 'Credit Card',
      cardLast4: '1234',
      status: 'failed',
      date: '2024-01-19',
      time: '9:45 AM',
      gateway: 'Stripe',
      gatewayFee: 0,
      netAmount: 0,
      billingCycle: 'Monthly',
      nextBilling: null,
      failureReason: 'Insufficient funds'
    },
    {
      id: 4,
      transactionId: 'TXN-2024-004',
      user: {
        name: 'Emily Davis',
        email: 'emily.davis@email.com',
        avatar: 'ED'
      },
      plan: 'Premium Plan',
      amount: 199.99,
      currency: 'USD',
      paymentMethod: 'Bank Transfer',
      cardLast4: null,
      status: 'completed',
      date: '2024-01-18',
      time: '4:20 PM',
      gateway: 'Bank',
      gatewayFee: 2.50,
      netAmount: 197.49,
      billingCycle: 'Yearly',
      nextBilling: '2025-01-18'
    },
    {
      id: 5,
      transactionId: 'TXN-2024-005',
      user: {
        name: 'Robert Brown',
        email: 'robert.b@email.com',
        avatar: 'RB'
      },
      plan: 'Pro Plan',
      amount: 49.99,
      currency: 'USD',
      paymentMethod: 'Credit Card',
      cardLast4: '5678',
      status: 'refunded',
      date: '2024-01-17',
      time: '11:30 AM',
      gateway: 'Stripe',
      gatewayFee: 2.25,
      netAmount: 47.74,
      billingCycle: 'Monthly',
      nextBilling: null,
      refundReason: 'User requested refund'
    },
    {
      id: 6,
      transactionId: 'TXN-2024-006',
      user: {
        name: 'Lisa Anderson',
        email: 'lisa.a@email.com',
        avatar: 'LA'
      },
      plan: 'Basic Plan',
      amount: 9.99,
      currency: 'USD',
      paymentMethod: 'Digital Wallet',
      cardLast4: null,
      status: 'processing',
      date: '2024-01-20',
      time: '3:45 PM',
      gateway: 'Apple Pay',
      gatewayFee: 0.45,
      netAmount: 9.54,
      billingCycle: 'Monthly',
      nextBilling: '2024-02-20'
    }
  ]

  const stats = [
    { 
      title: 'Total Revenue', 
      value: `$${payments.filter(p => p.status === 'completed').reduce((sum, p) => sum + p.amount, 0).toLocaleString()}`, 
      change: '+12.5% this month', 
      color: 'bg-green-500' 
    },
    { 
      title: 'Successful Payments', 
      value: payments.filter(p => p.status === 'completed').length, 
      change: '+8 this week', 
      color: 'bg-blue-500' 
    },
    { 
      title: 'Pending Payments', 
      value: payments.filter(p => p.status === 'pending' || p.status === 'processing').length, 
      change: '-2 from yesterday', 
      color: 'bg-yellow-500' 
    },
    { 
      title: 'Failed Payments', 
      value: payments.filter(p => p.status === 'failed').length, 
      change: '+1 this week', 
      color: 'bg-red-500' 
    }
  ]

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800'
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      case 'processing': return 'bg-blue-100 text-blue-800'
      case 'failed': return 'bg-red-100 text-red-800'
      case 'refunded': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-4 h-4 text-green-600" />
      case 'pending': return <Clock className="w-4 h-4 text-yellow-600" />
      case 'processing': return <RefreshCw className="w-4 h-4 text-blue-600" />
      case 'failed': return <XCircle className="w-4 h-4 text-red-600" />
      case 'refunded': return <AlertCircle className="w-4 h-4 text-gray-600" />
      default: return <Clock className="w-4 h-4 text-gray-600" />
    }
  }

  const filteredPayments = payments.filter(payment => {
    const matchesSearch = payment.transactionId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         payment.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         payment.user.email.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === 'all' || payment.status === filterStatus
    const matchesMethod = filterMethod === 'all' || payment.paymentMethod.toLowerCase().includes(filterMethod.toLowerCase())
    return matchesSearch && matchesStatus && matchesMethod
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Payments Management</h1>
          <p className="text-gray-600 mt-1">Monitor and manage all payment transactions</p>
        </div>
        <div className="flex items-center space-x-3 mt-4 sm:mt-0">
          <button className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
          <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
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
                <DollarSign className="w-6 h-6 text-white" />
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
                placeholder="Search payments..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none w-64"
              />
            </div>
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-gray-400" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option value="all">All Status</option>
                <option value="completed">Completed</option>
                <option value="pending">Pending</option>
                <option value="processing">Processing</option>
                <option value="failed">Failed</option>
                <option value="refunded">Refunded</option>
              </select>
            </div>
            <div className="flex items-center space-x-2">
              <select
                value={filterMethod}
                onChange={(e) => setFilterMethod(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option value="all">All Methods</option>
                <option value="credit">Credit Card</option>
                <option value="paypal">PayPal</option>
                <option value="bank">Bank Transfer</option>
                <option value="wallet">Digital Wallet</option>
              </select>
            </div>
          </div>
          <div className="text-sm text-gray-600">
            Showing {filteredPayments.length} of {payments.length} payments
          </div>
        </div>
      </div>

      {/* Payments Table */}
      <div className="bg-white rounded-xl card-shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Payment Transactions</h2>
        </div>
        
        {/* Desktop Table */}
        <div className="hidden lg:block">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Transaction</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User & Plan</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount & Method</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredPayments.map((payment) => (
                <tr key={payment.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{payment.transactionId}</div>
                      <div className="text-sm text-gray-500">via {payment.gateway}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center mr-3">
                        <span className="text-white font-medium text-xs">{payment.user.avatar}</span>
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">{payment.user.name}</div>
                        <div className="text-sm text-gray-500">{payment.plan} • {payment.billingCycle}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div>
                      <div className="text-sm font-medium text-gray-900">${payment.amount}</div>
                      <div className="text-sm text-gray-500">{payment.paymentMethod} {payment.cardLast4 && `•••• ${payment.cardLast4}`}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(payment.status)}
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(payment.status)}`}>
                        {payment.status}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{payment.date}</div>
                    <div className="text-sm text-gray-500">{payment.time}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button 
                        onClick={() => {
                          setSelectedPayment(payment)
                          setShowDetailsModal(true)
                        }}
                        className="p-1 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      {payment.status === 'failed' && (
                        <button className="p-1 text-green-600 hover:bg-green-50 rounded transition-colors">
                          <RefreshCw className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="lg:hidden divide-y divide-gray-200">
          {filteredPayments.map((payment) => (
            <div key={payment.id} className="p-6">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    {getStatusIcon(payment.status)}
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(payment.status)}`}>
                      {payment.status}
                    </span>
                  </div>
                  <h3 className="font-medium text-gray-900">{payment.transactionId}</h3>
                  <p className="text-sm text-gray-600">{payment.user.name} • {payment.plan}</p>
                </div>
                <button className="p-1 hover:bg-gray-100 rounded transition-colors">
                  <MoreVertical className="w-4 h-4 text-gray-400" />
                </button>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-lg font-semibold text-gray-900">${payment.amount}</p>
                  <p className="text-sm text-gray-500">Amount</p>
                </div>
                <div>
                  <p className="text-lg font-semibold text-gray-900">{payment.paymentMethod}</p>
                  <p className="text-sm text-gray-500">Method</p>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">{payment.date} at {payment.time}</span>
                <button 
                  onClick={() => {
                    setSelectedPayment(payment)
                    setShowDetailsModal(true)
                  }}
                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  <Eye className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Empty State */}
      {filteredPayments.length === 0 && (
        <div className="bg-white rounded-xl p-12 text-center card-shadow">
          <CreditCard className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No payments found</h3>
          <p className="text-gray-600 mb-4">
            {searchTerm || filterStatus !== 'all' || filterMethod !== 'all'
              ? 'Try adjusting your search or filter criteria.'
              : 'Payment transactions will appear here once users make purchases.'
            }
          </p>
        </div>
      )}

      {/* Payment Details Modal */}
      {showDetailsModal && selectedPayment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">Payment Details</h2>
              <button
                onClick={() => {
                  setShowDetailsModal(false)
                  setSelectedPayment(null)
                }}
                className="p-1 hover:bg-gray-100 rounded transition-colors"
              >
                <XCircle className="w-5 h-5 text-gray-400" />
              </button>
            </div>
            
            <div className="space-y-6">
              {/* Transaction Info */}
              <div>
                <h3 className="text-md font-medium text-gray-900 mb-3">Transaction Information</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Transaction ID:</span>
                    <p className="font-medium">{selectedPayment.transactionId}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Status:</span>
                    <div className="flex items-center space-x-2 mt-1">
                      {getStatusIcon(selectedPayment.status)}
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(selectedPayment.status)}`}>
                        {selectedPayment.status}
                      </span>
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-600">Date:</span>
                    <p className="font-medium">{selectedPayment.date} at {selectedPayment.time}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Gateway:</span>
                    <p className="font-medium">{selectedPayment.gateway}</p>
                  </div>
                </div>
              </div>

              {/* User Info */}
              <div>
                <h3 className="text-md font-medium text-gray-900 mb-3">Customer Information</h3>
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-medium text-sm">{selectedPayment.user.avatar}</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{selectedPayment.user.name}</p>
                    <p className="text-sm text-gray-600">{selectedPayment.user.email}</p>
                  </div>
                </div>
              </div>

              {/* Payment Info */}
              <div>
                <h3 className="text-md font-medium text-gray-900 mb-3">Payment Information</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Plan:</span>
                    <p className="font-medium">{selectedPayment.plan}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Billing Cycle:</span>
                    <p className="font-medium">{selectedPayment.billingCycle}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Amount:</span>
                    <p className="font-medium">${selectedPayment.amount}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Gateway Fee:</span>
                    <p className="font-medium">${selectedPayment.gatewayFee}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Net Amount:</span>
                    <p className="font-medium text-green-600">${selectedPayment.netAmount}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Payment Method:</span>
                    <p className="font-medium">
                      {selectedPayment.paymentMethod}
                      {selectedPayment.cardLast4 && ` •••• ${selectedPayment.cardLast4}`}
                    </p>
                  </div>
                </div>
              </div>

              {/* Additional Info */}
              {selectedPayment.nextBilling && (
                <div>
                  <h3 className="text-md font-medium text-gray-900 mb-3">Billing Information</h3>
                  <div className="text-sm">
                    <span className="text-gray-600">Next Billing Date:</span>
                    <p className="font-medium">{selectedPayment.nextBilling}</p>
                  </div>
                </div>
              )}

              {/* Failure/Refund Reason */}
              {(selectedPayment.failureReason || selectedPayment.refundReason) && (
                <div>
                  <h3 className="text-md font-medium text-gray-900 mb-3">
                    {selectedPayment.failureReason ? 'Failure Reason' : 'Refund Reason'}
                  </h3>
                  <p className="text-sm text-red-600">
                    {selectedPayment.failureReason || selectedPayment.refundReason}
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowDetailsModal(false)
                  setSelectedPayment(null)
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Close
              </button>
              {selectedPayment.status === 'failed' && (
                <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                  Retry Payment
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Payments