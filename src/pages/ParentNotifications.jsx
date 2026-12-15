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
  Target,
  Loader
} from 'lucide-react'
import { API_BASE_URL } from '../config/api';

const ParentNotifications = () => {
  const [selectedChild, setSelectedChild] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [activeFilter, setActiveFilter] = useState('All')
  const [showUnreadOnly, setShowUnreadOnly] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const children = [
    { id: '', name: 'All Children' },
    { id: 'john', name: 'John Smith' },
    { id: 'sarah', name: 'Sarah Smith' }
  ]

  // Fetch notifications from API
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        setLoading(true)
        setError("");

        // Get token from localStorage user object (robust way)
        const storedUser = localStorage.getItem("user");
        let token;
        if (!storedUser) {
          setError("No user found. Please log in.");
          setLoading(false);
          return;
        }
        try {
          const userData = JSON.parse(storedUser);
          token = userData.token || userData.accessToken || userData.jwt;
        } catch (e) {
          setError("Invalid user data.");
          setLoading(false);
          return;
        }
        if (!token) {
          setError("No authentication token found.");
          setLoading(false);
          return;
        }

        const response = await fetch(`${API_BASE_URL}/notification/my`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) {
          throw new Error(`Failed to fetch notifications: ${response.statusText}`);
        }

        const data = await response.json();

        if (data.success && data.notifications) {
          // Transform API response to match component format
          const transformedNotifications = data.notifications.map((notif, index) => ({
            id: notif._id,
            type: notif.category || 'events',
            title: notif.title,
            message: notif.message,
            timestamp: notif.createdAt,
            read: false,
            priority: notif.metadata?.actionRequired ? 'high' : 'medium',
            actionRequired: notif.metadata?.actionRequired || false,
            isActive: notif.isActive,
            createdBy: notif.createdBy,
            createdByRole: notif.createdByRole,
            audienceType: notif.audienceType
          }));
          setNotifications(transformedNotifications);
        }
      } catch (err) {
        console.error('Error fetching notifications:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, []);

  const currentNotifications = notifications

  // Filter notifications
  const filteredNotifications = currentNotifications.filter(notification => {
    const matchesSearch = notification.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      notification.message.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesFilter = activeFilter === 'All' ||
      notification.type.toLowerCase() === activeFilter.toLowerCase()

    const matchesUnread = !showUnreadOnly || !notification.read

    return matchesSearch && matchesFilter && matchesUnread
  })

  // Stats calculations
  const unreadCount = currentNotifications.filter(n => !n.read).length
  const highPriorityCount = currentNotifications.filter(n => n.priority === 'high').length
  const actionRequiredCount = currentNotifications.filter(n => n.actionRequired).length

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'attendance': return User
      case 'academic': return Book
      case 'achievement': return Trophy
      case 'behavior': return Star
      case 'event': return Calendar
      case 'health': return AlertCircle
      default: return Bell
    }
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-100'
      case 'medium': return 'text-yellow-600 bg-yellow-100'
      case 'low': return 'text-green-600 bg-green-100'
      default: return 'text-gray-600 bg-gray-100'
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
    console.log('Mark as read:', notificationId)
  }

  const markAllAsRead = () => {
    console.log('Mark all as read for:', selectedChild)
  }

  return (
    <div className="p-3 bg-gray-50 min-h-screen space-y-4">
      {/* Error Alert */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
            <div>
              <h3 className="font-medium text-red-900">Error loading notifications</h3>
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="space-y-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Notifications</h1>
          <p className="text-sm text-gray-600">Stay updated on learning progress</p>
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
            {/* <button
              onClick={() => setShowUnreadOnly(!showUnreadOnly)}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                showUnreadOnly ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'
              }`}
            >
              <Eye className="w-4 h-4 mr-1 inline" />
              {showUnreadOnly ? 'All' : 'Unread'}
            </button> */}
            {['All', 'attendance', 'academic', 'behavior', 'events', 'health', 'achievement'].map((filter) => (
              <button
                key={filter}
                onClick={() => setActiveFilter(filter)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeFilter === filter
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-700'
                  }`}
              >
                {filter.charAt(0).toUpperCase() + filter.slice(1)}
              </button>
            ))}
          </div>

          {/* Mark All Read */}
          {/* {currentNotifications.length > 0 && unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="text-blue-600 text-sm font-medium hover:underline"
            >
              Mark all as read
            </button>
          )} */}
        </div>
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {loading && (
          <div className="bg-white rounded-lg p-8 text-center">
            <Loader className="w-8 h-8 text-blue-500 mx-auto mb-4 animate-spin" />
            <h3 className="text-lg font-medium text-gray-900">Loading notifications...</h3>
          </div>
        )}

        {!loading && filteredNotifications.map((notification) => {
          const Icon = getNotificationIcon(notification.type)

          return (
            <div
              key={notification.id}
              className={`bg-white rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow ${!notification.read ? 'ring-2 ring-blue-200' : ''
                }`}
            >
              <div className="flex items-start space-x-3">
                <div className={`p-2 rounded-lg flex-shrink-0 ${notification.type === 'attendance' ? 'bg-red-100 text-red-600' :
                  notification.type === 'academic' ? 'bg-blue-100 text-blue-600' :
                    notification.type === 'achievement' ? 'bg-green-100 text-green-600' :
                      'bg-gray-100 text-gray-600'
                  }`}>
                  <Icon className="w-4 h-4" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-col space-y-1 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
                    <h3 className={`font-medium text-sm ${!notification.read ? 'text-gray-900' : 'text-gray-700'}`}>
                      {notification.title}
                      {!notification.read && <span className="w-2 h-2 bg-blue-600 rounded-full inline-block ml-2"></span>}
                    </h3>
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(notification.priority)}`}>
                        {notification.priority}
                      </span>
                      <span className="text-xs text-gray-500">{formatTimestamp(notification.timestamp)}</span>
                    </div>
                  </div>

                  <p className="text-sm text-gray-600 mt-2 leading-relaxed">
                    {notification.message}
                  </p>

                  {/* Additional Info */}
                  <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-gray-500">
                    {notification.score && (
                      <span className="bg-green-50 text-green-700 px-2 py-1 rounded-full">
                        Score: {notification.score}%
                      </span>
                    )}
                    {notification.points && (
                      <span className="bg-yellow-50 text-yellow-700 px-2 py-1 rounded-full">
                        +{notification.points} points
                      </span>
                    )}
                    {notification.subject && (
                      <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded-full">
                        {notification.subject}
                      </span>
                    )}
                    {notification.actionRequired && (
                      <span className="bg-red-50 text-red-700 px-2 py-1 rounded-full font-medium">
                        Action Required
                      </span>
                    )}
                  </div>

                  {/* Actions */}
                  {/* <div className="flex items-center space-x-3 mt-3">
                    {!notification.read && (
                      <button
                        onClick={() => markAsRead(notification.id)}
                        className="text-blue-600 text-sm font-medium hover:underline"
                      >
                        Mark as read
                      </button>
                    )}
                    {notification.actionRequired && (
                      <button className="text-red-600 text-sm font-medium hover:underline">
                        Take Action
                      </button>
                    )}
                  </div> */}
                </div>
              </div>
            </div>
          )
        })}
      </div>
      {!loading && filteredNotifications.length === 0 && (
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