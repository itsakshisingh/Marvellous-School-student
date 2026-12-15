import { Plus, Edit2, Trash2, Search, RefreshCw, BookOpen, CheckCircle, XCircle, Users, Eye, Grid3x3, ChevronDown, List, X, FileText, Tag, DollarSign, Star, Globe, TrendingUp } from 'lucide-react'
import { useEffect, useState } from 'react'
import { API_BASE_URL, BASE_URL } from '../config/api';

const USE_TEST_ROUTE = false

const getThumbnailUrl = (thumbnail) => {
  if (!thumbnail) return null
  const val = String(thumbnail).trim()
  if (!val) return null
  if (val.startsWith('http://') || val.startsWith('https://') || val.startsWith('blob:') || val.startsWith('data:')) {
    return val
  }
  let clean = val.replace(/\\/g, '/').replace(/^\/+/, '')
  if (clean.startsWith('src/uploads/')) {
    clean = clean.replace(/^src\/uploads\//, 'uploads/')
  } else if (clean.startsWith('src/')) {
    clean = clean.replace(/^src\//, '')
  }
  if (!clean.startsWith('uploads/')) {
    clean = `uploads/${clean}`
  }
  return `${BASE_URL}/${clean}`
}

const ManageCourses = () => {
  const [courses, setCourses] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingCourse, setEditingCourse] = useState(null)
  const [statusFilter, setStatusFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  const [viewMode, setViewMode] = useState('grid')
  const [showViewModal, setShowViewModal] = useState(false)
  const [viewingCourse, setViewingCourse] = useState(null)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    tags: '',
    thumbnail: null,
    thumbnailPreview: null
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [failedImages, setFailedImages] = useState({})

  // Fetch all courses
  const fetchCourses = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('accessToken')
      const response = await fetch(`${API_BASE_URL}/courses`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      
      if (response.ok) {
        const data = await response.json()
        setCourses(data)
      } else {
        setError('Failed to fetch courses')
      }
    } catch (err) {
      setError('Error fetching courses: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  // Fetch all categories
  const fetchCategories = async () => {
    try {
      const token = localStorage.getItem('accessToken')
      const response = await fetch(`${API_BASE_URL}/categories/list`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      
      if (response.ok) {
        const data = await response.json()
        console.log('Categories fetched:', data) // Debug log
        setCategories(data)
      } else {
        console.error('Failed to fetch categories, status:', response.status)
        setError('Failed to load categories')
      }
    } catch (err) {
      console.error('Error fetching categories:', err)
      setError('Error loading categories: ' + err.message)
    }
  }

  useEffect(() => {
    fetchCourses()
    fetchCategories()
  }, [])

  // Handle form submit (Create or Update)
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!formData.title.trim()) {
      setError('Course name is required')
      return
    }

    try {
      const token = localStorage.getItem('accessToken')
      console.log('Token:', token) // Debug log
      
      if (!token && !USE_TEST_ROUTE) {
        setError('Please login to create a course')
        return
      }

      let response
      
      if (USE_TEST_ROUTE && !editingCourse) {
        // Use FormData for test route (with file upload)
        const formDataToSend = new FormData()
        
        formDataToSend.append('title', formData.title)
        formDataToSend.append('description', formData.description || '')
        formDataToSend.append('tags', formData.tags || '')
        
        if (formData.thumbnail) {
          formDataToSend.append('thumbnail', formData.thumbnail)
          console.log('✅ Image included in FormData:', formData.thumbnail.name)
        } else {
          console.log('❌ No image in form data')
        }
        
        console.log('FormData keys:', Array.from(formDataToSend.keys()))
        
        response = await fetch(`${API_BASE_URL}/courses/test`, {
          method: 'POST',
          body: formDataToSend
        })
      } else {
        // Use FormData for authenticated route (with file upload)
        const formDataToSend = new FormData()
        
        formDataToSend.append('title', formData.title)
        formDataToSend.append('description', formData.description || '')
        formDataToSend.append('tags', formData.tags || '')
        
        if (formData.thumbnail) {
          formDataToSend.append('thumbnail', formData.thumbnail)
        }

        const url = editingCourse 
          ? `${API_BASE_URL}/courses/${editingCourse._id}`
          : `${API_BASE_URL}/courses`
        
        console.log('Making FormData request to:', url, 'with method:', editingCourse ? 'PUT' : 'POST') // Debug log

        response = await fetch(url, {
          method: editingCourse ? 'PUT' : 'POST',
          headers: USE_TEST_ROUTE && !editingCourse ? {} : {
            'Authorization': `Bearer ${token}`
          },
          body: formDataToSend
        })
      }

      console.log('Response status:', response.status) // Debug log
      
      if (response.ok) {
        setSuccess(editingCourse ? 'Course updated successfully!' : 'Course created successfully!')
        setShowModal(false)
        setFormData({ title: '', description: '', tags: '', thumbnail: null, thumbnailPreview: null })
        setEditingCourse(null)
        fetchCourses()
        setTimeout(() => setSuccess(''), 3000)
      } else {
        const data = await response.json()
        console.error('Error response:', data) // Debug log
        setError(data.message || 'Operation failed')
      }
    } catch (err) {
      console.error('Request error:', err) // Debug log
      setError('Error: ' + err.message)
    }
  }

  // Handle delete
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this course?')) return

    try {
      const token = localStorage.getItem('accessToken')
      const deleteUrl = USE_TEST_ROUTE 
        ? `${API_BASE_URL}/courses/test/${id}`
        : `${API_BASE_URL}/courses/${id}`
      const response = await fetch(deleteUrl, {
        method: 'DELETE',
        headers: USE_TEST_ROUTE ? {} : { 'Authorization': `Bearer ${token}` }
      })

      if (response.ok) {
        setSuccess('Course deleted successfully!')
        fetchCourses()
        setTimeout(() => setSuccess(''), 3000)
      } else {
        setError('Failed to delete course')
      }
    } catch (err) {
      setError('Error deleting course: ' + err.message)
    }
  }

  // Handle edit
  const handleEdit = (course) => {
    setEditingCourse(course)
    setFormData({
      title: course.title || course.name || '',
      description: course.description || '',
      tags: course.tags ? (Array.isArray(course.tags) ? course.tags.join(', ') : course.tags) : '',
      thumbnail: null,
      thumbnailPreview: course.thumbnail || null
    })
    setShowModal(true)
  }

  // Handle add new
  const handleAddNew = () => {
    setEditingCourse(null)
    setFormData({ 
      title: '', 
      description: '', 
      tags: '',
      thumbnail: null,
      thumbnailPreview: null
    })
    setShowModal(true)
  }

  // Handle view
  const handleView = (course) => {
    setViewingCourse(course)
    setShowViewModal(true)
  }

  // Filter courses
  const filteredCourses = courses.filter(course => {
    const matchesSearch = (course.title || course.name || '').toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'active' && course.isActive) ||
                         (statusFilter === 'inactive' && !course.isActive)
    const matchesCategory = categoryFilter === 'all' || 
                           course.categories?.some(cat => cat._id === categoryFilter)
    return matchesSearch && matchesStatus && matchesCategory
  })

  // Calculate stats
  const stats = {
    total: courses.length,
    active: courses.filter(c => c.isActive).length,
    inactive: courses.filter(c => !c.isActive).length,
    totalStudents: courses.reduce((sum, c) => sum + (c.enrolledStudents?.length || 0), 0)
  }

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage
  const indexOfFirstItem = indexOfLastItem - itemsPerPage
  const currentCourses = filteredCourses.slice(indexOfFirstItem, indexOfLastItem)
  const totalPages = Math.ceil(filteredCourses.length / itemsPerPage)

  const paginate = (pageNumber) => setCurrentPage(pageNumber)

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <div className="flex items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute w-5 h-5 text-gray-400 transform -translate-y-1/2 left-3 top-1/2" />
          <input
            type="text"
            placeholder="Search by Course Name, Category"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-gray-900">MANAGE COURSES</h1>
          <p className="mt-1 text-gray-600">Create and manage courses by categories</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setViewMode('grid')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
              viewMode === 'grid'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Grid3x3 className="w-4 h-4" />
            <span>Grid View</span>
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
              viewMode === 'list'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <List className="w-4 h-4" />
            <span>List View</span>
          </button>
          <button
            onClick={handleAddNew}
            className="flex items-center px-4 py-2 space-x-2 text-white transition-colors bg-blue-600 rounded-lg hover:bg-blue-700"
          >
            <Plus className="w-4 h-4" />
            <span>Add Course</span>
          </button>
        </div>
      </div>

      {/* Success/Error Messages */}
      {success && (
        <div className="px-4 py-3 text-green-800 border border-green-200 rounded-lg bg-green-50">
          {success}
        </div>
      )}
      {error && (
        <div className="px-4 py-3 text-red-800 border border-red-200 rounded-lg bg-red-50">
          {error}
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="p-6 shadow-sm bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-medium text-gray-700">Total Courses</h3>
              <p className="mt-2 text-4xl font-semibold text-gray-900">{stats.total}</p>
            </div>
            <div className="flex items-center justify-center w-16 h-16 bg-orange-200 rounded-2xl">
              <BookOpen className="w-8 h-8 text-orange-700" />
            </div>
          </div>
        </div>

        <div className="p-6 shadow-sm bg-gradient-to-br from-green-50 to-green-100 rounded-2xl">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-medium text-gray-700">Active Courses</h3>
              <p className="mt-2 text-4xl font-semibold text-gray-900">{stats.active}</p>
            </div>
            <div className="flex items-center justify-center w-16 h-16 bg-green-200 rounded-2xl">
              <CheckCircle className="w-8 h-8 text-green-700" />
            </div>
          </div>
        </div>

        <div className="p-6 shadow-sm bg-gradient-to-br from-red-50 to-red-100 rounded-2xl">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-medium text-gray-700">Inactive Courses</h3>
              <p className="mt-2 text-4xl font-semibold text-gray-900">{stats.inactive}</p>
            </div>
            <div className="flex items-center justify-center w-16 h-16 bg-red-200 rounded-2xl">
              <XCircle className="w-8 h-8 text-red-700" />
            </div>
          </div>
        </div>

        <div className="p-6 shadow-sm bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-medium text-gray-700">Total Students</h3>
              <p className="mt-2 text-4xl font-semibold text-gray-900">{stats.totalStudents.toLocaleString()}</p>
            </div>
            <div className="flex items-center justify-center w-16 h-16 bg-purple-200 rounded-2xl">
              <Users className="w-8 h-8 text-purple-700" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="relative min-w-[200px]">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full appearance-none px-4 py-2.5 pr-10 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-medium cursor-pointer"
          >
            <option value="all">All Status</option>
            <option value="active">Active Courses</option>
            <option value="inactive">Inactive Courses</option>
          </select>
          <ChevronDown className="absolute w-5 h-5 text-gray-400 transform -translate-y-1/2 pointer-events-none right-3 top-1/2" />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-700">Show</span>
          <select
            value={itemsPerPage}
            onChange={(e) => {
              setItemsPerPage(Number(e.target.value))
              setCurrentPage(1)
            }}
            className="px-3 py-2 font-medium border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
          <span className="text-sm font-medium text-gray-700">entries</span>
        </div>

        <button
          onClick={fetchCourses}
          className="p-2 ml-auto transition-colors border border-gray-300 rounded-lg hover:bg-gray-50"
          title="Refresh"
        >
          <RefreshCw className="w-5 h-5" />
        </button>
      </div>

      {/* Grid View */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 col-span-full">
              <RefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
              <p className="mt-2 text-gray-600">Loading courses...</p>
            </div>
          ) : currentCourses.length === 0 ? (
            <div className="py-12 text-center text-gray-500 col-span-full">
              No courses found. Create your first course!
            </div>
          ) : (
            currentCourses.map((course) => (
              <div key={course._id} className="overflow-hidden transition-all bg-white border-2 border-gray-200 shadow-sm rounded-xl hover:shadow-lg">
                {/* Thumbnail */}
                <div className="relative h-48 bg-gradient-to-br from-orange-50 to-orange-100">
                  {course.thumbnail && !failedImages[course._id] ? (
                    <img
                      src={getThumbnailUrl(course.thumbnail)}
                      alt={course.title || course.name}
                      onError={() => setFailedImages((prev) => ({ ...prev, [course._id]: true }))}
                      className="object-cover w-full h-full"
                    />
                  ) : (
                    <div className="flex items-center justify-center w-full h-full">
                      <div className="flex items-center justify-center w-20 h-20 bg-orange-200 rounded-2xl">
                        <BookOpen className="w-10 h-10 text-orange-700" />
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="p-6 space-y-4">
                  {/* Name */}
                  <h3 className="text-lg font-semibold text-gray-900">{course.title || course.name || 'Untitled Course'}</h3>

                  {/* Description */}
                  {course.description && (
                    <p className="text-sm text-gray-600 line-clamp-3">{course.description}</p>
                  )}

                  {/* Tags */}
                  {course.tags && (
                    <div className="flex flex-wrap gap-2">
                      {(Array.isArray(course.tags) ? course.tags : course.tags.split(','))
                        .map((tag, idx) => (
                          <span key={idx} className="inline-flex items-center px-2.5 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs font-medium">
                            <Tag className="w-3 h-3 mr-1" />
                            {typeof tag === 'string' ? tag.trim() : tag}
                          </span>
                        ))
                      }
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                    <button
                      onClick={() => handleView(course)}
                      className="flex items-center px-3 py-2 space-x-1 text-blue-600 transition-colors rounded-lg hover:bg-blue-50"
                      title="View"
                    >
                      <Eye className="w-4 h-4" />
                      <span className="text-sm font-medium">View</span>
                    </button>
                    <button
                      onClick={() => handleEdit(course)}
                      className="flex items-center px-3 py-2 space-x-1 text-orange-600 transition-colors rounded-lg hover:bg-orange-50"
                      title="Edit"
                    >
                      <Edit2 className="w-4 h-4" />
                      <span className="text-sm font-medium">Edit</span>
                    </button>
                    <button
                      onClick={() => handleDelete(course._id)}
                      className="flex items-center px-3 py-2 space-x-1 text-red-600 transition-colors rounded-lg hover:bg-red-50"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span className="text-sm font-medium">Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* List View - Table */}
      {viewMode === 'list' && (
      <div className="overflow-hidden bg-white border-2 border-gray-200 shadow-sm rounded-xl">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-white border-b-2 border-gray-200">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold tracking-wider text-left text-gray-700 uppercase">
                  Thumbnail
                </th>
                <th className="px-6 py-4 text-xs font-semibold tracking-wider text-left text-gray-700 uppercase">
                  Course Name
                </th>
                <th className="px-6 py-4 text-xs font-semibold tracking-wider text-left text-gray-700 uppercase">
                  Description
                </th>
                <th className="px-6 py-4 text-xs font-semibold tracking-wider text-left text-gray-700 uppercase">
                  Tags
                </th>
                <th className="px-6 py-4 text-xs font-semibold tracking-wider text-left text-gray-700 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y-2 divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center">
                    <RefreshCw className="w-8 h-8 mx-auto text-blue-600 animate-spin" />
                    <p className="mt-2 text-gray-600">Loading courses...</p>
                  </td>
                </tr>
              ) : currentCourses.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                    No courses found. Create your first course!
                  </td>
                </tr>
              ) : (
                currentCourses.map((course) => (
                  <tr key={course._id} className="transition-colors hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      {course.thumbnail && !failedImages[course._id] ? (
                        <img
                          src={getThumbnailUrl(course.thumbnail)}
                          alt={course.title || course.name}
                          onError={() => setFailedImages((prev) => ({ ...prev, [course._id]: true }))}
                          className="object-cover w-12 h-12 rounded-xl"
                        />
                      ) : (
                        <div className="flex items-center justify-center w-12 h-12 bg-orange-100 rounded-xl">
                          <BookOpen className="w-6 h-6 text-orange-600" />
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <p className="text-base font-medium text-gray-900">{course.title || course.name || 'Untitled Course'}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-600 line-clamp-2">{course.description || 'No description'}</p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {course.tags ? (
                          (Array.isArray(course.tags) ? course.tags : course.tags.split(','))
                            .map((tag, idx) => (
                              <span key={idx} className="inline-flex items-center px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                                {typeof tag === 'string' ? tag.trim() : tag}
                              </span>
                            ))
                        ) : (
                          <span className="text-sm text-gray-500">No tags</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleView(course)}
                          className="p-2 text-blue-600 transition-colors rounded-lg hover:bg-blue-50"
                          title="View"
                        >
                          <Eye className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleEdit(course)}
                          className="p-2 text-orange-600 transition-colors rounded-lg hover:bg-orange-50"
                          title="Edit"
                        >
                          <Edit2 className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleDelete(course._id)}
                          className="p-2 text-red-600 transition-colors rounded-lg hover:bg-red-50"
                          title="Delete"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
      )}

      {/* Pagination */}
      {!loading && filteredCourses.length > 0 && (
        <div className="flex items-center justify-between px-6 py-4 bg-white border-2 border-gray-200 rounded-xl">
          <div className="text-sm text-gray-700">
            Showing <span className="font-semibold">{indexOfFirstItem + 1}</span> to{' '}
            <span className="font-semibold">{Math.min(indexOfLastItem, filteredCourses.length)}</span> of{' '}
            <span className="font-semibold">{filteredCourses.length}</span> entries
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => paginate(currentPage - 1)}
              disabled={currentPage === 1}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                currentPage === 1
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              Previous
            </button>
            
            {[...Array(totalPages)].map((_, index) => (
              <button
                key={index + 1}
                onClick={() => paginate(index + 1)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  currentPage === index + 1
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {index + 1}
              </button>
            ))}
            
            <button
              onClick={() => paginate(currentPage + 1)}
              disabled={currentPage === totalPages}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                currentPage === totalPages
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* View Modal */}
      {showViewModal && viewingCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
          <div className="bg-white rounded-xl max-w-2xl w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-semibold text-gray-900">Course Details</h3>
              <button
                onClick={() => setShowViewModal(false)}
                className="p-2 transition-colors rounded-lg hover:bg-gray-100"
              >
                <X className="w-6 h-6 text-gray-500" />
              </button>
            </div>
            
            <div className="space-y-6">
              {/* Thumbnail */}
              <div className="w-full overflow-hidden rounded-xl bg-gradient-to-br from-orange-50 to-orange-100">
                {viewingCourse.thumbnail && !failedImages[viewingCourse._id] ? (
                  <img
                    src={getThumbnailUrl(viewingCourse.thumbnail)}
                    alt={viewingCourse.title || viewingCourse.name}
                    onError={() => setFailedImages((prev) => ({ ...prev, [viewingCourse._id]: true }))}
                    className="object-cover w-full h-64"
                  />
                ) : (
                  <div className="flex items-center justify-center w-full h-64">
                    <div className="flex items-center justify-center w-20 h-20 bg-orange-200 rounded-2xl">
                      <BookOpen className="w-10 h-10 text-orange-700" />
                    </div>
                  </div>
                )}
              </div>

              {/* Name */}
              <div className="p-4 rounded-lg bg-gray-50">
                <label className="block mb-1 text-sm font-semibold text-gray-600">Course Name</label>
                <p className="text-lg font-semibold text-gray-900">{viewingCourse.title || viewingCourse.name || 'Untitled Course'}</p>
              </div>

              {/* Description */}
              <div className="p-4 rounded-lg bg-gray-50">
                <label className="block mb-2 text-sm font-semibold text-gray-600">Description</label>
                <p className="text-base text-gray-900 whitespace-pre-wrap">
                  {viewingCourse.description || 'No description provided.'}
                </p>
              </div>

              {/* Tags */}
              <div className="p-4 rounded-lg bg-gray-50">
                <label className="block mb-2 text-sm font-semibold text-gray-600">Tags</label>
                <div className="flex flex-wrap gap-2">
                  {viewingCourse.tags && (Array.isArray(viewingCourse.tags) ? viewingCourse.tags : viewingCourse.tags.split(',')).length > 0 ? (
                    (Array.isArray(viewingCourse.tags) ? viewingCourse.tags : viewingCourse.tags.split(','))
                      .map((tag, idx) => (
                        <span key={idx} className="inline-flex items-center px-3 py-1.5 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium">
                          <Tag className="w-3.5 h-3.5 mr-1.5" />
                          {typeof tag === 'string' ? tag.trim() : tag}
                        </span>
                      ))
                  ) : (
                    <span className="text-sm text-gray-500">No tags</span>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex pt-4 space-x-3 border-t border-gray-200">
                <button
                  onClick={() => {
                    setShowViewModal(false)
                    handleEdit(viewingCourse)
                  }}
                  className="flex items-center justify-center flex-1 px-4 py-3 space-x-2 text-white transition-colors bg-orange-600 rounded-lg hover:bg-orange-700"
                >
                  <Edit2 className="w-4 h-4" />
                  <span>Edit Course</span>
                </button>
                <button
                  onClick={() => setShowViewModal(false)}
                  className="px-6 py-3 text-gray-700 transition-colors border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="sticky top-0 flex items-center justify-between px-6 py-4 text-white bg-gradient-to-r from-blue-600 to-blue-700 rounded-t-2xl">
              <div className="flex items-center space-x-3">
                <div className="flex items-center justify-center w-10 h-10 bg-white rounded-lg bg-opacity-20">
                  {editingCourse ? <Edit2 className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                </div>
                <h3 className="text-2xl font-semibold">
                  {editingCourse ? 'Edit Course' : 'Add New Course'}
                </h3>
              </div>
              <button
                onClick={() => {
                  setShowModal(false)
                  setEditingCourse(null)
                  setFormData({ 
                    title: '', 
                    description: '', 
                    tags: '',
                    thumbnail: null,
                    thumbnailPreview: null
                  })
                }}
                className="p-2 transition-colors rounded-lg hover:bg-white hover:bg-opacity-20"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Course Name */}
              <div>
                <label className="flex items-center mb-2 text-sm font-semibold text-gray-700">
                  Course Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-3 transition-all border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter course name"
                />
              </div>

              {/* Upload Image */}
              <div>
                <label className="flex items-center mb-2 text-sm font-semibold text-gray-700">
                  Upload Image
                </label>
                <div className="flex items-center space-x-4">
                  <label className="flex items-center px-4 py-2 space-x-2 text-gray-700 transition-colors border-2 border-gray-300 rounded-xl cursor-pointer hover:bg-gray-50">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files[0]
                        if (file) {
                          setFormData({
                            ...formData,
                            thumbnail: file,
                            thumbnailPreview: URL.createObjectURL(file)
                          })
                        }
                      }}
                      className="hidden"
                    />
                    <span>Choose file</span>
                  </label>
                  <span className="text-sm text-gray-500">
                    {formData.thumbnail ? formData.thumbnail.name : 'No file chosen'}
                  </span>
                  {formData.thumbnailPreview && (
                    <button
                      type="button"
                      onClick={() => {
                        setFormData({
                          ...formData,
                          thumbnail: null,
                          thumbnailPreview: null
                        })
                      }}
                      className="p-2 text-red-600 transition-colors rounded-lg hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                {formData.thumbnailPreview && (
                  <div className="mt-3">
                    <img
                      src={getThumbnailUrl(formData.thumbnailPreview)}
                      alt="Course thumbnail preview"
                      className="object-cover w-32 h-32 rounded-lg"
                    />
                  </div>
                )}
              </div>

              {/* Course Description */}
              <div>
                <label className="flex items-center mb-2 text-sm font-semibold text-gray-700">
                  Course Description (Optional)
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-3 transition-all border-2 border-gray-300 resize-none rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter course description"
                  rows="4"
                />
              </div>

              {/* Course Tags */}
              <div>
                <label className="flex items-center mb-2 text-sm font-semibold text-gray-700">
                  Course Tags (Optional)
                </label>
                <input
                  type="text"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  className="w-full px-4 py-3 transition-all border-2 border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter tags separated by commas"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex pt-4 space-x-3 border-t-2 border-gray-200">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false)
                    setEditingCourse(null)
                    setFormData({ 
                      title: '', 
                      description: '', 
                      tags: '',
                      thumbnail: null,
                      thumbnailPreview: null
                    })
                  }}
                  className="flex-1 px-6 py-3 font-medium text-gray-700 transition-colors border-2 border-gray-300 rounded-xl hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center justify-center flex-1 px-6 py-3 space-x-2 font-semibold text-white transition-colors bg-blue-600 shadow-lg rounded-xl hover:bg-blue-700 shadow-blue-200"
                >
                  {editingCourse ? (
                    <>
                      <Edit2 className="w-5 h-5" />
                      <span>Update</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-5 h-5" />
                      <span>Create</span>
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

export default ManageCourses
