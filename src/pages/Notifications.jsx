import { Bell, Calendar, CheckCircle, Clock, Info } from 'lucide-react'
import { useEffect, useState } from 'react'

const API_BASE_URL = 'https://a2.onetradebot.com/api'

const Notifications = () => {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState('all')
  const [totalCount, setTotalCount] = useState(0)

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
          setTotalCount(data.count || 0)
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

  const getNotificationIcon = (category) => {
    switch (category) {
      case 'achievement':
        return <CheckCircle className="w-5 h-5 text-green-600" />
      case 'attendance':
        return <Clock className="w-5 h-5 text-yellow-600" />
      case 'academic':
        return <Info className="w-5 h-5 text-blue-600" />
      case 'behavior':
        return <Info className="w-5 h-5 text-purple-600" />
      case 'events':
        return <Calendar className="w-5 h-5 text-orange-600" />
      case 'health':
        return <Info className="w-5 h-5 text-red-600" />
      default:
        return <Bell className="w-5 h-5 text-gray-600" />
    }
  }

  const getNotificationColor = (category) => {
    switch (category) {
      case 'achievement':
        return 'bg-green-50 border-green-200'
      case 'attendance':
        return 'bg-yellow-50 border-yellow-200'
      case 'academic':
        return 'bg-blue-50 border-blue-200'
      case 'behavior':
        return 'bg-purple-50 border-purple-200'
      case 'events':
        return 'bg-orange-50 border-orange-200'
      case 'health':
        return 'bg-red-50 border-red-200'
      default:
        return 'bg-gray-50 border-gray-200'
    }
  }

  const filteredNotifications = notifications.filter(notification => {
    if (filter === 'all') return true
    return notification.category === filter
  })

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60))

    if (diffInHours < 1) return 'Just now'
    if (diffInHours < 24) return `${diffInHours}h ago`
    if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}d ago`
    return date.toLocaleDateString()
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
          <p className="text-gray-600 mt-1">Stay updated with your quiz activities and achievements</p>
        </div>
        <div className="flex items-center space-x-2">
          <Bell className="w-6 h-6 text-blue-600" />
          {totalCount > 0 && (
            <span className="bg-red-500 text-white text-xs rounded-full px-2 py-1">
              {totalCount}
            </span>
          )}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-4 overflow-x-auto">
          <button
            onClick={() => setFilter('all')}
            className={`py-2 px-3 border-b-2 font-medium text-sm whitespace-nowrap ${filter === 'all'
              ? 'border-blue-500 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
          >
            All ({totalCount})
          </button>
          <button
            onClick={() => setFilter('attendance')}
            className={`py-2 px-3 border-b-2 font-medium text-sm whitespace-nowrap ${filter === 'attendance'
              ? 'border-blue-500 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
          >
            Attendance
          </button>
          <button
            onClick={() => setFilter('academic')}
            className={`py-2 px-3 border-b-2 font-medium text-sm whitespace-nowrap ${filter === 'academic'
              ? 'border-blue-500 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
          >
            Academic
          </button>
          <button
            onClick={() => setFilter('behavior')}
            className={`py-2 px-3 border-b-2 font-medium text-sm whitespace-nowrap ${filter === 'behavior'
              ? 'border-blue-500 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
          >
            Behavior
          </button>
          <button
            onClick={() => setFilter('events')}
            className={`py-2 px-3 border-b-2 font-medium text-sm whitespace-nowrap ${filter === 'events'
              ? 'border-blue-500 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
          >
            Events
          </button>
          <button
            onClick={() => setFilter('health')}
            className={`py-2 px-3 border-b-2 font-medium text-sm whitespace-nowrap ${filter === 'health'
              ? 'border-blue-500 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
          >
            Health
          </button>
          <button
            onClick={() => setFilter('achievement')}
            className={`py-2 px-3 border-b-2 font-medium text-sm whitespace-nowrap ${filter === 'achievement'
              ? 'border-blue-500 text-blue-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
          >
            Achievement
          </button>
        </nav>
      </div>

      {/* Notifications List */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600">Loading notifications...</span>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
          <p className="text-red-800">{error}</p>
        </div>
      ) : filteredNotifications.length === 0 ? (
        <div className="text-center py-12">
          <Bell className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No notifications</h3>
          <p className="text-gray-600">You're all caught up! No new notifications to show.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredNotifications.map((notification) => (
            <div
              key={notification._id}
              className={`border rounded-lg p-4 ${getNotificationColor(notification.category)} ${notification.isActive ? 'border-l-4 border-l-blue-500' : ''
                }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-3 flex-1">
                  {getNotificationIcon(notification.category)}
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium text-gray-900">
                        {notification.title}
                      </h3>
                      <span className="text-xs px-2 py-1 rounded-full bg-gray-200 text-gray-700 capitalize">
                        {notification.category}
                      </span>
                    </div>
                    <p className="text-gray-600 text-sm mt-1">{notification.message}</p>
                    <div className="flex items-center space-x-4 mt-2">
                      <span className="text-xs text-gray-500 flex items-center">
                        <Calendar className="w-3 h-3 mr-1" />
                        {formatDate(notification.createdAt)}
                      </span>
                      {notification.metadata?.actionRequired && (
                        <span className="text-xs px-2 py-1 rounded bg-red-100 text-red-700 font-medium">
                          Action Required
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Notifications
