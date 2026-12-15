import { useState, useEffect } from 'react'
import { 
  Download, 
  Eye, 
  Search,
  FileText,
  BookOpen,
  GraduationCap,
  AlertCircle,
  CheckCircle,
  Loader,
  Filter,
  Play,
  X
} from 'lucide-react'
import { studentAPI } from '../utils/api'
import { BASE_URL } from '../config/api';

const StudentLearningResources = () => {
  const [resources, setResources] = useState([])
  const [loading, setLoading] = useState(true)
  
  // Filter states
  const [filters, setFilters] = useState({
    resourceType: '',
    search: '',
    page: 1,
    limit: 8
  })
  
  const [pagination, setPagination] = useState({
    total: 0,
    pages: 0,
    page: 1
  })

  // Alert state
  const [alert, setAlert] = useState({ show: false, type: '', message: '' })

  // Video player state
  const [videoPlayer, setVideoPlayer] = useState({ show: false, url: '', title: '' })


  const isVideo = (fileType) =>
    fileType?.includes('video') || !!fileType?.match(/mp4|mov|avi|mkv|webm/)

  // Fetch resources
  const fetchResources = async () => {
    setLoading(true)
    try {
      const data = await studentAPI.getLearningResources(filters)
      setResources(data.data || [])
      setPagination(data.pagination || {})
    } catch (error) {
      console.error('Error fetching resources:', error)
      showAlert('error', 'Failed to load resources')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchResources()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters])

  // Show alert
  const showAlert = (type, message) => {
    setAlert({ show: true, type, message })
    setTimeout(() => setAlert({ show: false, type: '', message: '' }), 5000)
  }

  // Handle download - Direct file download without API
  const handleDownload = (resource) => {
    console.log('=== DOWNLOAD CLICKED ===');
    console.log('Resource:', resource);
    
    // Direct download using file URL
    const baseUrl = BASE_URL;
    const fileUrl = `${baseUrl}${resource.fileUrl}`;
    
    console.log('Download URL:', fileUrl);
    
    // Create anchor element and trigger download
    const link = document.createElement('a');
    link.href = fileUrl;
    link.download = resource.fileName || 'download';
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showAlert('success', 'Download started!');
    console.log('✅ Download triggered');
  }

  // Format file size
  const formatFileSize = (bytes) => {
    if (!bytes) return 'N/A'
    const mb = bytes / (1024 * 1024)
    return mb < 1 ? `${(bytes / 1024).toFixed(2)} KB` : `${mb.toFixed(2)} MB`
  }

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  // Get resource type badge color
  const getTypeColor = (type) => {
    const colors = {
      'study-material': 'bg-blue-100 text-blue-800',
      'class-notes': 'bg-green-100 text-green-800',
      'practice-questions': 'bg-purple-100 text-purple-800',
      'other': 'bg-gray-100 text-gray-800'
    }
    return colors[type] || colors.other
  }

  // Get file icon based on file type
  const getFileIcon = (fileType) => {
    if (fileType?.includes('pdf')) return '📄'
    if (fileType?.includes('doc')) return '📝'
    if (fileType?.includes('xls')) return '📊'
    if (fileType?.includes('ppt')) return '📽️'
    if (fileType?.match(/jpg|jpeg|png|gif/)) return '🖼️'
    if (fileType?.includes('video')) return '🎥'
    return '📁'
  }

  // Get file type display name
  const getFileTypeName = (fileType) => {
    if (fileType?.includes('pdf')) return 'PDF'
    if (fileType?.includes('doc')) return 'Document'
    if (fileType?.includes('xls')) return 'Spreadsheet'
    if (fileType?.includes('ppt')) return 'Presentation'
    if (fileType?.match(/jpg|jpeg|png|gif/)) return 'Image'
    if (fileType?.includes('video')) return 'Video'
    return 'File'
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Learning Resources</h1>
        <p className="text-gray-600 mt-1">Access study materials, notes, and practice questions</p>
      </div>

      {/* Alert */}
      {alert.show && (
        <div className={`mb-6 p-4 rounded-lg flex items-center gap-3 ${
          alert.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
        }`}>
          {alert.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
          <span>{alert.message}</span>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search resources..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
              />
            </div>
          </div>

          {/* Type Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <select
              className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white"
              value={filters.resourceType}
              onChange={(e) => setFilters({ ...filters, resourceType: e.target.value, page: 1 })}
            >
              <option value="">All Types</option>
              <option value="study-material">📚 Study Material</option>
              <option value="class-notes">📝 Class Notes</option>
              <option value="practice-questions">📋 Practice Questions</option>
              <option value="other">📁 Other</option>
            </select>
          </div>
        </div>
      </div>

      {/* Resources Grid */}
      {loading ? (
        <div className="p-12 text-center bg-white rounded-lg shadow">
          <Loader className="animate-spin mx-auto mb-4 text-blue-600" size={40} />
          <p className="text-gray-600">Loading resources...</p>
        </div>
      ) : resources.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-lg shadow">
          <FileText className="mx-auto mb-4 text-gray-400" size={64} />
          <p className="text-xl font-medium text-gray-900 mb-2">No Resources Available</p>
          <p className="text-gray-600">
            {filters.search || filters.resourceType 
              ? 'Try adjusting your filters' 
              : 'Your teacher hasn\'t uploaded any resources yet'}
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {resources.map((resource) => (
              <div key={resource._id} className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow overflow-hidden">
                {/* Card Header */}
                <div className="p-6 border-b bg-gradient-to-br from-blue-50 to-purple-50">
                  <div className="flex items-start justify-between mb-3">
                    <div className="text-5xl">{getFileIcon(resource.fileType)}</div>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getTypeColor(resource.resourceType)}`}>
                      {resource.resourceType.replace('-', ' ')}
                    </span>
                  </div>
                  <h3 className="font-bold text-gray-900 text-lg line-clamp-2 min-h-[3.5rem]">
                    {resource.title}
                  </h3>
                </div>

                {/* Card Body */}
                <div className="p-6">
                  {resource.description && (
                    <p className="text-sm text-gray-600 mb-4 line-clamp-3 min-h-[4.5rem]">
                      {resource.description}
                    </p>
                  )}

                  {/* File Info */}
                  <div className="space-y-2 mb-4 text-sm">
                    <div className="flex items-center gap-2 text-gray-600">
                      <FileText size={16} className="text-gray-400" />
                      <span>{getFileTypeName(resource.fileType)}</span>
                      <span className="text-gray-400">•</span>
                      <span>{formatFileSize(resource.fileSize)}</span>
                    </div>
                    
                    {resource.uploadedBy && (
                      <div className="flex items-center gap-2 text-gray-600">
                        <GraduationCap size={16} className="text-gray-400" />
                        <span className="truncate">By {resource.uploadedBy.name}</span>
                      </div>
                    )}

                    <div className="flex items-center gap-2 text-gray-600">
                      <BookOpen size={16} className="text-gray-400" />
                      <span>{formatDate(resource.createdAt)}</span>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="flex items-center gap-4 mb-4 text-sm text-gray-600 pb-4 border-b">
                    <div className="flex items-center gap-1">
                      <Download size={16} className="text-gray-400" />
                      <span>{resource.downloadCount || 0} downloads</span>
                    </div>
                  </div>

                  {/* Tags */}
                  {resource.tags && resource.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {resource.tags.slice(0, 3).map((tag, idx) => (
                        <span key={idx} className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded">
                          #{tag}
                        </span>
                      ))}
                      {resource.tags.length > 3 && (
                        <span className="px-2 py-1 text-xs bg-gray-100 text-gray-500 rounded">
                          +{resource.tags.length - 3} more
                        </span>
                      )}
                    </div>
                  )}

                  {/* Action Button */}
                  {isVideo(resource.fileType) ? (
                    <button
                      onClick={() => setVideoPlayer({ show: true, url: `${BASE_URL}${resource.fileUrl}`, title: resource.title })}
                      className="w-full px-4 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 flex items-center justify-center gap-2 font-medium transition-colors"
                    >
                      <Play size={20} />
                      Play Video
                    </button>
                  ) : (
                    <button
                      onClick={() => handleDownload(resource)}
                      className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center justify-center gap-2 font-medium transition-colors"
                    >
                      <Download size={20} />
                      Download
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {pagination.total > 0 && (
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 rounded-lg shadow">
              <p className="text-sm text-gray-600">
                Showing {((pagination.page - 1) * filters.limit) + 1} to {Math.min(pagination.page * filters.limit, pagination.total)} of {pagination.total} resources
              </p>
              {pagination.pages > 1 && (
                <div className="flex gap-2">
                  <button
                    onClick={() => setFilters({ ...filters, page: filters.page - 1 })}
                    disabled={pagination.page === 1}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Previous
                  </button>
                  <div className="flex items-center gap-2">
                    {Array.from({ length: Math.min(pagination.pages, 5) }, (_, i) => {
                      let pageNum;
                      if (pagination.pages <= 5) {
                        pageNum = i + 1;
                      } else if (pagination.page <= 3) {
                        pageNum = i + 1;
                      } else if (pagination.page >= pagination.pages - 2) {
                        pageNum = pagination.pages - 4 + i;
                      } else {
                        pageNum = pagination.page - 2 + i;
                      }
                      return (
                        <button
                          key={i}
                          onClick={() => setFilters({ ...filters, page: pageNum })}
                          className={`px-3 py-2 rounded-lg transition-colors ${
                            pagination.page === pageNum
                              ? 'bg-blue-600 text-white'
                              : 'border border-gray-300 hover:bg-gray-50'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
                    disabled={pagination.page === pagination.pages}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Video Player Modal */}
      {videoPlayer.show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-80">
          <div className="bg-black rounded-xl w-full max-w-4xl shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3 bg-gray-900">
              <div className="flex items-center gap-2">
                <Play size={18} className="text-purple-400" />
                <span className="text-white font-medium truncate max-w-md">{videoPlayer.title}</span>
              </div>
              <button
                onClick={() => setVideoPlayer({ show: false, url: '', title: '' })}
                className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            {/* Video */}
            <div className="bg-black flex items-center justify-center" style={{ minHeight: '400px' }}>
              <video
                key={videoPlayer.url}
                controls
                autoPlay
                className="w-full max-h-[70vh] outline-none"
                controlsList="nodownload"
              >
                <source src={videoPlayer.url} />
                Your browser does not support the video tag.
              </video>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default StudentLearningResources
