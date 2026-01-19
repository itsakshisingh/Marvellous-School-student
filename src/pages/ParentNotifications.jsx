import { useState } from 'react'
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

const ParentNotifications = () => {
  const [selectedChild, setSelectedChild] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [activeFilter, setActiveFilter] = useState('All')
  const [showUnreadOnly, setShowUnreadOnly] = useState(false)

  const children = [
    { id: '', name: 'All Children' },
    { id: 'john', name: 'John Smith' },
    { id: 'sarah', name: 'Sarah Smith' }
  ]

  // Sample notifications data
  const notificationsData = {
    john: [
      {
        id: 1,
        type: 'attendance',
        title: 'Attendance Alert',
        message: 'John was marked absent today. Please contact the school if this is incorrect.',
        timestamp: '2024-01-10 08:30:00',
        read: false,
        priority: 'high',
        actionRequired: true
      },
      {
        id: 2,
        type: 'academic',
        title: 'Quiz Score Available',
        message: 'John completed a Mathematics quiz and scored 85%. Great improvement!',
        timestamp: '2024-01-09 14:20:00',
        read: false,
        priority: 'medium',
        actionRequired: false,
        score: 85,
        subject: 'Mathematics'
      },
      {
        id: 3,
        type: 'achievement',
        title: 'Achievement Unlocked!',
        message: 'John earned the "Quick Learner" badge for completing 5 lessons ahead of schedule.',
        timestamp: '2024-01-08 11:15:00',
        read: true,
        priority: 'medium',
        actionRequired: false,
        points: 200
      }
    ],
    sarah: [
      {
        id: 4,
        type: 'achievement',
        title: 'Top Performer Recognition',
        message: 'Sarah has been recognized as a top performer, ranking in the top 5 for 3 consecutive weeks!',
        timestamp: '2024-01-09 15:21:00',
        read: false,
        priority: 'high',
        actionRequired: false,
        rank: 3,
        points: 500
      },
      {
        id: 5,
        type: 'academic',
        title: 'Weekly Report Available',
        message: 'Sarah\'s weekly progress report is now available. Overall performance: Excellent.',
        timestamp: '2024-01-08 16:45:00',
        read: true,
        priority: 'medium',
        actionRequired: false
      }
    ]
  }

  // Get current notifications based on selected child
  const getCurrentNotifications = () => {
    if (!selectedChild || selectedChild === '') {
      return Object.values(notificationsData).flat()
    }
    return notificationsData[selectedChild] || []
  }

  const currentNotifications = getCurrentNotifications()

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
            <button
              onClick={() => setShowUnreadOnly(!showUnreadOnly)}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                showUnreadOnly ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'
              }`}
            >
              <Eye className="w-4 h-4 mr-1 inline" />
              {showUnreadOnly ? 'All' : 'Unread'}
            </button>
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
      <div className="space-y-3">
        {filteredNotifications.map((notification) => {
          const Icon = getNotificationIcon(notification.type)

          return (
            <div 
              key={notification.id} 
              className={`bg-white rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow ${
                !notification.read ? 'ring-2 ring-blue-200' : ''
              }`}
            >
              <div className="flex items-start space-x-3">
                <div className={`p-2 rounded-lg flex-shrink-0 ${
                  notification.type === 'attendance' ? 'bg-red-100 text-red-600' :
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
                  <div className="flex items-center space-x-3 mt-3">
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
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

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