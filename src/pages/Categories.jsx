import {
  BookOpen,
  Download,
  Edit,
  Eye,
  Filter,
  MoreVertical,
  Plus,
  Search,
  Trash2
} from 'lucide-react'
import { useEffect, useState } from 'react'

const Categories = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [showAddModal, setShowAddModal] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [showViewModal, setShowViewModal] = useState(false)
  const [viewCategory, setViewCategory] = useState(null)

  // API States
  const [categories, setCategories] = useState([])
  const [subjects, setSubjects] = useState([])
  const [exams, setExams] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    icon: '',
    color: '#3B82F6',
    isActive: true
  })

  // Get token from localStorage
  const getAuthToken = () => localStorage.getItem('accessToken')

  // Base URL for images
  const BASE_URL = 'https://marv.bhoomi.cloud'

  // Helper function to construct image URL
  const getImageUrl = (imagePath) => {
    if (!imagePath) return null
    // Keep the path as is, just prepend base URL
    return `${BASE_URL}/${imagePath}`
  }

  // Reset form
  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      icon: '',
      color: '#3B82F6',
      isActive: true
    })
  }

  // Open Add Modal
  const openAddModal = () => {
    resetForm()
    setSelectedCategory(null)
    setShowAddModal(true)
  }

  // Open Edit Modal
  const openEditModal = (category) => {
    setFormData({
      name: category.name || '',
      description: category.description || '',
      icon: category.icon || '',
      color: category.color || '#3B82F6',
      isActive: category.isActive !== false
    })
    setSelectedCategory(category)
    setShowAddModal(true)
  }

  // Close Modal
  const closeModal = () => {
    setShowAddModal(false)
    setSelectedCategory(null)
    resetForm()
  }

  // Create Category API
  const handleCreateCategory = async () => {
    const token = getAuthToken()
    if (!token) {
      alert('Please login first')
      return
    }

    setSaving(true)
    try {
      const response = await fetch('https://marv.bhoomi.cloud/api/categories/create', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        const newCategory = await response.json()
        console.log('Category created:', newCategory)
        setCategories(prev => [...prev, newCategory])
        closeModal()
        alert('Category created successfully!')
      } else {
        const errorData = await response.json().catch(() => ({ message: 'Unknown error' }))
        alert('Failed to create category: ' + (errorData.message || 'Unknown error'))
      }
    } catch (err) {
      console.error('Create error:', err)
      alert('Error creating category')
    } finally {
      setSaving(false)
    }
  }

  // Update Category API
  const handleUpdateCategory = async () => {
    const token = getAuthToken()
    if (!token || !selectedCategory) {
      alert('Please login first')
      return
    }

    const categoryId = selectedCategory._id || selectedCategory.id
    setSaving(true)
    try {
      const response = await fetch(`https://marv.bhoomi.cloud/api/categories/update/${categoryId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        const updatedCategory = await response.json()
        console.log('Category updated:', updatedCategory)
        setCategories(prev => prev.map(c =>
          (c._id || c.id) === categoryId ? updatedCategory : c
        ))
        closeModal()
        alert('Category updated successfully!')
      } else {
        const errorData = await response.json().catch(() => ({ message: 'Unknown error' }))
        alert('Failed to update category: ' + (errorData.message || 'Unknown error'))
      }
    } catch (err) {
      console.error('Update error:', err)
      alert('Error updating category')
    } finally {
      setSaving(false)
    }
  }

  // Delete Category API
  const handleDeleteCategory = async (category) => {
    if (!confirm(`Are you sure you want to delete "${category.name}"? This action cannot be undone.`)) {
      return
    }

    const token = getAuthToken()
    if (!token) {
      alert('Please login first')
      return
    }

    const categoryId = category._id || category.id
    try {
      const response = await fetch(`https://marv.bhoomi.cloud/api/categories/delete/${categoryId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.ok) {
        console.log('Category deleted')
        setCategories(prev => prev.filter(c => (c._id || c.id) !== categoryId))
        alert('Category deleted successfully!')
      } else {
        const errorData = await response.json().catch(() => ({ message: 'Unknown error' }))
        alert('Failed to delete category: ' + (errorData.message || 'Unknown error'))
      }
    } catch (err) {
      console.error('Delete error:', err)
      alert('Error deleting category')
    }
  }

  // Submit form (create or update)
  const handleSubmit = () => {
    if (!formData.name.trim()) {
      alert('Please enter category name')
      return
    }

    if (selectedCategory) {
      handleUpdateCategory()
    } else {
      handleCreateCategory()
    }
  }

  // Icon mapping
  const getIcon = (name) => {
    const n = (name || '').toLowerCase()
    if (n.includes('math')) return '🔢'
    if (n.includes('science')) return '🔬'
    if (n.includes('english')) return '📚'
    if (n.includes('history')) return '🏛️'
    if (n.includes('geography')) return '🌍'
    if (n.includes('computer')) return '💻'
    if (n.includes('physics')) return '⚛️'
    if (n.includes('chemistry')) return '🧪'
    if (n.includes('biology')) return '🧬'
    return '📖'
  }

  // Color mapping
  const getColor = (name) => {
    const n = (name || '').toLowerCase()
    if (n.includes('math')) return '#3B82F6'
    if (n.includes('science')) return '#10B981'
    if (n.includes('english')) return '#8B5CF6'
    if (n.includes('history')) return '#F59E0B'
    if (n.includes('geography')) return '#EF4444'
    if (n.includes('computer')) return '#06B6D4'
    if (n.includes('physics')) return '#6366F1'
    if (n.includes('chemistry')) return '#EC4899'
    if (n.includes('biology')) return '#22C55E'
    return '#6B7280'
  }

  // Fetch all data from APIs
  useEffect(() => {
    const fetchData = async () => {
      const token = getAuthToken()
      if (!token) {
        setError('Please login first')
        setLoading(false)
        return
      }

      try {
        // Fetch Categories
        const catRes = await fetch('https://marv.bhoomi.cloud/api/categories/list', {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        if (catRes.ok) {
          const catData = await catRes.json()
          console.log('Categories:', catData)
          setCategories(Array.isArray(catData) ? catData : [])
        }

        // Fetch Subjects
        const subRes = await fetch('https://marv.bhoomi.cloud/api/subjects/list', {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        if (subRes.ok) {
          const subData = await subRes.json()
          console.log('Subjects:', subData)
          setSubjects(Array.isArray(subData) ? subData : [])
        }

        // Fetch Exams
        const examRes = await fetch('https://marv.bhoomi.cloud/api/exams/list', {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        if (examRes.ok) {
          const examData = await examRes.json()
          console.log('Exams:', examData)
          setExams(Array.isArray(examData) ? examData : [])
        }

      } catch (err) {
        console.error('Fetch error:', err)
        setError('Failed to load data')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  // Count subjects for a category
  const getSubjectCount = (catId) => {
    return subjects.filter(s => {
      const subjectCatId = s.category?._id || s.category?.id || s.category
      return String(subjectCatId) === String(catId)
    }).length
  }

  // Count exams for a category
  const getExamCount = (catId) => {
    return exams.filter(e => {
      const examCatId = e.category?._id || e.category?.id || e.category
      return String(examCatId) === String(catId)
    }).length
  }

  // Total quizzes count (only those linked to current categories)
  const getTotalQuizzesCount = () => {
    const categoryIds = categories.map(c => String(c._id || c.id))
    return exams.filter(e => {
      const examCatId = String(e.category?._id || e.category?.id || e.category || '')
      return categoryIds.includes(examCatId)
    }).length
  }

  // Stats calculation
  const stats = [
    { title: 'Total Categories', value: categories.length, change: '+2 this month', color: 'bg-blue-500' },
    { title: 'Active Categories', value: categories.filter(c => c.isActive !== false).length, change: '+1 this week', color: 'bg-green-500' },
    { title: 'Total Subjects', value: subjects.length, change: '+8 this month', color: 'bg-purple-500' },
    { title: 'Total Quizzes', value: getTotalQuizzesCount(), change: '+45 this month', color: 'bg-yellow-500' }
  ]

  const filteredCategories = categories.filter(category => {
    const matchesSearch = (category.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (category.description || '').toLowerCase().includes(searchTerm.toLowerCase())
    const isActive = category.isActive !== false
    const matchesFilter = filterStatus === 'all' ||
      (filterStatus === 'active' && isActive) ||
      (filterStatus === 'inactive' && !isActive)
    return matchesSearch && matchesFilter
  })

  // Loading state
  if (loading) {
    return (
      <div className="w-full min-w-0 max-w-full overflow-x-hidden p-2 sm:p-4 lg:p-6">
        <div className="w-full flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading categories...</p>
          </div>
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="w-full min-w-0 max-w-full overflow-x-hidden p-2 sm:p-4 lg:p-6">
        <div className="w-full bg-red-50 border border-red-200 rounded-xl p-4 text-center">
          <h3 className="text-lg font-medium text-red-800 mb-2">Error</h3>
          <p className="text-red-600 mb-4">{error}</p>
          <button onClick={() => window.location.reload()} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full min-w-0 max-w-full overflow-x-hidden p-2 sm:p-4 lg:p-6">
      <div className="w-full space-y-3 sm:space-y-6">
        {/* Header */}
        <div className="w-full">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div className="w-full sm:w-auto min-w-0">
              <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 truncate">Categories Management</h1>
              <p className="text-xs sm:text-sm text-gray-600 mt-1 line-clamp-2">Organize and manage quiz categories for your platform</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 w-full sm:w-auto mt-3 sm:mt-0">
              <button className="flex items-center justify-center space-x-2 px-3 sm:px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-xs sm:text-sm">
                <Download className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="truncate">Export</span>
              </button>
              <button
                onClick={openAddModal}
                className="flex items-center justify-center space-x-2 px-3 sm:px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-xs sm:text-sm"
              >
                <Plus className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="truncate">Add Category</span>
              </button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="w-full grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4 sm:gap-3 lg:gap-6">
          {stats.map((stat, index) => (
            <div key={index} className="bg-white rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-6 card-shadow hover:card-shadow-lg transition-all duration-200 min-w-0">
              <div className="flex items-center justify-between">
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm font-medium text-gray-600 truncate">{stat.title}</p>
                  <p className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 mt-1 truncate">{stat.value}</p>
                  <p className="text-xs sm:text-sm text-green-600 mt-1 truncate">{stat.change}</p>
                </div>
                <div className={`${stat.color} p-2 sm:p-3 rounded-lg flex-shrink-0 ml-2`}>
                  <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-white" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Filters and Search */}
        <div className="w-full bg-white rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-6 card-shadow min-w-0">
          <div className="w-full flex flex-col space-y-3 md:flex-row md:items-center md:justify-between md:space-y-0">
            <div className="flex flex-col space-y-2 sm:flex-row sm:items-center sm:space-y-0 sm:space-x-4 w-full md:w-auto">
              <div className="relative w-full sm:w-auto">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3 sm:w-4 sm:h-4" />
                <input
                  type="text"
                  placeholder="Search categories..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full sm:w-48 lg:w-64 pl-8 sm:pl-10 pr-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>
              <div className="flex items-center space-x-2 w-full sm:w-auto">
                <Filter className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400" />
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="flex-1 sm:flex-none px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>
            <div className="text-xs sm:text-sm text-gray-600 text-center sm:text-left">
              Showing {filteredCategories.length} of {categories.length} categories
            </div>
          </div>
        </div>

        {/* Categories Grid */}
        <div className="w-full grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {filteredCategories.map((category) => {
            const catId = category._id || category.id
            const icon = getIcon(category.name)
            const color = getColor(category.name)
            const subjectCount = getSubjectCount(catId)
            const examCount = getExamCount(catId)
            const isActive = category.isActive !== false

            return (
              <div key={catId} className="bg-white rounded-lg sm:rounded-xl p-4 sm:p-5 lg:p-6 card-shadow hover:card-shadow-lg transition-all duration-200 min-w-0">
                <div className="flex items-start justify-between mb-3 sm:mb-4">
                  <div className="flex items-center space-x-2 sm:space-x-3 min-w-0 flex-1">
                    {/* Show image if available, otherwise show icon */}
                    {category.image ? (
                      <img
                        src={getImageUrl(category.image)}
                        alt={category.name}
                        className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 rounded-lg object-cover flex-shrink-0 border border-gray-200"
                      />
                    ) : (
                      <div
                        className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 rounded-lg flex items-center justify-center text-base sm:text-lg lg:text-2xl flex-shrink-0"
                        style={{ backgroundColor: `${color}20`, color: color }}
                      >
                        {icon}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm sm:text-base font-semibold text-gray-900 truncate">{category.name || 'Unnamed'}</h3>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${isActive
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                        }`}>
                        {isActive ? 'active' : 'inactive'}
                      </span>
                    </div>
                  </div>
                  <div className="relative flex-shrink-0">
                    <button className="p-1 hover:bg-gray-100 rounded-md transition-colors">
                      <MoreVertical className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400" />
                    </button>
                  </div>
                </div>

                <p className="text-gray-600 text-xs sm:text-sm mb-3 sm:mb-4 line-clamp-2">{category.description || 'No description'}</p>

                <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-3 sm:mb-4">
                  <div className="text-center">
                    <p className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900">{subjectCount}</p>
                    <p className="text-xs text-gray-500">Subjects</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900">{examCount}</p>
                    <p className="text-xs text-gray-500">Quizzes</p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 sm:pt-4 border-t border-gray-200">
                  <span className="text-xs text-gray-500 truncate flex-1">Created: {category.createdAt ? new Date(category.createdAt).toLocaleDateString() : 'N/A'}</span>
                  <div className="flex items-center space-x-1 sm:space-x-2 flex-shrink-0 ml-2">
                    <button
                      onClick={() => { setViewCategory(category); setShowViewModal(true); }}
                      className="p-1.5 sm:p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <Eye className="w-3 h-3 sm:w-4 sm:h-4" />
                    </button>
                    <button
                      onClick={() => openEditModal(category)}
                      className="p-1.5 sm:p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                    >
                      <Edit className="w-3 h-3 sm:w-4 sm:h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteCategory(category)}
                      className="p-1.5 sm:p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-3 h-3 sm:w-4 sm:h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Empty State */}
        {filteredCategories.length === 0 && (
          <div className="w-full bg-white rounded-lg sm:rounded-xl p-6 sm:p-8 lg:p-12 text-center card-shadow min-w-0">
            <BookOpen className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 text-gray-400 mx-auto mb-3 sm:mb-4" />
            <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">No categories found</h3>
            <p className="text-xs sm:text-sm text-gray-600 mb-4">
              {searchTerm || filterStatus !== 'all'
                ? 'Try adjusting your search or filter criteria.'
                : 'Get started by creating your first category.'
              }
            </p>
            {(!searchTerm && filterStatus === 'all') && (
              <button
                onClick={() => setShowAddModal(true)}
                className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-xs sm:text-sm"
              >
                <Plus className="w-3 h-3 sm:w-4 sm:h-4" />
                <span>Create Category</span>
              </button>
            )}
          </div>
        )}

        {/* Add/Edit Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-2 sm:p-4 z-50">
            <div className="bg-white rounded-lg sm:rounded-xl p-4 sm:p-6 w-full max-w-sm sm:max-w-md max-h-[90vh] overflow-y-auto">
              <h2 className="text-base sm:text-lg font-semibold text-gray-900 mb-4 truncate">
                {selectedCategory ? 'Edit Category' : 'Add New Category'}
              </h2>

              <div className="space-y-3 sm:space-y-4">
                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">Category Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    placeholder="Enter category name"
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
                    rows="3"
                    placeholder="Enter description"
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">Icon</label>
                  <input
                    type="text"
                    value={formData.icon}
                    onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                    className="w-full px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    placeholder="Enter emoji icon (e.g. 📚)"
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">Color</label>
                  <input
                    type="color"
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    className="w-full h-8 sm:h-10 border border-gray-300 rounded-lg cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">Status</label>
                  <select
                    value={formData.isActive ? 'active' : 'inactive'}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.value === 'active' })}
                    className="w-full px-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-3 mt-6">
                <button
                  onClick={closeModal}
                  disabled={saving}
                  className="w-full sm:flex-1 px-4 py-2 text-xs sm:text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={saving}
                  className="w-full sm:flex-1 px-4 py-2 text-xs sm:text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  {saving ? 'Saving...' : (selectedCategory ? 'Update' : 'Create')}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* View Category Modal */}
        {showViewModal && viewCategory && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
              {/* Modal Header */}
              <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-200">
                <h3 className="text-lg sm:text-xl font-semibold text-gray-900">Category Details</h3>
                <button
                  onClick={() => { setShowViewModal(false); setViewCategory(null); }}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-4 sm:p-6 space-y-4">
                {/* Icon & Name */}
                <div className="flex items-center space-x-4">
                  <div
                    className="w-16 h-16 rounded-xl flex items-center justify-center text-2xl"
                    style={{ backgroundColor: viewCategory.color ? `${viewCategory.color}20` : '#EBF5FF' }}
                  >
                    {viewCategory.icon || '📚'}
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-gray-900">{viewCategory.name}</h4>
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${viewCategory.isActive !== false
                      ? 'bg-green-100 text-green-700'
                      : 'bg-red-100 text-red-700'
                      }`}>
                      {viewCategory.isActive !== false ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>

                {/* Description */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-500 mb-1">Description</p>
                  <p className="text-gray-800">{viewCategory.description || 'No description available'}</p>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-blue-50 rounded-lg p-4 text-center">
                    <p className="text-2xl font-bold text-blue-600">
                      {subjects.filter(s => (s.category?._id || s.category?.id || s.category) === (viewCategory._id || viewCategory.id)).length}
                    </p>
                    <p className="text-sm text-gray-600">Subjects</p>
                  </div>
                  <div className="bg-purple-50 rounded-lg p-4 text-center">
                    <p className="text-2xl font-bold text-purple-600">
                      {exams.filter(e => (e.category?._id || e.category?.id || e.category) === (viewCategory._id || viewCategory.id)).length}
                    </p>
                    <p className="text-sm text-gray-600">Quizzes</p>
                  </div>
                </div>

                {/* Additional Info */}
                <div className="space-y-3 pt-2">
                  <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <span className="text-sm text-gray-500">Color</span>
                    <div className="flex items-center space-x-2">
                      <div
                        className="w-6 h-6 rounded-full border border-gray-200"
                        style={{ backgroundColor: viewCategory.color || '#3B82F6' }}
                      ></div>
                      <span className="text-sm text-gray-700">{viewCategory.color || '#3B82F6'}</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <span className="text-sm text-gray-500">Created At</span>
                    <span className="text-sm text-gray-700">
                      {viewCategory.createdAt ? new Date(viewCategory.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      }) : 'N/A'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <span className="text-sm text-gray-500">Last Updated</span>
                    <span className="text-sm text-gray-700">
                      {viewCategory.updatedAt ? new Date(viewCategory.updatedAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      }) : 'N/A'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex items-center space-x-3 p-4 sm:p-6 border-t border-gray-200">
                <button
                  onClick={() => { setShowViewModal(false); setViewCategory(null); }}
                  className="flex-1 px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    setShowViewModal(false);
                    openEditModal(viewCategory);
                  }}
                  className="flex-1 px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Edit Category
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Categories