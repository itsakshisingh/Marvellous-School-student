import {
  Mail,
  Plus,
  RefreshCw,
  Search,
  Send,
  Shield,
  User,
  X
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { API_BASE_URL } from '../config/api'
import { useAuth } from '../contexts/AuthContext'

const READ_STORAGE_KEY = 'readMessageIds'

const Messages = () => {
  const { user } = useAuth()
  const currentUserId = user?.id || user?._id

  const [inboxMessages, setInboxMessages] = useState([])
  const [sentMessages, setSentMessages] = useState([])
  const [recipients, setRecipients] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState(null)

  const [activeTab, setActiveTab] = useState('inbox') // 'inbox' | 'sent'
  const [statusFilter, setStatusFilter] = useState('all') // 'all' | 'unread' | 'read'
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedMessage, setSelectedMessage] = useState(null)

  // Reply state
  const [replyText, setReplyText] = useState('')
  const [sendingReply, setSendingReply] = useState(false)
  const [replyFeedback, setReplyFeedback] = useState(null)

  // New message modal state
  const [showNewModal, setShowNewModal] = useState(false)
  const [newRecipientId, setNewRecipientId] = useState('')
  const [newSubject, setNewSubject] = useState('')
  const [newBody, setNewBody] = useState('')
  const [sendingNew, setSendingNew] = useState(false)
  const [newError, setNewError] = useState('')

  const [readIds, setReadIds] = useState(() => {
    try {
      const saved = localStorage.getItem(READ_STORAGE_KEY)
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    fetchMessages()
    fetchRecipients()
  }, [])

  const getToken = () => localStorage.getItem('accessToken')

  const isMessageRead = (msg) =>
    Boolean(msg.isRead || msg.read || readIds.includes(msg._id || msg.id))

  const markAsRead = async (msg) => {
    const id = msg._id || msg.id
    if (!id) return

    if (!readIds.includes(id)) {
      const updated = [...readIds, id]
      setReadIds(updated)
      try {
        localStorage.setItem(READ_STORAGE_KEY, JSON.stringify(updated))
      } catch {
        // Ignore storage errors
      }
    }

    // Best-effort backend read sync
    const token = getToken()
    if (!token) return
    for (const ep of [`/message/${id}/read`, `/messages/${id}/read`]) {
      try {
        const res = await fetch(`${API_BASE_URL}${ep}`, {
          method: 'PATCH',
          headers: { Authorization: `Bearer ${token}` }
        })
        if (res.ok) break
      } catch {
        // Ignore if endpoint doesn't exist
      }
    }
  }

  const normalizeList = (data) => {
    if (Array.isArray(data)) return data
    return data?.messages || data?.data || data?.results || []
  }

  const fetchMessages = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true)
      else setLoading(true)

      const token = getToken()
      if (!token) {
        setError('Please login to view messages')
        return
      }

      const headers = {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }

      // 1. Fetch Inbox / All messages
      const inboxEndpoints = [
        '/message/my',
        '/message/inbox',
        '/messages/my',
        '/messages/inbox',
        '/messages',
        '/students/messages',
        '/teacher/messages'
      ]

      let loadedInbox = []
      let loadedSentFromSame = null

      for (const endpoint of inboxEndpoints) {
        try {
          const res = await fetch(`${API_BASE_URL}${endpoint}`, { headers })
          if (res.ok) {
            const data = await res.json()
            if (data && !Array.isArray(data) && (data.inbox || data.sent)) {
              loadedInbox = data.inbox || []
              loadedSentFromSame = data.sent || []
            } else {
              const all = normalizeList(data)
              if (currentUserId && all.some(m => m.sender || m.senderId)) {
                const sent = []
                const inbox = []
                all.forEach(m => {
                  const sId = m.sender?._id || m.sender?.id || m.senderId || m.sender
                  if (sId && String(sId) === String(currentUserId)) sent.push(m)
                  else inbox.push(m)
                })
                loadedInbox = inbox
                if (sent.length > 0) loadedSentFromSame = sent
              } else {
                loadedInbox = all
              }
            }
            break
          }
        } catch {
          // Try next endpoint
        }
      }

      // 2. Fetch Sent messages if not already split
      let loadedSent = loadedSentFromSame || []
      if (loadedSentFromSame === null) {
        const sentEndpoints = [
          '/message/sent',
          '/messages/sent',
          '/students/messages/sent'
        ]
        for (const endpoint of sentEndpoints) {
          try {
            const res = await fetch(`${API_BASE_URL}${endpoint}`, { headers })
            if (res.ok) {
              const data = await res.json()
              loadedSent = normalizeList(data)
              break
            }
          } catch {
            // Try next endpoint
          }
        }
      }

      setInboxMessages(loadedInbox)
      setSentMessages(loadedSent)
      setError(null)
    } catch (err) {
      console.error('Error fetching messages:', err)
      setError('Failed to load messages. Please try again.')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const fetchRecipients = async () => {
    const token = getToken()
    if (!token) return

    const headers = { Authorization: `Bearer ${token}` }
    const endpoints = [
      '/message/recipients',
      '/messages/recipients',
      '/users/recipients',
      '/teachers',
      '/admins'
    ]

    for (const endpoint of endpoints) {
      try {
        const res = await fetch(`${API_BASE_URL}${endpoint}`, { headers })
        if (res.ok) {
          const data = await res.json()
          const list = Array.isArray(data)
            ? data
            : (data.recipients || data.users || data.teachers || data.admins || data.data || [])
          if (Array.isArray(list) && list.length > 0) {
            setRecipients(list)
            return
          }
        }
      } catch {
        // Try next endpoint
      }
    }
  }

  const postMessage = async (payload, customEndpoints = []) => {
    const token = getToken()
    const headers = {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    }

    const endpoints = [
      ...customEndpoints,
      '/message/send',
      '/messages/send',
      '/messages',
      '/teacher/messages/send'
    ]

    let lastError = 'Failed to send message'
    for (const endpoint of endpoints) {
      try {
        const res = await fetch(`${API_BASE_URL}${endpoint}`, {
          method: 'POST',
          headers,
          body: JSON.stringify(payload)
        })
        if (res.ok) {
          return await res.json()
        }
        const errData = await res.json().catch(() => ({}))
        if (errData.message) lastError = errData.message
      } catch (err) {
        lastError = err.message
      }
    }
    throw new Error(lastError)
  }

  const handleSelectMessage = (msg) => {
    setSelectedMessage(msg)
    setReplyText('')
    setReplyFeedback(null)
    if (activeTab === 'inbox' && !isMessageRead(msg)) {
      markAsRead(msg)
    }
  }

  const handleSendReply = async (e) => {
    e.preventDefault()
    if (!replyText.trim() || !selectedMessage) return

    try {
      setSendingReply(true)
      setReplyFeedback(null)

      const msgId = selectedMessage._id || selectedMessage.id
      const recipientId =
        selectedMessage.sender?._id ||
        selectedMessage.sender?.id ||
        selectedMessage.senderId ||
        (typeof selectedMessage.sender === 'string' ? selectedMessage.sender : undefined)

      const subject = selectedMessage.subject?.startsWith('Re:')
        ? selectedMessage.subject
        : `Re: ${selectedMessage.subject || 'Message'}`

      await postMessage(
        {
          recipientId,
          receiverId: recipientId,
          recipient: recipientId,
          subject,
          message: replyText.trim(),
          content: replyText.trim(),
          parentMessageId: msgId,
          replyTo: msgId
        },
        [`/message/reply/${msgId}`, `/messages/${msgId}/reply`]
      )

      setReplyText('')
      setReplyFeedback({ type: 'success', text: 'Reply sent successfully!' })
      await fetchMessages(true)
    } catch (err) {
      setReplyFeedback({ type: 'error', text: err.message || 'Failed to send reply' })
    } finally {
      setSendingReply(false)
    }
  }

  const handleSendNewMessage = async (e) => {
    e.preventDefault()
    if (!newSubject.trim() || !newBody.trim()) {
      setNewError('Please enter subject and message')
      return
    }

    try {
      setSendingNew(true)
      setNewError('')

      await postMessage({
        recipientId: newRecipientId || undefined,
        receiverId: newRecipientId || undefined,
        recipient: newRecipientId || undefined,
        subject: newSubject.trim(),
        message: newBody.trim(),
        content: newBody.trim()
      })

      setShowNewModal(false)
      setNewRecipientId('')
      setNewSubject('')
      setNewBody('')
      setActiveTab('sent')
      await fetchMessages(true)
    } catch (err) {
      setNewError(err.message || 'Failed to send message')
    } finally {
      setSendingNew(false)
    }
  }

  const formatShortDate = (dateString) => {
    if (!dateString) return ''
    const d = new Date(dateString)
    if (Number.isNaN(d.getTime())) return ''
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }

  const getPersonInfo = (msg) => {
    const person =
      activeTab === 'inbox'
        ? msg.sender || msg.from
        : msg.recipient || msg.receiver || msg.to

    const name =
      (typeof person === 'object' && person?.name) ||
      msg.senderName ||
      msg.recipientName ||
      (activeTab === 'inbox' ? 'Super Admin' : 'Recipient')

    const roleRaw =
      (typeof person === 'object' && person?.role) ||
      msg.senderRole ||
      msg.recipientRole ||
      'Admin'

    const role = String(roleRaw)
      .replace('_', ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase())

    return { name, role, initial: name.charAt(0).toUpperCase() }
  }

  const unreadCount = inboxMessages.filter((m) => !isMessageRead(m)).length
  const currentList = activeTab === 'inbox' ? inboxMessages : sentMessages

  const filteredMessages = currentList.filter((msg) => {
    if (activeTab === 'inbox') {
      if (statusFilter === 'unread' && isMessageRead(msg)) return false
      if (statusFilter === 'read' && !isMessageRead(msg)) return false
    }

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase()
      const { name } = getPersonInfo(msg)
      const subject = (msg.subject || msg.title || '').toLowerCase()
      const body = (msg.message || msg.content || msg.body || '').toLowerCase()
      if (!name.toLowerCase().includes(q) && !subject.includes(q) && !body.includes(q)) {
        return false
      }
    }

    return true
  })

  return (
    <div className="space-y-5">
      {/* Header Card */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 flex-shrink-0">
            <Mail className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
              Messages &amp; Conversations
            </h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Receive messages from Admins, Teachers &amp; Parents, read broadcasts, and send direct replies.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-center">
          <button
            onClick={() => fetchMessages(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          {user?.role !== 'manager' && (
            <button
              onClick={() => {
                setNewError('')
                setShowNewModal(true)
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>New Message</span>
            </button>
          )}
        </div>
      </div>

      {/* Toolbar: Inbox/Sent Tabs + Search + Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="inline-flex bg-gray-100 p-1 rounded-xl self-start">
          <button
            onClick={() => {
              setActiveTab('inbox')
              setSelectedMessage(null)
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'inbox'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Mail className="w-4 h-4" />
            <span>Inbox</span>
            {unreadCount > 0 && (
              <span className="px-2 py-0.5 text-xs rounded-full bg-blue-600 text-white">
                {unreadCount}
              </span>
            )}
          </button>
          <button
            onClick={() => {
              setActiveTab('sent')
              setSelectedMessage(null)
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'sent'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Send className="w-4 h-4" />
            <span>Sent ({sentMessages.length})</span>
          </button>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search messages..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2 text-sm bg-white border border-gray-200 rounded-xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All</option>
            <option value="unread">Unread</option>
            <option value="read">Read</option>
          </select>
        </div>
      </div>

      {/* Split Pane */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[520px]">
        {/* Left List */}
        <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-gray-200 flex flex-col">
          <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between text-xs font-semibold text-gray-500 tracking-wider uppercase">
            <span>{activeTab === 'inbox' ? 'Received Messages' : 'Sent Messages'}</span>
            <span>{filteredMessages.length} TOTAL</span>
          </div>

          {loading ? (
            <div className="flex-1 flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-7 w-7 border-b-2 border-blue-600"></div>
            </div>
          ) : error ? (
            <div className="p-6 text-center text-sm text-red-600">{error}</div>
          ) : filteredMessages.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
              <Mail className="w-10 h-10 text-gray-300 mb-2" />
              <p className="text-sm font-medium text-gray-700">No messages found</p>
              <p className="text-xs text-gray-400 mt-1">
                {activeTab === 'inbox'
                  ? 'Your inbox is empty.'
                  : 'You have not sent any messages yet.'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100 overflow-y-auto max-h-[520px]">
              {filteredMessages.map((msg) => {
                const id = msg._id || msg.id
                const { name, role, initial } = getPersonInfo(msg)
                const unread = activeTab === 'inbox' && !isMessageRead(msg)
                const isSelected = (selectedMessage?._id || selectedMessage?.id) === id

                return (
                  <button
                    key={id}
                    onClick={() => handleSelectMessage(msg)}
                    className={`w-full text-left px-5 py-4 transition-colors flex items-start gap-3 ${
                      isSelected
                        ? 'bg-blue-50/80'
                        : unread
                        ? 'bg-amber-50/40 hover:bg-gray-50'
                        : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 font-semibold flex items-center justify-center flex-shrink-0 text-sm">
                      {initial}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-gray-900 truncate">{name}</p>
                          <span className="inline-flex items-center gap-1 mt-0.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-purple-50 text-purple-700 border border-purple-100">
                            <Shield className="w-3 h-3" />
                            {role}
                          </span>
                        </div>
                        <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                          <span className="text-xs text-gray-400">
                            {formatShortDate(msg.createdAt || msg.sentAt)}
                          </span>
                          {unread && <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />}
                        </div>
                      </div>
                      <p className={`text-sm mt-2 truncate ${unread ? 'font-semibold text-gray-900' : 'font-medium text-gray-700'}`}>
                        {msg.subject || msg.title || '(No Subject)'}
                      </p>
                      <p className="text-xs text-gray-500 truncate mt-0.5">
                        {msg.message || msg.content || msg.body}
                      </p>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Right Detail / Empty State */}
        <div className="lg:col-span-7 flex flex-col">
          {!selectedMessage ? (
            <div className="flex-1 flex flex-col items-center justify-center p-10 text-center">
              <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                <Mail className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">Select a Message</h3>
              <p className="text-sm text-gray-500 max-w-sm mt-1">
                Choose a conversation or message from the left list to read details, view updates, and reply directly.
              </p>
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-between p-6">
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-4 pb-4 border-b border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-blue-100 text-blue-700 font-semibold flex items-center justify-center">
                      {getPersonInfo(selectedMessage).initial}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-gray-900">
                          {getPersonInfo(selectedMessage).name}
                        </h3>
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-purple-50 text-purple-700 border border-purple-100">
                          {getPersonInfo(selectedMessage).role}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {formatShortDate(selectedMessage.createdAt || selectedMessage.sentAt)}
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <h2 className="text-lg font-bold text-gray-900 mb-3">
                    {selectedMessage.subject || selectedMessage.title || '(No Subject)'}
                  </h2>
                  <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-700 leading-relaxed whitespace-pre-line border border-gray-100">
                    {selectedMessage.message || selectedMessage.content || selectedMessage.body}
                  </div>
                </div>
              </div>

              {/* Direct Reply Box */}
              {activeTab === 'inbox' && (
                <form onSubmit={handleSendReply} className="mt-6 pt-4 border-t border-gray-100 space-y-3">
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Direct Reply
                  </label>
                  <textarea
                    rows={3}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write your reply..."
                    className="w-full p-3 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {replyFeedback && (
                    <p className={`text-xs ${replyFeedback.type === 'success' ? 'text-green-600' : 'text-red-600'}`}>
                      {replyFeedback.text}
                    </p>
                  )}
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={sendingReply || !replyText.trim()}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-xl hover:bg-blue-700 disabled:opacity-50 transition-colors"
                    >
                      <Send className="w-4 h-4" />
                      <span>{sendingReply ? 'Sending...' : 'Send Reply'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>

      {/* New Message Modal */}
      {showNewModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">New Message</h2>
              <button
                onClick={() => setShowNewModal(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSendNewMessage} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Recipient
                </label>
                {recipients.length > 0 ? (
                  <select
                    value={newRecipientId}
                    onChange={(e) => setNewRecipientId(e.target.value)}
                    required
                    className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select recipient...</option>
                    {recipients.map((r) => (
                      <option key={r._id || r.id} value={r._id || r.id}>
                        {r.name || r.email} {r.role ? `(${r.role})` : ''}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="flex items-center gap-2 px-3.5 py-2 text-sm border border-gray-200 rounded-xl bg-gray-50 text-gray-600">
                    <User className="w-4 h-4 text-gray-400" />
                    <span>Admin / Support</span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Subject
                </label>
                <input
                  type="text"
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  placeholder="Enter subject..."
                  required
                  className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Message
                </label>
                <textarea
                  rows={4}
                  value={newBody}
                  onChange={(e) => setNewBody(e.target.value)}
                  placeholder="Write your message..."
                  required
                  className="w-full px-3.5 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {newError && (
                <p className="text-xs text-red-600">{newError}</p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-xl hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sendingNew}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-xl hover:bg-blue-700 disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>{sendingNew ? 'Sending...' : 'Send Message'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Messages

