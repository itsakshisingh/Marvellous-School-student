import {
  ChevronRight,
  Clock,
  Download,
  FileText,
  Megaphone,
  Pin,
  Printer,
  Search,
  Video,
  X
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { API_BASE_URL } from '../config/api'
import { useAuth } from '../contexts/AuthContext'

export default function Announcements() {
  const { user } = useAuth()
  const [announcements, setAnnouncements] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('all') // 'all', 'upcoming', 'past'
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedAnnouncement, setSelectedAnnouncement] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const ANNOUNCEMENTS_PER_PAGE = 8

  const categories = [
    'All',
    'Examination',
    'Academic',
    'PTM Schedule',
    'Events',
    'Holidays',
    'General',
    'Competition'
  ]

  useEffect(() => {
    fetchAnnouncements()
  }, [])

  const fetchAnnouncements = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('accessToken')
      const res = await fetch(`${API_BASE_URL}/announcements/feed`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (res.ok) {
        const data = await res.json()
        if (data.success && Array.isArray(data.announcements)) {
          setAnnouncements(data.announcements)
          return
        }
      }
      setAnnouncements([])
    } catch (e) {
      console.warn('Backend announcement feed error:', e)
      setAnnouncements([])
    } finally {
      setLoading(false)
    }
  }

  const getCategoryBadgeClass = (category) => {
    switch (category?.toLowerCase()) {
      case 'examination':
      case 'exam':
        return 'bg-purple-100 text-purple-700 border-purple-200'
      case 'academic':
        return 'bg-blue-100 text-blue-700 border-blue-200'
      case 'ptm schedule':
        return 'bg-amber-100 text-amber-700 border-amber-200'
      case 'events':
        return 'bg-pink-100 text-pink-700 border-pink-200'
      case 'holidays':
        return 'bg-emerald-100 text-emerald-700 border-emerald-200'
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200'
    }
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return ''
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      })
    } catch {
      return dateStr
    }
  }

  const getEmbedVideoUrl = (url) => {
    if (!url) return null
    if (url.includes('youtube.com/watch?v=')) {
      const vid = url.split('v=')[1]?.split('&')[0]
      return `https://www.youtube.com/embed/${vid}`
    }
    if (url.includes('youtu.be/')) {
      const vid = url.split('youtu.be/')[1]?.split('?')[0]
      return `https://www.youtube.com/embed/${vid}`
    }
    if (url.includes('vimeo.com/')) {
      const vid = url.split('vimeo.com/')[1]?.split('?')[0]
      return `https://player.vimeo.com/video/${vid}`
    }
    return null
  }

  const now = new Date()
  const filteredList = announcements.filter((ann) => {
    if (activeTab === 'upcoming') {
      if (!(ann.startDate && new Date(ann.startDate) > now)) return false
    } else if (activeTab === 'past') {
      if (!(ann.expiryDate && new Date(ann.expiryDate) < now)) return false
    }

    if (selectedCategory !== 'All' && ann.category !== selectedCategory) {
      return false
    }

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase()
      const matchTitle = ann.title?.toLowerCase().includes(term)
      const matchDesc = ann.description?.toLowerCase().includes(term)
      const matchCat = ann.category?.toLowerCase().includes(term)
      return matchTitle || matchDesc || matchCat
    }

    return true
  })

  const totalPages = Math.ceil(filteredList.length / ANNOUNCEMENTS_PER_PAGE)
  const safePage = totalPages > 0 ? Math.min(currentPage, totalPages) : 1
  const paginatedList = filteredList.slice(
    (safePage - 1) * ANNOUNCEMENTS_PER_PAGE,
    safePage * ANNOUNCEMENTS_PER_PAGE
  )

  return (
    <div className="min-h-screen bg-slate-50/50 p-4 md:p-8">
      {/* Page Header */}
      <div className="max-w-6xl mx-auto mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="p-2 bg-purple-100 text-purple-700 rounded-lg">
                <Megaphone className="w-5 h-5" />
              </div>
              <h1 className="text-2xl font-bold text-slate-800">Official Announcements &amp; Circulars</h1>
            </div>
            <p className="text-sm text-slate-500">
              Stay updated with circulars, examination guidelines, holidays, and official institution notices
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs bg-purple-50 text-purple-700 px-3 py-1.5 rounded-full font-medium border border-purple-200">
              Role: {user?.role ? user.role.toUpperCase() : 'STUDENT'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Tabs (All, Upcoming, Past) */}
      <div className="max-w-6xl mx-auto mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2 bg-slate-200/80 p-1 rounded-xl w-fit">
            <button
              onClick={() => { setActiveTab('all'); setCurrentPage(1) }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'all'
                  ? 'bg-white text-purple-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Announcements ({announcements.length})
            </button>
            <button
              onClick={() => { setActiveTab('upcoming'); setCurrentPage(1) }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'upcoming'
                  ? 'bg-white text-purple-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Upcoming ({announcements.filter(a => a.startDate && new Date(a.startDate) > now).length})
            </button>
            <button
              onClick={() => { setActiveTab('past'); setCurrentPage(1) }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'past'
                  ? 'bg-white text-purple-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Past Circulars ({announcements.filter(a => a.expiryDate && new Date(a.expiryDate) < now).length})
            </button>
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search circulars by keyword..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1) }}
              className="w-full pl-9 pr-4 py-2 bg-white text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all"
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto py-3 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => { setSelectedCategory(cat); setCurrentPage(1) }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all border ${
                selectedCategory === cat
                  ? 'bg-purple-600 text-white border-purple-600 shadow-sm'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-purple-300 hover:bg-purple-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Announcements List */}
      <div className="max-w-6xl mx-auto space-y-4">
        {loading ? (
          <div className="bg-white p-12 text-center rounded-2xl border border-slate-200">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-purple-500 border-t-transparent mb-3"></div>
            <p className="text-slate-500 text-sm">Loading official announcements...</p>
          </div>
        ) : filteredList.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-2xl border border-slate-200">
            <div className="p-3 bg-slate-100 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-3 text-slate-400">
              <Megaphone className="w-6 h-6" />
            </div>
            <h3 className="text-base font-semibold text-slate-700">No Announcements Found</h3>
            <p className="text-sm text-slate-400 mt-1">There are no circulars matching your current filter.</p>
          </div>
        ) : (
          <>
          {paginatedList.map((ann) => (
            <div
              key={ann._id}
              onClick={() => setSelectedAnnouncement(ann)}
              className={`group bg-white rounded-2xl p-6 border transition-all cursor-pointer hover:shadow-md ${
                ann.isPinned
                  ? 'border-purple-300 shadow-sm bg-gradient-to-r from-purple-50/30 via-white to-white'
                  : 'border-slate-200 hover:border-purple-300'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="space-y-2 flex-1">
                  {/* Badges Bar */}
                  <div className="flex items-center flex-wrap gap-2">
                    {ann.isPinned && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full border border-amber-200">
                        <Pin className="w-3 h-3 rotate-45" />
                        Pinned Notice
                      </span>
                    )}

                    <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${getCategoryBadgeClass(ann.category)}`}>
                      {ann.category}
                    </span>

                    {Array.isArray(ann.audience) && ann.audience.length > 0 && (
                      <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md">
                        For: {ann.audience.join(', ')}
                      </span>
                    )}

                    {ann.videoLink && (
                      <span className="inline-flex items-center gap-1 text-xs text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md border border-rose-100">
                        <Video className="w-3 h-3" />
                        Video Included
                      </span>
                    )}

                    {ann.attachments?.length > 0 && (
                      <span className="inline-flex items-center gap-1 text-xs text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100">
                        <FileText className="w-3 h-3" />
                        {ann.attachments.length} Attachment{ann.attachments.length > 1 ? 's' : ''}
                      </span>
                    )}
                  </div>

                  {/* Title */}
                  <h3 className="text-lg font-bold text-slate-800 group-hover:text-purple-700 transition-colors">
                    {ann.title}
                  </h3>

                  {/* Content Preview */}
                  <div
                    className="text-sm text-slate-600 line-clamp-2 prose prose-sm max-w-none"
                    dangerouslySetInnerHTML={{ __html: ann.description }}
                  />

                  {/* Meta Details */}
                  <div className="flex items-center flex-wrap gap-4 text-xs text-slate-400 pt-1">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      Posted: {formatDate(ann.createdAt || ann.startDate)}
                    </span>
                    {ann.expiryDate && (
                      <span>Valid Till: {formatDate(ann.expiryDate)}</span>
                    )}
                    <span>Issued By: {ann.createdBy?.name || 'Administration'}</span>
                  </div>
                </div>

                {/* Right Action Button */}
                <div className="flex items-center md:flex-col justify-end gap-2 shrink-0">
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      setSelectedAnnouncement(ann)
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-purple-50 text-purple-700 text-xs font-semibold rounded-xl group-hover:bg-purple-600 group-hover:text-white transition-all shadow-sm"
                  >
                    <span>Read Circular</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {totalPages > 1 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
              <p className="text-xs text-slate-500">
                Showing <span className="font-semibold text-slate-700">{(safePage - 1) * ANNOUNCEMENTS_PER_PAGE + 1}</span>–
                <span className="font-semibold text-slate-700">{Math.min(safePage * ANNOUNCEMENTS_PER_PAGE, filteredList.length)}</span> of{' '}
                <span className="font-semibold text-slate-700">{filteredList.length}</span> announcements
              </p>
              <div className="flex items-center gap-1.5 flex-wrap justify-center">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={safePage === 1}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-8 h-8 rounded-lg text-xs font-semibold transition-colors ${
                      safePage === page
                        ? 'bg-purple-600 text-white shadow-sm'
                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {page}
                  </button>
                ))}
                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage === totalPages}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          )}
          </>
        )}
      </div>

      {/* Circular Detail Modal */}
      {selectedAnnouncement && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-100">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white/95 backdrop-blur-md px-6 py-4 border-b border-slate-100 flex items-center justify-between z-10">
              <div className="flex items-center gap-2">
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${getCategoryBadgeClass(selectedAnnouncement.category)}`}>
                  {selectedAnnouncement.category}
                </span>
                {selectedAnnouncement.isPinned && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full border border-amber-200">
                    <Pin className="w-3 h-3 rotate-45" /> Pinned
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all"
                  title="Print Circular"
                >
                  <Printer className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setSelectedAnnouncement(null)}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="p-6 md:p-8 space-y-6">
              <div className="text-center pb-4 border-b border-dashed border-slate-200">
                <h4 className="text-xs uppercase tracking-widest text-purple-600 font-bold mb-1">
                  OFFICIAL INSTITUTION CIRCULAR
                </h4>
                <h2 className="text-xl md:text-2xl font-extrabold text-slate-900">
                  {selectedAnnouncement.title}
                </h2>
                <div className="flex items-center justify-center gap-3 text-xs text-slate-400 mt-2">
                  <span>Issued: {formatDate(selectedAnnouncement.createdAt || selectedAnnouncement.startDate)}</span>
                  <span>•</span>
                  <span>Audience: {Array.isArray(selectedAnnouncement.audience) ? selectedAnnouncement.audience.join(', ') : 'All'}</span>
                  {selectedAnnouncement.expiryDate && (
                    <>
                      <span>•</span>
                      <span>Valid till: {formatDate(selectedAnnouncement.expiryDate)}</span>
                    </>
                  )}
                </div>
              </div>

              {selectedAnnouncement.videoLink && getEmbedVideoUrl(selectedAnnouncement.videoLink) && (
                <div className="rounded-2xl overflow-hidden aspect-video w-full bg-black shadow-md">
                  <iframe
                    src={getEmbedVideoUrl(selectedAnnouncement.videoLink)}
                    title="Announcement Video"
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              )}

              <div
                className="prose max-w-none text-slate-700 leading-relaxed text-sm md:text-base space-y-3"
                dangerouslySetInnerHTML={{ __html: selectedAnnouncement.description }}
              />

              {selectedAnnouncement.attachments?.length > 0 && (
                <div className="pt-4 border-t border-slate-100">
                  <h4 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-purple-600" />
                    Official Attachments &amp; Circular Documents ({selectedAnnouncement.attachments.length})
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {selectedAnnouncement.attachments.map((att, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-3.5 bg-slate-50 hover:bg-purple-50/50 rounded-xl border border-slate-200 transition-all"
                      >
                        <div className="flex items-center gap-2.5 overflow-hidden">
                          <div className="p-2 bg-purple-100 text-purple-700 rounded-lg shrink-0">
                            <FileText className="w-4 h-4" />
                          </div>
                          <div className="overflow-hidden">
                            <p className="text-xs font-semibold text-slate-800 truncate" title={att.name}>
                              {att.name}
                            </p>
                            <p className="text-[10px] text-slate-400">{att.size || 'Document'}</p>
                          </div>
                        </div>

                        <a
                          href={att.url || '#'}
                          download={att.name}
                          target="_blank"
                          rel="noreferrer"
                          className="p-1.5 text-purple-600 hover:text-purple-800 hover:bg-purple-100 rounded-lg transition-colors ml-2"
                          title="Download"
                        >
                          <Download className="w-4 h-4" />
                        </a>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 bg-slate-50 px-6 py-4 border-t border-slate-100 rounded-b-3xl flex items-center justify-between">
              <span className="text-xs text-slate-400">
                Issued by {selectedAnnouncement.createdBy?.name || 'Super Admin'}
              </span>
              <button
                onClick={() => setSelectedAnnouncement(null)}
                className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded-xl transition-all shadow-sm"
              >
                Close Circular
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
