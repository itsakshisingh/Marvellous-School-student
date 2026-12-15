import { useState, useEffect } from 'react'
import { 
  Upload, 
  File, 
  Download, 
  Trash2, 
  Eye, 
  Search,
  Filter,
  Plus,
  X,
  FileText,
  BookOpen,
  GraduationCap,
  AlertCircle,
  CheckCircle,
  Loader,
  Play
} from 'lucide-react'
import { teacherAPI } from '../utils/api'
import { BASE_URL } from '../config/api';

const TeacherLearningResources = () => {
  // const { user } = useAuth()  // Not currently used
  const [resources, setResources] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [selectedResource, setSelectedResource] = useState(null)
  const [stats, setStats] = useState(null)
  
  // Filter states
  const [filters, setFilters] = useState({
    resourceType: '',
    search: '',
    isPublished: '',
    page: 1,
    limit: 10
  })
  
  const [pagination, setPagination] = useState({
    total: 0,
    pages: 0,
    page: 1,
    limit: 10
  })

  // Form state for upload
  const [uploadForm, setUploadForm] = useState({
    file: null,
    title: '',
    description: '',
    resourceType: 'study-material',
    categories: '',
    subjects: '',
    allowedClasses: '',
    allowedBatches: '',
    tags: '',
    isPublished: true
  })

  // Edit form state
  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    resourceType: 'study-material',
    isPublished: true,
    tags: ''
  })

  // Alert state
  const [alert, setAlert] = useState({ show: false, type: '', message: '' })

  // Video player state
  const [videoPlayer, setVideoPlayer] = useState({ show: false, url: '', title: '' })


  const isVideo = (fileType) =>
    fileType?.includes('video') || !!fileType?.match(/mp4|mov|avi|mkv|webm/)

  // Fetch resources
  const fetchResources = async () => {
    console.log('=== FETCH RESOURCES CALLED ===');
    console.log('Filters:', filters);
    setLoading(true)
    try {
      console.log('Calling teacherAPI.getMyResources...');
      const data = await teacherAPI.getMyResources(filters)
      console.log('API Response:', data);
      setResources(data.data || [])
      setPagination(data.pagination || {})
      console.log('Resources set:', data.data?.length || 0);
    } catch (error) {
      console.error('Error fetching resources:', error)
      showAlert('error', 'Failed to load resources')
    } finally {
      setLoading(false)
    }
  }

  // Fetch stats
  const fetchStats = async () => {
    try {
      const data = await teacherAPI.getResourceStats()
      setStats(data.data)
    } catch (error) {
      console.error('Error fetching stats:', error)
    }
  }

  useEffect(() => {
    fetchResources()
    fetchStats()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters])

  // Show alert
  const showAlert = (type, message) => {
    setAlert({ show: true, type, message })
    setTimeout(() => setAlert({ show: false, type: '', message: '' }), 5000)
  }

  // Handle file selection
  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      // Check file size (10MB limit)
      if (file.size > 10 * 1024 * 1024) {
        showAlert('error', 'File size must be less than 10MB')
        return
      }
      setUploadForm({ ...uploadForm, file })
    }
  }

  // Handle upload
  const handleUpload = async (e) => {
    e.preventDefault()
    
    if (!uploadForm.file) {
      showAlert('error', 'Please select a file')
      return
    }

    if (!uploadForm.title) {
      showAlert('error', 'Please enter a title')
      return
    }

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', uploadForm.file)
      formData.append('title', uploadForm.title)
      formData.append('description', uploadForm.description)
      formData.append('resourceType', uploadForm.resourceType)
      formData.append('isPublished', uploadForm.isPublished)
      
      if (uploadForm.categories) formData.append('categories', uploadForm.categories)
      if (uploadForm.subjects) formData.append('subjects', uploadForm.subjects)
      if (uploadForm.allowedClasses) formData.append('allowedClasses', uploadForm.allowedClasses)
      if (uploadForm.allowedBatches) formData.append('allowedBatches', uploadForm.allowedBatches)
      if (uploadForm.tags) formData.append('tags', uploadForm.tags)

      await teacherAPI.uploadResource(formData)
      showAlert('success', 'Resource uploaded successfully!')
      setShowUploadModal(false)
      resetUploadForm()
      fetchResources()
      fetchStats()
    } catch (error) {
      console.error('Error uploading resource:', error)
      showAlert('error', error.message || 'Failed to upload resource')
    } finally {
      setUploading(false)
    }
  }

  // Reset upload form
  const resetUploadForm = () => {
    setUploadForm({
      file: null,
      title: '',
      description: '',
      resourceType: 'study-material',
      categories: '',
      subjects: '',
      allowedClasses: '',
      allowedBatches: '',
      tags: '',
      isPublished: true
    })
  }

  // Handle edit
  const handleEdit = async (e) => {
    e.preventDefault()
    
    try {
      await teacherAPI.updateResource(selectedResource._id, editForm)
      showAlert('success', 'Resource updated successfully!')
      setShowEditModal(false)
      fetchResources()
    } catch (error) {
      console.error('Error updating resource:', error)
      showAlert('error', error.message || 'Failed to update resource')
    }
  }

  // Handle delete
  const handleDelete = async (resourceId) => {
    if (!confirm('Are you sure you want to delete this resource?')) return
    
    try {
      await teacherAPI.deleteResource(resourceId)
      showAlert('success', 'Resource deleted successfully!')
      fetchResources()
      fetchStats()
    } catch (error) {
      console.error('Error deleting resource:', error)
      showAlert('error', error.message || 'Failed to delete resource')
    }
  }

  // Handle download
  const handleDownload = (resource) => {
    // Direct download using file URL
    const baseUrl = BASE_URL;
    const fileUrl = `${baseUrl}${resource.fileUrl}`;
    
    // Create anchor element and trigger download
    const link = document.createElement('a');
    link.href = fileUrl;
    link.download = resource.fileName || 'download';
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showAlert('success', 'Download started!');
  }

  // Open edit modal
  const openEditModal = (resource) => {
    setSelectedResource(resource)
    setEditForm({
      title: resource.title,
      description: resource.description || '',
      resourceType: resource.resourceType,
      isPublished: resource.isPublished,
      tags: resource.tags?.join(', ') || ''
    })
    setShowEditModal(true)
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
    if (fileType?.includes('image') || fileType?.match(/jpg|jpeg|png|gif/)) return '🖼️'
    if (fileType?.includes('video') || fileType?.match(/mp4|mov|avi|mkv|webm/)) return '🎥'
    return '📁'
  }

  return (
    <div className="min-h-screen p-6 bg-gray-50">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Learning Resources</h1>
        <p className="mt-1 text-gray-600">Upload and manage study materials for your students</p>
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

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 gap-4 mb-6 md:grid-cols-4">
          <div className="p-4 bg-white rounded-lg shadow">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-100 rounded-lg">
                <FileText className="text-blue-600" size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Resources</p>
                <p className="text-2xl font-bold">{stats.total || 0}</p>
              </div>
            </div>
          </div>
          <div className="p-4 bg-white rounded-lg shadow">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-green-100 rounded-lg">
                <CheckCircle className="text-green-600" size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-600">Published</p>
                <p className="text-2xl font-bold">{stats.published || 0}</p>
              </div>
            </div>
          </div>
          <div className="p-4 bg-white rounded-lg shadow">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Download className="text-purple-600" size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Downloads</p>
                <p className="text-2xl font-bold">
                  {stats.byType?.reduce((sum, item) => sum + (item.totalDownloads || 0), 0) || 0}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters and Upload Button */}
      <div className="p-4 mb-6 bg-white rounded-lg shadow">
        <div className="flex flex-col gap-4 md:flex-row">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute text-gray-400 transform -translate-y-1/2 left-3 top-1/2" size={20} />
              <input
                type="text"
                placeholder="Search resources..."
                className="w-full py-2 pl-10 pr-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
              />
            </div>
          </div>

          {/* Type Filter */}
          <select
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            value={filters.resourceType}
            onChange={(e) => setFilters({ ...filters, resourceType: e.target.value, page: 1 })}
          >
            <option value="">All Types</option>
            <option value="study-material">Study Material</option>
            <option value="class-notes">Class Notes</option>
            <option value="practice-questions">Practice Questions</option>
            <option value="other">Other</option>
          </select>

          {/* Published Filter */}
          <select
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            value={filters.isPublished}
            onChange={(e) => setFilters({ ...filters, isPublished: e.target.value, page: 1 })}
          >
            <option value="">All Status</option>
            <option value="true">Published</option>
            <option value="false">Draft</option>
          </select>

          {/* Upload Button */}
          <button
            onClick={() => setShowUploadModal(true)}
            className="flex items-center gap-2 px-6 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700 whitespace-nowrap"
          >
            <Plus size={20} />
            Upload Resource
          </button>
        </div>
      </div>

      {/* Resources List */}
      <div className="bg-white rounded-lg shadow">
        {loading ? (
          <div className="p-12 text-center">
            <Loader className="mx-auto mb-4 text-blue-600 animate-spin" size={40} />
            <p className="text-gray-600">Loading resources...</p>
          </div>
        ) : resources.length === 0 ? (
          <div className="p-12 text-center">
            <FileText className="mx-auto mb-4 text-gray-400" size={48} />
            <p className="mb-4 text-gray-600">No resources found</p>
            <button
              onClick={() => setShowUploadModal(true)}
              className="px-6 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700"
            >
              Upload Your First Resource
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">
                      Resource
                    </th>
                    <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">
                      Type
                    </th>
                    <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">
                      File
                    </th>
                    <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">
                      Stats
                    </th>
                    <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">
                      Date
                    </th>
                    <th className="px-6 py-3 text-xs font-medium tracking-wider text-left text-gray-500 uppercase">
                      Status
                    </th>
                    <th className="px-6 py-3 text-xs font-medium tracking-wider text-right text-gray-500 uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {resources.map((resource) => (
                    <tr key={resource._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-start gap-3">
                          <div className="text-3xl">{getFileIcon(resource.fileType)}</div>
                          <div>
                            <p className="font-medium text-gray-900">{resource.title}</p>
                            {resource.description && (
                              <p className="mt-1 text-sm text-gray-500 line-clamp-2">
                                {resource.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getTypeColor(resource.resourceType)}`}>
                          {resource.resourceType.replace('-', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm text-gray-900">{resource.fileName}</p>
                        <p className="text-xs text-gray-500">{formatFileSize(resource.fileSize)}</p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Download size={14} />
                            <span>{resource.downloadCount || 0}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 whitespace-nowrap">
                        {formatDate(resource.createdAt)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {resource.isPublished ? (
                          <span className="px-2 py-1 text-xs font-medium text-green-800 bg-green-100 rounded-full">
                            Published
                          </span>
                        ) : (
                          <span className="px-2 py-1 text-xs font-medium text-yellow-800 bg-yellow-100 rounded-full">
                            Draft
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          {isVideo(resource.fileType) ? (
                            <button
                              onClick={() => setVideoPlayer({ show: true, url: `${BASE_URL}${resource.fileUrl}`, title: resource.title })}
                              className="p-2 text-purple-600 rounded-lg hover:bg-purple-50"
                              title="Play Video"
                            >
                              <Play size={18} />
                            </button>
                          ) : (
                            <button
                              onClick={() => handleDownload(resource)}
                              className="p-2 text-blue-600 rounded-lg hover:bg-blue-50"
                              title="Download"
                            >
                              <Download size={18} />
                            </button>
                          )}
                          <button
                            onClick={() => handleDelete(resource._id)}
                            className="p-2 text-red-600 rounded-lg hover:bg-red-50"
                            title="Delete"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t">
                <p className="text-sm text-gray-600">
                  Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} resources
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setFilters({ ...filters, page: filters.page - 1 })}
                    disabled={pagination.page === 1}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
                    disabled={pagination.page === pagination.pages}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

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

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 flex items-center justify-between p-6 bg-white border-b">
              <h2 className="text-xl font-bold">Upload Learning Resource</h2>
              <button
                onClick={() => { setShowUploadModal(false); resetUploadForm(); }}
                className="p-2 rounded-lg hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleUpload} className="p-6 space-y-4">
              {/* File Upload */}
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700">
                  Select File *
                </label>
                <div className="p-6 text-center border-2 border-gray-300 border-dashed rounded-lg">
                  <Upload className="mx-auto mb-2 text-gray-400" size={40} />
                  <input
                    type="file"
                    onChange={handleFileChange}
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png,.mp4,.mov,.avi,.mkv,.webm"
                    className="hidden"
                    id="file-upload"
                    required
                  />
                  <label
                    htmlFor="file-upload"
                    className="font-medium text-blue-600 cursor-pointer hover:text-blue-700"
                  >
                    Click to select file
                  </label>
                  <p className="mt-2 text-xs text-gray-500">
                    PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, JPG, PNG, MP4, MOV, AVI (Max 10MB)
                  </p>
                  {uploadForm.file && (
                    <p className="mt-2 text-sm text-green-600">
                      ✓ {uploadForm.file.name} ({formatFileSize(uploadForm.file.size)})
                    </p>
                  )}
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700">
                  Title *
                </label>
                <input
                  type="text"
                  value={uploadForm.title}
                  onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Chapter 1 - Physics Notes"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700">
                  Description
                </label>
                <textarea
                  value={uploadForm.description}
                  onChange={(e) => setUploadForm({ ...uploadForm, description: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  rows="3"
                  placeholder="Brief description of the resource"
                />
              </div>

              {/* Resource Type */}
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700">
                  Resource Type
                </label>
                <select
                  value={uploadForm.resourceType}
                  onChange={(e) => setUploadForm({ ...uploadForm, resourceType: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="study-material">Study Material</option>
                  <option value="class-notes">Class Notes</option>
                  <option value="practice-questions">Practice Questions</option>
                  <option value="other">Other</option>
                </select>
              </div>

              {/* Tags */}
              <div>
                <label className="block mb-2 text-sm font-medium text-gray-700">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={uploadForm.tags}
                  onChange={(e) => setUploadForm({ ...uploadForm, tags: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., physics, mechanics, chapter1"
                />
              </div>

              {/* Published Status */}
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isPublished"
                  checked={uploadForm.isPublished}
                  onChange={(e) => setUploadForm({ ...uploadForm, isPublished: e.target.checked })}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <label htmlFor="isPublished" className="text-sm font-medium text-gray-700">
                  Publish immediately (students can access this resource)
                </label>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => { setShowUploadModal(false); resetUploadForm(); }}
                  className="flex-1 px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                  disabled={uploading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center justify-center flex-1 gap-2 px-6 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                  disabled={uploading}
                >
                  {uploading ? (
                    <>
                      <Loader className="animate-spin" size={20} />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload size={20} />
                      Upload Resource
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}


    </div>
  )
}

export default TeacherLearningResources
