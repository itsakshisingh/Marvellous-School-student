import { useState, useEffect } from 'react'
import { 
  Bell, 
  Mail,
  MessageSquare,
  Trophy,
  Book,
  AlertCircle,
  CheckCircle,
  Clock,
  Eye,
  Search,
  Settings,
  User,
  Star,
  Calendar,
  Target
} from 'lucide-react'

const API_BASE_URL = 'https://a2.onetradebot.com/api'

const ParentNotifications = () => {
  const [selectedChild, setSelectedChild] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [activeFilter, setActiveFilter] = useState('All')
  const [showUnreadOnly, setShowUnreadOnly] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const children = [
    { id: '', name: 'All Children' }
  ]

  useEffect(() => {
    fetchNotifications()
  }, [])

  const fetchNotifications = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('accessToken')
      
      if (!token) {
        setError('Please login to view notifications')
        setLoading(false)
        return
      }

      const response = await fetch(`${API_BASE_URL}/notification/my`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setNotifications(data.notifications || [])
          setError(null)
        } else {
          throw new Error('Failed to fetch notifications')
        }
      } else {
        throw new Error('Failed to fetch notifications')
      }
    } catch (err) {
      console.error('Error fetching notifications:', err)
      setError('Failed to load notifications. Please try again later.')
      setNotifications([])
    } finally {
      setLoading(false)
    }
  }

  const currentNotifications = notifications

  // Filter notifications
  const filteredNotifications = currentNotifications.filter(notification => {
    const matchesSearch = notification.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         notification.message.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesFilter = activeFilter === 'All' || 
                         notification.category.toLowerCase() === activeFilter.toLowerCase()

    return matchesSearch && matchesFilter
  })

  // Stats calculations
  const unreadCount = currentNotifications.filter(n => n.isActive).length
  const highPriorityCount = currentNotifications.filter(n => n.metadata?.actionRequired).length
  const actionRequiredCount = currentNotifications.filter(n => n.metadata?.actionRequired).length

  const getNotificationIcon = (category) => {
    switch (category) {
      case 'attendance': return User
      case 'academic': return Book
      case 'achievement': return Trophy
      case 'behavior': return Star
      case 'events': return Calendar
      case 'health': return AlertCircle
      default: return Bell
    }
  }

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffHours = (now - date) / (1000 * 60 * 60)
    
    if (diffHours < 1) {
      const diffMinutes = (now - date) / (1000 * 60)
      return `${Math.floor(diffMinutes)} minutes ago`
    } else if (diffHours < 24) {
      return `${Math.floor(diffHours)} hours ago`
    } else {
      return date.toLocaleDateString()
    }
  }

  const markAsRead = (notificationId) => {
    setNotifications(notifications.map(n => 
      n._id === notificationId ? { ...n, isActive: false } : n
    ))
  }

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, isActive: false })))
  }

  return (
    <div className="p-3 bg-gray-50 min-h-screen space-y-4">
      {/* Header */}
      <div className="space-y-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Notifications</h1>
          <p className="text-sm text-gray-600">Stay updated on learning progress</p>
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
          <button 
            onClick={() => {/* Open notification settings */}}
            className="flex items-center justify-center space-x-2 px-3 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm bg-white"
          >
            <Settings className="w-4 h-4" />
            <span>Settings</span>
          </button>
        </div>
      </div>

      {/* Stats Overview - Mobile First */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="bg-white rounded-lg p-3 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-600">Total</p>
              <p className="text-lg font-bold text-gray-900">{currentNotifications.length}</p>
            </div>
            <div className="bg-blue-500 p-2 rounded-lg">
              <Bell className="w-4 h-4 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-3 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-600">Unread</p>
              <p className="text-lg font-bold text-gray-900">{unreadCount}</p>
            </div>
            <div className="bg-orange-500 p-2 rounded-lg">
              <Mail className="w-4 h-4 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-3 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-600">Priority</p>
              <p className="text-lg font-bold text-gray-900">{highPriorityCount}</p>
            </div>
            <div className="bg-red-500 p-2 rounded-lg">
              <AlertCircle className="w-4 h-4 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-3 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-600">Action</p>
              <p className="text-lg font-bold text-gray-900">{actionRequiredCount}</p>
            </div>
            <div className="bg-purple-500 p-2 rounded-lg">
              <Target className="w-4 h-4 text-white" />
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
              placeholder="Search notifications..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none w-full text-sm"
            />
          </div>

          {/* Filter Buttons */}
          <div className="flex flex-wrap gap-2">
            {['All', 'Attendance', 'Academic', 'Behavior', 'Events', 'Health', 'Achievement'].map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeFilter === filter
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-700'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>

          {/* Mark All Read */}
          {currentNotifications.length > 0 && unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="text-blue-600 text-sm font-medium hover:underline"
            >
              Mark all as read
            </button>
          )}
        </div>
      </div>

      {/* Notifications List */}
      {loading ? (
        <div className="flex items-center justify-center py-12 bg-white rounded-lg">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600">Loading notifications...</span>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
          <p className="text-red-800">{error}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredNotifications.map((notification) => {
            const Icon = getNotificationIcon(notification.category)

            return (
              <div 
                key={notification._id} 
                className={`bg-white rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow ${
                  notification.isActive ? 'ring-2 ring-blue-200' : ''
                }`}
              >
                <div className="flex items-start space-x-3">
                  <div className={`p-2 rounded-lg flex-shrink-0 ${
                    notification.category === 'attendance' ? 'bg-red-100 text-red-600' :
                    notification.category === 'academic' ? 'bg-blue-100 text-blue-600' :
                    notification.category === 'achievement' ? 'bg-green-100 text-green-600' :
                    notification.category === 'events' ? 'bg-orange-100 text-orange-600' :
                    notification.category === 'health' ? 'bg-red-100 text-red-600' :
                    notification.category === 'behavior' ? 'bg-purple-100 text-purple-600' :
                    'bg-gray-100 text-gray-600'
                  }`}>
                    <Icon className="w-4 h-4" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col space-y-1 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
                      <h3 className={`font-medium text-sm ${notification.isActive ? 'text-gray-900' : 'text-gray-700'}`}>
                        {notification.title}
                        {notification.isActive && <span className="w-2 h-2 bg-blue-600 rounded-full inline-block ml-2"></span>}
                      </h3>
                      <div className="flex items-center space-x-2">
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700 capitalize">
                          {notification.category}
                        </span>
                        <span className="text-xs text-gray-500">{formatTimestamp(notification.createdAt)}</span>
                      </div>
                    </div>

                    <p className="text-sm text-gray-600 mt-2 leading-relaxed">
                      {notification.message}
                    </p>

                    {/* Additional Info */}
                    <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-gray-500">
                      {notification.metadata?.actionRequired && (
                        <span className="bg-red-50 text-red-700 px-2 py-1 rounded-full font-medium">
                          Action Required
                        </span>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center space-x-3 mt-3">
                      {notification.isActive && (
                        <button
                          onClick={() => markAsRead(notification._id)}
                          className="text-blue-600 text-sm font-medium hover:underline"
                        >
                          Mark as read
                        </button>
                      )}
                      {notification.metadata?.actionRequired && (
                        <button className="text-red-600 text-sm font-medium hover:underline">
                          Take Action
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Empty State */}
      {filteredNotifications.length === 0 && (
        <div className="bg-white rounded-lg p-8 text-center">
          <Bell className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No notifications found</h3>
          <p className="text-gray-600">
            {searchTerm ? 'Try adjusting your search or filters' : 'All caught up!'}
          </p>
        </div>
      )}
    </div>
  )
}

export default ParentNotifications