import { useState } from 'react'
import { 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Eye,
  Check,
  X,
  Crown,
  Star,
  Zap,
  MoreVertical,
  ToggleLeft
} from 'lucide-react'

const Pricing = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterType, setFilterType] = useState('all')
  const [showAddModal, setShowAddModal] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState(null)

  const pricingPlans = [
    {
      id: 1,
      name: 'Free Plan',
      description: 'Perfect for students getting started',
      price: 0,
      currency: 'USD',
      billingPeriod: 'month',
      type: 'free',
      popular: false,
      status: 'active',
      features: [
        { name: 'Access to basic quizzes', included: true },
        { name: 'Up to 5 quiz attempts per day', included: true },
        { name: 'Basic progress tracking', included: true },
        { name: 'Email support', included: true },
        { name: 'Advanced analytics', included: false },
        { name: 'Priority support', included: false },
        { name: 'Unlimited quiz attempts', included: false },
        { name: 'Custom quiz creation', included: false }
      ],
      subscribers: 2456,
      revenue: 0,
      conversionRate: '0%',
      icon: '📚',
      color: '#10B981'
    },
    {
      id: 2,
      name: 'Basic Plan',
      description: 'Ideal for regular learners',
      price: 9.99,
      currency: 'USD',
      billingPeriod: 'month',
      type: 'basic',
      popular: false,
      status: 'active',
      features: [
        { name: 'Access to all basic quizzes', included: true },
        { name: 'Up to 50 quiz attempts per day', included: true },
        { name: 'Detailed progress tracking', included: true },
        { name: 'Email & chat support', included: true },
        { name: 'Basic analytics', included: true },
        { name: 'Advanced analytics', included: false },
        { name: 'Priority support', included: false },
        { name: 'Custom quiz creation', included: false }
      ],
      subscribers: 1234,
      revenue: 12339.66,
      conversionRate: '12.3%',
      icon: '⭐',
      color: '#3B82F6'
    },
    {
      id: 3,
      name: 'Premium Plan',
      description: 'Best value for serious students',
      price: 19.99,
      currency: 'USD',
      billingPeriod: 'month',
      type: 'premium',
      popular: true,
      status: 'active',
      features: [
        { name: 'Access to all quizzes', included: true },
        { name: 'Unlimited quiz attempts', included: true },
        { name: 'Advanced progress tracking', included: true },
        { name: 'Priority support', included: true },
        { name: 'Advanced analytics', included: true },
        { name: 'Performance insights', included: true },
        { name: 'Mobile app access', included: true },
        { name: 'Custom quiz creation', included: false }
      ],
      subscribers: 789,
      revenue: 15779.11,
      conversionRate: '8.9%',
      icon: '👑',
      color: '#8B5CF6'
    },
    {
      id: 4,
      name: 'Pro Plan',
      description: 'For educators and institutions',
      price: 49.99,
      currency: 'USD',
      billingPeriod: 'month',
      type: 'pro',
      popular: false,
      status: 'active',
      features: [
        { name: 'Everything in Premium', included: true },
        { name: 'Custom quiz creation', included: true },
        { name: 'Student management', included: true },
        { name: 'Bulk operations', included: true },
        { name: 'API access', included: true },
        { name: 'White-label branding', included: true },
        { name: 'Advanced reporting', included: true },
        { name: 'Dedicated support', included: true }
      ],
      subscribers: 234,
      revenue: 11697.66,
      conversionRate: '4.2%',
      icon: '🚀',
      color: '#F59E0B'
    }
  ]

  const stats = [
    { 
      title: 'Total Revenue', 
      value: `$${pricingPlans.reduce((sum, p) => sum + p.revenue, 0).toLocaleString()}`, 
      change: '+15.3% this month', 
      color: 'bg-green-500' 
    },
    { 
      title: 'Active Plans', 
      value: pricingPlans.filter(p => p.status === 'active').length, 
      change: 'No change', 
      color: 'bg-blue-500' 
    },
    { 
      title: 'Total Subscribers', 
      value: pricingPlans.reduce((sum, p) => sum + p.subscribers, 0).toLocaleString(), 
      change: '+234 this month', 
      color: 'bg-purple-500' 
    },
    { 
      title: 'Avg. Conversion', 
      value: '8.4%', 
      change: '+1.2% improvement', 
      color: 'bg-yellow-500' 
    }
  ]

  const filteredPlans = pricingPlans.filter(plan => {
    const matchesSearch = plan.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         plan.description.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = filterType === 'all' || plan.type === filterType
    return matchesSearch && matchesType
  })

  return (
    <div className="w-full min-w-0 max-w-full overflow-x-hidden p-2 sm:p-4 lg:p-6">
      <div className="w-full space-y-3 sm:space-y-6">
        {/* Header */}
        <div className="w-full">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div className="w-full sm:w-auto min-w-0">
              <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 truncate">Pricing Management</h1>
              <p className="text-xs sm:text-sm text-gray-600 mt-1 line-clamp-2">Configure subscription plans and pricing tiers for your platform</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 w-full sm:w-auto mt-3 sm:mt-0">
              <button className="flex items-center justify-center space-x-2 px-3 sm:px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-xs sm:text-sm">
                <Eye className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="truncate">Preview</span>
              </button>
              <button 
                onClick={() => setShowAddModal(true)}
                className="flex items-center justify-center space-x-2 px-3 sm:px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-xs sm:text-sm"
              >
                <Plus className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="truncate">Add Plan</span>
              </button>
            </div>
          </div>
        </div>

      {/* Stats Cards */}
      <div className="w-full grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4 sm:gap-3 lg:gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-6 card-shadow hover:card-shadow-lg transition-all duration-200 min-w-0">
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-xs sm:text-sm font-medium text-gray-600 truncate">{stat.title}</p>
                <p className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 mt-1 truncate">{stat.value}</p>
                <p className="text-xs sm:text-sm text-green-600 mt-1 truncate">{stat.change}</p>
              </div>
              <div className={`${stat.color} p-2 sm:p-3 rounded-lg flex-shrink-0 ml-2`}>
                <Crown className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters and Search */}
      <div className="w-full bg-white rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-6 card-shadow min-w-0">
        <div className="w-full flex flex-col space-y-3 md:flex-row md:items-center md:justify-between md:space-y-0">
          <div className="flex flex-col space-y-2 sm:flex-row sm:items-center sm:space-y-0 sm:space-x-4 w-full md:w-auto">
            <div className="relative w-full sm:w-auto">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3 sm:w-4 sm:h-4" />
              <input
                type="text"
                placeholder="Search pricing plans..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full sm:w-48 lg:w-64 pl-8 sm:pl-10 pr-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>
            <div className="flex items-center space-x-2 w-full sm:w-auto">
              <Filter className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400" />
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="flex-1 sm:flex-none px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option value="all">All Types</option>
                <option value="free">Free</option>
                <option value="basic">Basic</option>
                <option value="premium">Premium</option>
                <option value="pro">Pro</option>
              </select>
            </div>
          </div>
          <div className="text-xs sm:text-sm text-gray-600 text-center sm:text-left">
            Showing {filteredPlans.length} of {pricingPlans.length} plans
          </div>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="w-full grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 xl:grid-cols-3 lg:gap-6">
        {filteredPlans.map((plan) => (
          <div key={plan.id} className={`bg-white rounded-lg sm:rounded-xl p-4 sm:p-5 lg:p-6 card-shadow hover:card-shadow-lg transition-all duration-200 min-w-0 ${plan.popular ? 'ring-2 ring-purple-500 relative' : ''}`}>
            {plan.popular && (
              <div className="absolute -top-2 sm:-top-3 left-1/2 transform -translate-x-1/2">
                <span className="bg-purple-500 text-white px-3 sm:px-4 py-0.5 sm:py-1 rounded-full text-xs sm:text-sm font-medium">
                  Most Popular
                </span>
              </div>
            )}

            <div className="flex items-start justify-between mb-3 sm:mb-4">
              <div className="flex items-center space-x-2 sm:space-x-3 min-w-0 flex-1">
                <div 
                  className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 rounded-lg flex items-center justify-center text-base sm:text-lg lg:text-2xl flex-shrink-0"
                  style={{ backgroundColor: `${plan.color}20`, color: plan.color }}
                >
                  {plan.icon}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm sm:text-base font-semibold text-gray-900 truncate">{plan.name}</h3>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                    plan.status === 'active' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {plan.status}
                  </span>
                </div>
              </div>
              <div className="relative flex-shrink-0">
                <button className="p-1 hover:bg-gray-100 rounded-md transition-colors">
                  <MoreVertical className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400" />
                </button>
              </div>
            </div>

            <p className="text-gray-600 text-xs sm:text-sm mb-3 sm:mb-4 line-clamp-2">{plan.description}</p>

            {/* Price */}
            <div className="mb-4 sm:mb-6">
              <div className="flex items-baseline space-x-1">
                <span className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">${plan.price}</span>
                <span className="text-xs sm:text-sm text-gray-600">/{plan.billingPeriod}</span>
              </div>
            </div>

            {/* Features */}
            <div className="space-y-2 sm:space-y-3 mb-4 sm:mb-6">
              <h4 className="text-sm sm:text-base font-medium text-gray-900">Features:</h4>
              <div className="space-y-1 sm:space-y-2">
                {plan.features.slice(0, 6).map((feature, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    {feature.included ? (
                      <Check className="w-3 h-3 sm:w-4 sm:h-4 text-green-500 flex-shrink-0" />
                    ) : (
                      <X className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400 flex-shrink-0" />
                    )}
                    <span className={`text-xs sm:text-sm truncate ${feature.included ? 'text-gray-900' : 'text-gray-500'}`}>
                      {feature.name}
                    </span>
                  </div>
                ))}
                {plan.features.length > 6 && (
                  <div className="text-xs sm:text-sm text-gray-500">
                    +{plan.features.length - 6} more features
                  </div>
                )}
              </div>
            </div>

            {/* Stats */}
            <div className="border-t border-gray-200 pt-3 sm:pt-4">
              <div className="grid grid-cols-3 gap-2 sm:gap-4 text-center text-xs sm:text-sm">
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900 truncate">{plan.subscribers.toLocaleString()}</p>
                  <p className="text-gray-500 truncate">Subscribers</p>
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900 truncate">${plan.revenue.toLocaleString()}</p>
                  <p className="text-gray-500 truncate">Revenue</p>
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-gray-900 truncate">{plan.conversionRate}</p>
                  <p className="text-gray-500 truncate">Conversion</p>
                </div>
              </div>

              <div className="flex items-center justify-between mt-3 sm:mt-4">
                <div className="flex items-center space-x-1 sm:space-x-2 flex-shrink-0">
                  <button className="p-1.5 sm:p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                    <Eye className="w-3 h-3 sm:w-4 sm:h-4" />
                  </button>
                  <button 
                    onClick={() => setSelectedPlan(plan)}
                    className="p-1.5 sm:p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                  >
                    <Edit className="w-3 h-3 sm:w-4 sm:h-4" />
                  </button>
                  <button className="p-1.5 sm:p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 className="w-3 h-3 sm:w-4 sm:h-4" />
                  </button>
                </div>
                <button className={`p-1.5 sm:p-2 rounded-lg transition-colors ${
                  plan.status === 'active' 
                    ? 'text-green-600 hover:bg-green-50' 
                    : 'text-gray-600 hover:bg-gray-50'
                }`}>
                  <ToggleLeft className="w-3 h-3 sm:w-4 sm:h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredPlans.length === 0 && (
        <div className="w-full bg-white rounded-lg sm:rounded-xl p-6 sm:p-8 lg:p-12 text-center card-shadow min-w-0">
          <Crown className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 text-gray-400 mx-auto mb-3 sm:mb-4" />
          <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">No pricing plans found</h3>
          <p className="text-xs sm:text-sm text-gray-600 mb-4">
            {searchTerm || filterType !== 'all' 
              ? 'Try adjusting your search or filter criteria.'
              : 'Get started by creating your first pricing plan.'
            }
          </p>
          {(!searchTerm && filterType === 'all') && (
            <button 
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-xs sm:text-sm"
            >
              <Plus className="w-3 h-3 sm:w-4 sm:h-4" />
              <span>Create Plan</span>
            </button>
          )}
        </div>
      )}

      {/* Add/Edit Modal */}
      {(showAddModal || selectedPlan) && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-2 sm:p-4 z-50">
          <div className="bg-white rounded-lg sm:rounded-xl p-4 sm:p-6 w-full max-w-sm sm:max-w-4xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-base sm:text-lg font-semibold text-gray-900 mb-4 sm:mb-6 truncate">
              {selectedPlan ? 'Edit Pricing Plan' : 'Add New Pricing Plan'}
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              {/* Basic Information */}
              <div className="space-y-3 sm:space-y-4">
                <h3 className="text-sm sm:text-base font-medium text-gray-900">Basic Information</h3>
                
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">Plan Name</label>
                  <input
                    type="text"
                    defaultValue={selectedPlan?.name}
                    className="w-full px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    placeholder="Enter plan name"
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">Description</label>
                  <textarea
                    defaultValue={selectedPlan?.description}
                    className="w-full px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
                    rows="3"
                    placeholder="Enter plan description"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  <div>
                    <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">Price</label>
                    <input
                      type="number"
                      step="0.01"
                      defaultValue={selectedPlan?.price}
                      className="w-full px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      placeholder="0.00"
                    />
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">Billing Period</label>
                    <select
                      defaultValue={selectedPlan?.billingPeriod || 'month'}
                      className="w-full px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    >
                      <option value="month">Monthly</option>
                      <option value="year">Yearly</option>
                      <option value="lifetime">Lifetime</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  <div>
                    <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">Plan Type</label>
                    <select
                      defaultValue={selectedPlan?.type || 'basic'}
                      className="w-full px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    >
                      <option value="free">Free</option>
                      <option value="basic">Basic</option>
                      <option value="premium">Premium</option>
                      <option value="pro">Pro</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">Icon</label>
                    <input
                      type="text"
                      defaultValue={selectedPlan?.icon}
                      className="w-full px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      placeholder="📚"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">Color</label>
                  <input
                    type="color"
                    defaultValue={selectedPlan?.color || '#3B82F6'}
                    className="w-full h-8 sm:h-10 border border-gray-300 rounded-lg"
                  />
                </div>

                <div className="flex items-center space-x-4">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      defaultChecked={selectedPlan?.popular}
                      className="h-3 w-3 sm:h-4 sm:w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <span className="ml-2 text-xs sm:text-sm text-gray-700">Mark as Popular</span>
                  </label>
                </div>
              </div>

              {/* Features */}
              <div className="space-y-3 sm:space-y-4">
                <h3 className="text-sm sm:text-base font-medium text-gray-900">Features</h3>
                
                <div className="space-y-2 sm:space-y-3 max-h-64 sm:max-h-96 overflow-y-auto border border-gray-200 rounded-lg p-3 sm:p-4">
                  {(selectedPlan?.features || [
                    { name: 'Access to basic quizzes', included: true },
                    { name: 'Limited quiz attempts', included: true },
                    { name: 'Basic progress tracking', included: true },
                    { name: 'Email support', included: true },
                    { name: 'Advanced analytics', included: false },
                    { name: 'Priority support', included: false },
                    { name: 'Unlimited quiz attempts', included: false },
                    { name: 'Custom quiz creation', included: false }
                  ]).map((feature, index) => (
                    <div key={index} className="flex items-center space-x-2 sm:space-x-3">
                      <input
                        type="checkbox"
                        defaultChecked={feature.included}
                        className="h-3 w-3 sm:h-4 sm:w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded flex-shrink-0"
                      />
                      <input
                        type="text"
                        defaultValue={feature.name}
                        className="flex-1 px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none min-w-0"
                        placeholder="Feature name"
                      />
                      <button className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors flex-shrink-0">
                        <Trash2 className="w-3 h-3 sm:w-4 sm:h-4" />
                      </button>
                    </div>
                  ))}
                  <button className="flex items-center space-x-2 px-3 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors text-xs sm:text-sm w-full">
                    <Plus className="w-3 h-3 sm:w-4 sm:h-4" />
                    <span>Add Feature</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowAddModal(false)
                  setSelectedPlan(null)
                }}
                className="w-full sm:flex-1 px-4 py-2 text-xs sm:text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button className="w-full sm:flex-1 px-4 py-2 text-xs sm:text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                {selectedPlan ? 'Update Plan' : 'Create Plan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
    </div>
  )
}

export default Pricing