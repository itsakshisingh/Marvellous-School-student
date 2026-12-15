import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Camera,
  CheckCircle,
  Copy,
  Edit3,
  Loader,
  RefreshCw,
  Save,
  Trash2,
  X
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { API_BASE_URL, BASE_URL } from '../config/api';

const CreateCategory = () => {
  const navigate = useNavigate()
  const { user } = useAuth()

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    visibility: 'age',
    minAge: '',
    maxAge: '',
    image: null
  })
  const [imagePreview, setImagePreview] = useState(null)
  const [categories, setCategories] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10
  const [editingCategory, setEditingCategory] = useState(null)
  const [editFormData, setEditFormData] = useState({
    name: '',
    description: '',
    visibility: 'age',
    minAge: '',
    maxAge: '',
    image: null
  })
  const [editImagePreview, setEditImagePreview] = useState(null)
  const [imageRemovedInEdit, setImageRemovedInEdit] = useState(false)
  const [loading, setLoading] = useState(false)
  const [categoriesLoading, setCategoriesLoading] = useState(true)
  const [updateLoading, setUpdateLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const [editModal, setEditModal] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(null)

  // API base URLs
  const CREATE_API_URL = API_BASE_URL
  const MANAGE_API_URL = API_BASE_URL

  // Get token from localStorage
  const getToken = () => localStorage.getItem('accessToken')

  // Helper function to construct image URL
  const getImageUrl = (imagePath) => {
    if (!imagePath) return null
    // Normalize backslashes and remove leading 'src/' from path
    const normalizedPath = imagePath.replace(/\\/g, '/').replace(/^src\//, '')
    return `${BASE_URL}/${normalizedPath}`
  }

  // Fetch categories list
  const fetchCategories = async () => {
    try {
      setCategoriesLoading(true)
      const token = getToken()

      const response = await fetch(`${MANAGE_API_URL}/categories/list`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.ok) {
        const data = await response.json()
        console.log('📚 Categories from API:', data)
        setCategories(data)
        setCurrentPage(1)
      } else {
        console.error('Failed to fetch categories')
      }
    } catch (err) {
      console.error('Error fetching categories:', err)
    } finally {
      setCategoriesLoading(false)
    }
  }

  // Update category
  const handleUpdateCategory = async (categoryId) => {
    // Validation
    if (!editFormData.name.trim()) {
      setError('Category name is required')
      return
    }

    if (editFormData.visibility === 'age') {
      if (!editFormData.minAge || !editFormData.maxAge) {
        setError('Both minimum and maximum age are required')
        return
      }
      if (parseInt(editFormData.minAge) >= parseInt(editFormData.maxAge)) {
        setError('Maximum age must be greater than minimum age')
        return
      }
    }

    try {
      setUpdateLoading(true)
      setError('')
      const token = getToken()

      // Create FormData for file upload
      const formDataToSend = new FormData()
      formDataToSend.append('name', editFormData.name.trim())
      formDataToSend.append('description', editFormData.description?.trim() || '')
      formDataToSend.append('visibility', editFormData.visibility)

      if (editFormData.visibility === 'age') {
        formDataToSend.append('minAge', parseInt(editFormData.minAge))
        formDataToSend.append('maxAge', parseInt(editFormData.maxAge))
      }

      formDataToSend.append('isActive', 'true')

      // Add image if selected (new image), or indicate removal if image was removed
      if (editFormData.image) {
        formDataToSend.append('image', editFormData.image)
      } else if (imageRemovedInEdit) {
        // Explicitly mark image for removal by sending empty string
        formDataToSend.append('image', '')
      }

      console.log('🔄 Updating category:', categoryId)
      
      const response = await fetch(`${MANAGE_API_URL}/categories/update/${categoryId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
          // Don't set Content-Type, browser will set it with boundary for FormData
        },
        body: formDataToSend
      })

      const responseData = await response.json()
      console.log('📥 Update response:', responseData)

      if (response.ok) {
        setSuccess(true)
        setEditModal(false)
        setEditingCategory(null)
        setEditImagePreview(null)
        
        // Refresh the list immediately
        await fetchCategories()

        setTimeout(() => setSuccess(false), 3000)
      } else {
        setError(responseData.message || 'Failed to update category')
        console.error('❌ Update failed:', responseData)
      }
    } catch (err) {
      console.error('❌ Error updating category:', err)
      setError('Network error. Please try again.')
    } finally {
      setUpdateLoading(false)
    }
  }

  // Delete category
  const handleDeleteCategory = async (categoryId) => {
    try {
      const token = getToken()

      const response = await fetch(`${MANAGE_API_URL}/categories/delete/${categoryId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.ok) {
        setSuccess(true)
        setDeleteConfirm(null)
        fetchCategories() // Refresh the list

        setTimeout(() => setSuccess(false), 3000)
      } else {
        const errorData = await response.json()
        setError(errorData.message || 'Failed to delete category')
      }
    } catch (err) {
      console.error('Error deleting category:', err)
      setError('Network error. Please try again.')
    }
  }

  // Open edit modal
  const openEditModal = (category) => {
    console.log('📝 Opening edit modal with category:', category)

    // Clear any previous errors
    setError('')
    setImageRemovedInEdit(false)

    setEditingCategory(category)
    setEditFormData({
      name: category.name || '',
      description: category.description || '',
      visibility: category.visibility || 'age',
      minAge: category.minAge || '',
      maxAge: category.maxAge || '',
      image: null
    })
    
    // Set existing image preview if available
    if (category.image) {
      setEditImagePreview(getImageUrl(category.image))
    } else {
      setEditImagePreview(null)
    }
    
    setEditModal(true)
  }

  // Copy category
  const handleCopyCategory = async (category) => {
    try {
      setLoading(true)
      setError('')
      const token = getToken()

      const formDataToSend = new FormData()
      formDataToSend.append('name', `${category.name} (Copy ${Date.now()})`)
      formDataToSend.append('description', category.description || '')
      formDataToSend.append('visibility', category.visibility || 'age')
      if ((category.visibility || 'age') === 'age') {
        formDataToSend.append('minAge', category.minAge)
        formDataToSend.append('maxAge', category.maxAge)
      }

      if (category.allowedClasses?.length) {
        category.allowedClasses.forEach(cls => formDataToSend.append('allowedClasses', cls))
      }
      formDataToSend.append('isActive', 'true')

      const response = await fetch(`${CREATE_API_URL}/categories/create`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formDataToSend
      })

      if (response.ok) {
        setSuccess(true)
        fetchCategories()
        setTimeout(() => setSuccess(false), 3000)
      } else {
        const errorData = await response.json()
        setError(errorData.message || 'Failed to copy category')
      }
    } catch (err) {
      console.error('Error copying category:', err)
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCategories()
  }, [])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name.includes('Age') ? parseInt(value) || '' : value
    }))

    // Clear any previous error when user starts typing
    if (error) setError('')
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setFormData(prev => ({ ...prev, image: file }))
      // Create preview URL
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const validateForm = () => {
    if (!formData.name.trim()) {
      setError('Category name is required')
      return false
    }

    if (formData.visibility === 'age') {
      if (!formData.minAge || !formData.maxAge) {
        setError('Both minimum and maximum age are required')
        return false
      }
      if (parseInt(formData.minAge) >= parseInt(formData.maxAge)) {
        setError('Maximum age must be greater than minimum age')
        return false
      }
    }

    return true
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setLoading(true)
    setError('')

    try {
      const token = getToken()

      // Create FormData for file upload
      const formDataToSend = new FormData()
      formDataToSend.append('name', formData.name)
      formDataToSend.append('description', formData.description || '')
      formDataToSend.append('visibility', formData.visibility)

      if (formData.visibility === 'age') {
        formDataToSend.append('minAge', parseInt(formData.minAge))
        formDataToSend.append('maxAge', parseInt(formData.maxAge))
      }

      formDataToSend.append('isActive', 'true')

      // Add image if selected
      if (formData.image) {
        formDataToSend.append('image', formData.image)
      }

      const response = await fetch(`${CREATE_API_URL}/categories/create`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
          // Don't set Content-Type, browser will set it with boundary for FormData
        },
        body: formDataToSend
      })

      if (response.ok) {
        setSuccess(true)

        // Reset form
        setFormData({
          name: '',
          description: '',
          visibility: 'age',
          minAge: '',
          maxAge: '',
          image: null
        })
        setImagePreview(null)

        // Refresh categories list
        fetchCategories()

        // Hide success message after 3 seconds
        setTimeout(() => {
          setSuccess(false)
        }, 3000)
      } else {
        const errorData = await response.json()
        setError(errorData.message || 'Failed to create category')
      }
    } catch (err) {
      console.error('Error creating category:', err)
      setError('Network error. Please check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <button
          onClick={() => navigate('/categories')}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Create Category</h1>
          <p className="text-gray-600">Add a new category for organizing quizzes and exams</p>
        </div>
      </div>

      {/* Success Modal Popup */}
      {success && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-sm w-full mx-4 shadow-lg animate-in">
            <div className="flex flex-col items-center text-center">
              <div className="bg-green-100 rounded-full p-3 mb-4">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">Success!</h2>
              <p className="text-gray-600 mb-6">Category created successfully. Redirecting to categories page...</p>
              <button
                onClick={() => setSuccess(false)}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error</h3>
              <p className="mt-1 text-sm text-red-700">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Form */}
      <div className="bg-white rounded-xl p-6 card-shadow">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Category Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category Name *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="Enter category name (e.g., Mathematics, Science, Banking)"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Enter category description (optional)"
              rows="3"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none"
            />
          </div>

          {/* Image Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category Image
            </label>
            <div className="flex items-center space-x-4">
              <div className="flex-1">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
              </div>
              {imagePreview && (
                <div className="relative w-20 h-20 rounded-lg overflow-hidden border-2 border-gray-200">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setFormData(prev => ({ ...prev, image: null }))
                      setImagePreview(null)
                    }}
                    className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
            <p className="text-xs text-gray-500 mt-1">Upload an image for this category (JPG, PNG, GIF)</p>
          </div>

          {/* Visibility */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Visibility *
            </label>
            <select
              name="visibility"
              value={formData.visibility}
              onChange={handleInputChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            >
              <option value="age">Age Based</option>
              <option value="other">Other</option>
            </select>
            <p className="text-xs text-gray-500 mt-1">
              {formData.visibility === 'age' ? 'Students will be filtered by age range' : 'No age-based filtering applied'}
            </p>
          </div>

          {/* Age Range - only when visibility is age */}
          {formData.visibility === 'age' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Minimum Age *
              </label>
              <input
                type="number"
                name="minAge"
                value={formData.minAge}
                onChange={handleInputChange}
                placeholder="e.g., 10"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Maximum Age *
              </label>
              <input
                type="number"
                name="maxAge"
                value={formData.maxAge}
                onChange={handleInputChange}
                placeholder="e.g., 18"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              />
            </div>
          </div>
          )}

          {/* Form Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-6">
            <button
              type="button"
              onClick={() => navigate('/categories')}
              className="flex-1 sm:flex-initial px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !formData.name}
              className="flex-1 sm:flex-initial px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
            >
              {loading ? (
                <>
                  <Loader className="w-4 h-4 animate-spin mr-2" />
                  Creating...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Create Category
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Info Card */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="text-sm font-medium text-blue-800 mb-2">Category Guidelines</h3>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• Choose descriptive names that clearly identify the subject area</li>
          <li>• Set appropriate age and class ranges for your target audience</li>
          <li>• Categories help organize quizzes and make them easier to find</li>
          <li>• Students will see categories when browsing for quizzes</li>
        </ul>
      </div>

      {/* Existing Categories */}
      <div className="bg-white rounded-xl p-6 card-shadow">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">Existing Categories</h2>
          <button
            onClick={fetchCategories}
            className="flex items-center px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </button>
        </div>

        {categoriesLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader className="w-6 h-6 animate-spin text-blue-600" />
            <span className="ml-3 text-gray-600">Loading categories...</span>
          </div>
        ) : categories.length === 0 ? (
          <div className="text-center py-8">
            <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-600">No categories found</p>
            <p className="text-sm text-gray-500">Create your first category above</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Image
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Description
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created At
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {categories.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((category) => (
                  <tr key={category._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      {category.image ? (
                        <img
                          src={getImageUrl(category.image)}
                          alt={category.name}
                          className="w-12 h-12 rounded-lg object-cover border border-gray-200"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center border border-gray-200">
                          <Camera className="w-6 h-6 text-gray-400" />
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-gray-900">{category.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-gray-600">{category.description || 'No description'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {new Date(category.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => handleCopyCategory(category)}
                        className="text-green-600 hover:text-green-900 mr-4"
                        title="Copy category"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => openEditModal(category)}
                        className="text-blue-600 hover:text-blue-900 mr-4"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(category)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination */}
            {categories.length > itemsPerPage && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 mt-2">
                <p className="text-sm text-gray-600">
                  Showing {(currentPage - 1) * itemsPerPage + 1}–{Math.min(currentPage * itemsPerPage, categories.length)} of {categories.length}
                </p>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  {Array.from({ length: Math.ceil(categories.length / itemsPerPage) }, (_, i) => i + 1).map(page => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`px-3 py-1 text-sm border rounded-lg ${currentPage === page ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-300 hover:bg-gray-50'}`}
                    >
                      {page}
                    </button>
                  ))}
                  <button
                    onClick={() => setCurrentPage(p => Math.min(p + 1, Math.ceil(categories.length / itemsPerPage)))}
                    disabled={currentPage === Math.ceil(categories.length / itemsPerPage)}
                    className="px-3 py-1 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {editModal && editingCategory && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 sticky top-0 bg-white">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-gray-900">Edit Category</h3>
                <button
                  onClick={() => { 
                    setEditModal(false)
                    setEditingCategory(null)
                    setEditImagePreview(null)
                    setImageRemovedInEdit(false)
                    setError('')
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4">
              {/* Error Message in Modal */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <div className="flex items-center">
                    <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
                    <p className="ml-2 text-sm text-red-700">{error}</p>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category Name *
                </label>
                <input
                  type="text"
                  value={editFormData.name}
                  onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={editFormData.description}
                  onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="Enter category description (optional)"
                />
              </div>

              {/* Image Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category Image
                </label>
                <div className="flex items-center space-x-4">
                  <div className="flex-1">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files[0]
                        if (file) {
                          setEditFormData({ ...editFormData, image: file })
                          // Create preview URL
                          const reader = new FileReader()
                          reader.onloadend = () => {
                            setEditImagePreview(reader.result)
                          }
                          reader.readAsDataURL(file)
                        }
                      }}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    />
                  </div>
                  {editImagePreview && (
                    <div className="relative w-20 h-20 rounded-lg overflow-hidden border-2 border-gray-200">
                      <img
                        src={editImagePreview}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setEditFormData({ ...editFormData, image: null })
                          setEditImagePreview(null)
                          setImageRemovedInEdit(true)
                        }}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {editingCategory?.image ? 'Upload a new image to replace the existing one' : 'Upload an image for this category'}
                </p>
              </div>

              {/* Visibility */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Type *
                </label>
                <select
                  value={editFormData.visibility}
                  onChange={(e) => setEditFormData({ ...editFormData, visibility: e.target.value, minAge: '', maxAge: '' })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                >
                  <option value="age">Age Based</option>
                  <option value="other">Other</option>
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  {editFormData.visibility === 'age' ? 'Students will be filtered by age range' : 'No age-based filtering applied'}
                </p>
              </div>

              {/* Age Range */}
              {editFormData.visibility === 'age' && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Minimum Age *
                  </label>
                  <input
                    type="number"
                    value={editFormData.minAge}
                    onChange={(e) => setEditFormData({ ...editFormData, minAge: parseInt(e.target.value) || '' })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Maximum Age *
                  </label>
                  <input
                    type="number"
                    value={editFormData.maxAge}
                    onChange={(e) => setEditFormData({ ...editFormData, maxAge: parseInt(e.target.value) || '' })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                </div>
              </div>
              )}

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => { 
                    setEditModal(false)
                    setEditingCategory(null)
                    setEditImagePreview(null)
                    setError('')
                  }}
                  disabled={updateLoading}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleUpdateCategory(editingCategory._id)}
                  disabled={!editFormData.name.trim() || updateLoading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
                >
                  {updateLoading ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin mr-2" />
                      Updating...
                    </>
                  ) : (
                    'Update Category'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center mb-4">
                <AlertCircle className="w-6 h-6 text-red-600 mr-3" />
                <h3 className="text-lg font-semibold text-gray-900">Delete Category</h3>
              </div>

              <p className="text-gray-600 mb-6">
                Are you sure you want to delete the category "<strong>{deleteConfirm.name}</strong>"?
                This action cannot be undone.
              </p>

              <div className="flex space-x-3">
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDeleteCategory(deleteConfirm._id)}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Delete Category
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CreateCategory