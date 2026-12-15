import {
  Bell,
  Calendar,
  Check,
  CheckCheck,
  Filter,
  RefreshCw,
  User
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { API_BASE_URL } from '../config/api'

const READ_STORAGE_KEY = 'readNotificationIds'

const Notifications = () => {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState(null)
  const [statusFilter, setStatusFilter] = useState('all') // 'all' | 'unread' | 'read'
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const NOTIFICATIONS_PER_PAGE = 10
  const [readIds, setReadIds] = useState(() => {
    try {
      const saved = localStorage.getItem(READ_STORAGE_KEY)
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    fetchNotifications()
  }, [])

  const isNotificationRead = (n) =>
    Boolean(n.isRead || n.read || readIds.includes(n._id || n.id))

  const persistReadIds = (ids) => {
    setReadIds(ids)
    try {
      localStorage.setItem(READ_STORAGE_KEY, JSON.stringify(ids))
    } catch (err) {
      console.error('Failed to save read notifications:', err)
    }
  }

  const fetchNotifications = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true)
      else setLoading(true)

      const token = localStorage.getItem('accessToken')
      if (!token) {
        setError('Please login to view notifications')
        return
      }

      const response = await fetch(`${API_BASE_URL}/notification/my`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success) {
          setNotifications(data.notifications || [])
          setError(null)
          return
        }
      }
      throw new Error('Failed to fetch notifications')
    } catch (err) {
      console.error('Error fetching notifications:', err)
      setError('Failed to load notifications. Please try again later.')
      setNotifications([])
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const syncReadToBackend = async (endpoints, method = 'PATCH') => {
    const token = localStorage.getItem('accessToken')
    if (!token) return
    for (const ep of endpoints) {
      try {
        const res = await fetch(`${API_BASE_URL}${ep}`, {
          method,
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        })
        if (res.ok) return true
      } catch {
        // Try next endpoint
      }
    }
    return false
  }

  const markAsRead = async (notificationId) => {
    if (!notificationId) return
    setNotifications((prev) =>
      prev.map((n) =>
        (n._id || n.id) === notificationId ? { ...n, isRead: true, read: true } : n
      )
    )
    if (!readIds.includes(notificationId)) {
      persistReadIds([...readIds, notificationId])
    }

    await syncReadToBackend([
      `/notification/${notificationId}/read`,
      `/notification/mark-read/${notificationId}`,
      `/notifications/${notificationId}/read`
    ])
  }

  const markAllAsRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true, read: true })))
    const allIds = Array.from(
      new Set([...readIds, ...notifications.map((n) => n._id || n.id).filter(Boolean)])
    )
    persistReadIds(allIds)

    await syncReadToBackend([
      '/notification/mark-all-read',
      '/notification/read-all',
      '/notifications/mark-all-read'
    ])
  }

  const formatDate = (dateString) => {
    if (!dateString) return ''
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60))

    if (diffInHours < 1) return 'Just now'
    if (diffInHours < 24) return `${diffInHours}h ago`
    if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}d ago`
    return date.toLocaleDateString()
  }

  const getSenderLabel = (n) => {
    const sender = n.createdBy || n.sender
    if (sender && typeof sender === 'object') {
      const name = sender.name || 'Super Admin'
      const role = sender.role ? ` (${sender.role})` : ''
      return `${name}${role}`
    }
    if (n.senderName) {
      return n.senderRole ? `${n.senderName} (${n.senderRole})` : n.senderName
    }
    return null
  }

  const totalCount = notifications.length
  const unreadCount = notifications.filter((n) => !isNotificationRead(n)).length
  const readCount = totalCount - unreadCount

  const availableCategories = Array.from(
    new Set(notifications.map((n) => n.category).filter(Boolean))
  )

  const filteredNotifications = notifications.filter((n) => {
    const read = isNotificationRead(n)
    if (statusFilter === 'unread' && read) return false
    if (statusFilter === 'read' && !read) return false

    if (
      categoryFilter !== 'all' &&
      (n.category || '').toLowerCase() !== categoryFilter.toLowerCase()
    ) {
      return false
    }
    return true
  })

  const totalPages = Math.ceil(filteredNotifications.length / NOTIFICATIONS_PER_PAGE)
  const safePage = totalPages > 0 ? Math.min(currentPage, totalPages) : 1
  const paginatedNotifications = filteredNotifications.slice(
    (safePage - 1) * NOTIFICATIONS_PER_PAGE,
    safePage * NOTIFICATIONS_PER_PAGE
  )

  return (
    <div className="space-y-5">
      {/* Header Card */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <Bell className="w-6 h-6 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Stay updated with exams, notices, activities and system announcements.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-center">
          <button
            onClick={() => fetchNotifications(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          <button
            onClick={markAllAsRead}
            disabled={unreadCount === 0}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-sm"
          >
            <Check className="w-4 h-4" />
            <span>Mark All Read</span>
          </button>

          <div className="relative p-2 text-gray-700">
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] px-1 flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Filter Bar Card */}
      <div className="bg-white rounded-2xl border border-gray-200 px-5 py-3.5 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-center flex-wrap gap-2.5">
          <span className="text-xs font-semibold text-gray-400 tracking-wider uppercase mr-1">
            STATUS:
          </span>

          <button
            onClick={() => { setStatusFilter('all'); setCurrentPage(1) }}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
              statusFilter === 'all'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <span>All</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[11px] ${
                statusFilter === 'all' ? 'bg-blue-500 text-white' : 'bg-white text-gray-600'
              }`}
            >
              {totalCount}
            </span>
          </button>

          <button
            onClick={() => { setStatusFilter('unread'); setCurrentPage(1) }}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all border ${
              statusFilter === 'unread'
                ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                statusFilter === 'unread' ? 'bg-white' : 'bg-amber-500'
              }`}
            />
            <span>Unread</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[11px] ${
                statusFilter === 'unread'
                  ? 'bg-amber-600 text-white'
                  : 'bg-amber-200/80 text-amber-900'
              }`}
            >
              {unreadCount}
            </span>
          </button>

          <button
            onClick={() => { setStatusFilter('read'); setCurrentPage(1) }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all border ${
              statusFilter === 'read'
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
            }`}
          >
            <Check className="w-3.5 h-3.5" />
            <span>Read</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[11px] ${
                statusFilter === 'read'
                  ? 'bg-emerald-700 text-white'
                  : 'bg-emerald-200/80 text-emerald-900'
              }`}
            >
              {readCount}
            </span>
          </button>
        </div>

        <div className="flex items-center flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-gray-400 tracking-wider uppercase">
              <Filter className="w-3.5 h-3.5" />
              CATEGORY:
            </span>
            <select
              value={categoryFilter}
              onChange={(e) => { setCategoryFilter(e.target.value); setCurrentPage(1) }}
              className="px-3 py-1.5 text-xs font-medium bg-white border border-gray-200 rounded-xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Categories</option>
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <span className="text-xs text-gray-400">
            Showing <strong className="text-gray-700">{filteredNotifications.length}</strong> of{' '}
            <strong className="text-gray-700">{totalCount}</strong>
          </span>
        </div>
      </div>

      {/* Notifications List Container */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-3 text-gray-600 text-sm">Loading notifications...</span>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center">
            <p className="text-red-800 text-sm">{error}</p>
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="text-center py-12">
            <Bell className="w-14 h-14 text-gray-300 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-gray-900 mb-1">No notifications</h3>
            <p className="text-sm text-gray-500">You&apos;re all caught up! No notifications match your filter.</p>
          </div>
        ) : (
          <>
          <div className="space-y-3.5">
            {paginatedNotifications.map((notification) => {
              const id = notification._id || notification.id
              const read = isNotificationRead(notification)
              const senderLabel = getSenderLabel(notification)

              return (
                <div
                  key={id}
                  className={`rounded-2xl border p-4 sm:p-5 transition-all ${
                    !read
                      ? 'bg-blue-50/40 border-blue-200 border-l-4 border-l-blue-600 shadow-sm'
                      : 'bg-white border-gray-200 hover:bg-gray-50/60'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3.5 flex-1">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 border ${
                          !read
                            ? 'bg-blue-50 text-blue-600 border-blue-100'
                            : 'bg-gray-50 text-gray-500 border-gray-200'
                        }`}
                      >
                        <Bell className="w-5 h-5" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          {!read && (
                            <span className="w-2 h-2 rounded-full bg-blue-600 flex-shrink-0" />
                          )}
                          <h3 className={`text-sm sm:text-base text-gray-900 ${!read ? 'font-bold' : 'font-semibold'}`}>
                            {notification.title}
                          </h3>
                          {notification.category && (
                            <span className="text-xs px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-600 border border-gray-200 capitalize">
                              {notification.category}
                            </span>
                          )}
                        </div>

                        <p className="text-sm text-gray-600 mt-1">{notification.message}</p>

                        <div className="flex items-center flex-wrap gap-3 mt-2.5 text-xs text-gray-400">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            {formatDate(notification.createdAt)}
                          </span>

                          {senderLabel && (
                            <span className="inline-flex items-center gap-1">
                              <User className="w-3.5 h-3.5" />
                              By: {senderLabel}
                            </span>
                          )}

                          {!read && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-medium">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                              Unread
                            </span>
                          )}

                          {notification.metadata?.actionRequired && (
                            <span className="px-2 py-0.5 rounded bg-red-100 text-red-700 font-medium">
                              Action Required
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex-shrink-0 self-start sm:self-center">
                      {!read ? (
                        <button
                          onClick={() => markAsRead(id)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-blue-600 bg-blue-50 border border-blue-200 rounded-xl hover:bg-blue-100 transition-colors whitespace-nowrap"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Mark as Read</span>
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
                          <CheckCheck className="w-3.5 h-3.5" />
                          <span>Read</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
          {totalPages > 1 && (
            <div className="mt-5 pt-4 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-3">
              <p className="text-xs text-gray-500">
                Showing <span className="font-semibold text-gray-700">{(safePage - 1) * NOTIFICATIONS_PER_PAGE + 1}</span>–
                <span className="font-semibold text-gray-700">{Math.min(safePage * NOTIFICATIONS_PER_PAGE, filteredNotifications.length)}</span> of{' '}
                <span className="font-semibold text-gray-700">{filteredNotifications.length}</span> notifications
              </p>
              <div className="flex items-center gap-1.5 flex-wrap justify-center">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={safePage === 1}
                  className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-8 h-8 rounded-lg text-xs font-semibold transition-colors ${
                      safePage === page
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'border border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {page}
                  </button>
                ))}
                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage === totalPages}
                  className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          )}
          </>
        )}
      </div>
    </div>
  )
}

export default Notifications
