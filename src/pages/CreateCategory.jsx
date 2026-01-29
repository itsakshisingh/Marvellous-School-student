import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CheckCircle,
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

const CreateCategory = () => {
  const navigate = useNavigate()
  const { user } = useAuth()

  const [formData, setFormData] = useState({
    name: '',
    minAge: '',
    maxAge: '',
    minClass: '',
    maxClass: ''
  })
  const [categories, setCategories] = useState([])
  const [editingCategory, setEditingCategory] = useState(null)
  const [editFormData, setEditFormData] = useState({
    name: '',
    description: '',
    minAge: '',
    maxAge: '',
    minClass: '',
    maxClass: ''
  })
  const [loading, setLoading] = useState(false)
  const [categoriesLoading, setCategoriesLoading] = useState(true)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const [editModal, setEditModal] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(null)

  // API base URLs
  const CREATE_API_URL = 'https://a2.onetradebot.com/api'
  const MANAGE_API_URL = 'https://a2.onetradebot.com/api'

  // Get token from localStorage
  const getToken = () => localStorage.getItem('accessToken')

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
    try {
      const token = getToken()

      const response = await fetch(`${MANAGE_API_URL}/categories/update/${categoryId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: editFormData.name,
          description: editFormData.description,
          minAge: editFormData.minAge,
          maxAge: editFormData.maxAge,
          minClass: editFormData.minClass,
          maxClass: editFormData.maxClass
        })
      })

      if (response.ok) {
        setSuccess(true)
        setEditModal(false)
        setEditingCategory(null)
        fetchCategories() // Refresh the list

        setTimeout(() => setSuccess(false), 3000)
      } else {
        const errorData = await response.json()
        setError(errorData.message || 'Failed to update category')
      }
    } catch (err) {
      console.error('Error updating category:', err)
      setError('Network error. Please try again.')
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

    // Extract min and max class from allowedClasses array
    let minClass = ''
    let maxClass = ''

    if (category.allowedClasses && category.allowedClasses.length > 0) {
      // Convert class strings to numbers (e.g., '1st' -> 1, '10th' -> 10)
      const classNumbers = category.allowedClasses.map(cls => parseInt(cls))
      minClass = Math.min(...classNumbers)
      maxClass = Math.max(...classNumbers)
    }

    setEditingCategory(category)
    setEditFormData({
      name: category.name || '',
      description: category.description || '',
      minAge: category.minAge || '',
      maxAge: category.maxAge || '',
      minClass: minClass,
      maxClass: maxClass
    })
    setEditModal(true)
  }

  useEffect(() => {
    fetchCategories()
  }, [])

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name.includes('Age') || name.includes('Class') ? parseInt(value) || '' : value
    }))

    // Clear any previous error when user starts typing
    if (error) setError('')
  }

  const validateForm = () => {
    if (!formData.name.trim()) {
      setError('Category name is required')
      return false
    }

    if (!formData.minAge || !formData.maxAge) {
      setError('Both minimum and maximum age are required')
      return false
    }

    if (!formData.minClass || !formData.maxClass) {
      setError('Both minimum and maximum class are required')
      return false
    }

    if (parseInt(formData.minAge) >= parseInt(formData.maxAge)) {
      setError('Maximum age must be greater than minimum age')
      return false
    }

    if (parseInt(formData.minClass) >= parseInt(formData.maxClass)) {
      setError('Maximum class must be greater than minimum class')
      return false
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

      const response = await fetch(`${CREATE_API_URL}/categories/create`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description,
          minAge: parseInt(formData.minAge),
          maxAge: parseInt(formData.maxAge),
          minClass: parseInt(formData.minClass),
          maxClass: parseInt(formData.maxClass)
        })
      })

      if (response.ok) {
        setSuccess(true)

        // Reset form
        setFormData({
          name: '',
          description: '',
          minAge: '',
          maxAge: '',
          minClass: '',
          maxClass: ''
        })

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

      {/* Success Message */}
      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <div className="ml-3">
              <h3 className="text-sm font-medium text-green-800">Success!</h3>
              <p className="mt-1 text-sm text-green-700">Category created successfully. Redirecting to categories page...</p>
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

          {/* Age Range */}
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
                min="3"
                max="30"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                required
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
                min="3"
                max="30"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                required
              />
            </div>
          </div>

          {/* Class Range */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Minimum Class *
              </label>
              <input
                type="number"
                name="minClass"
                value={formData.minClass}
                onChange={handleInputChange}
                placeholder="e.g., 6"
                min="1"
                max="12"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Maximum Class *
              </label>
              <input
                type="number"
                name="maxClass"
                value={formData.maxClass}
                onChange={handleInputChange}
                placeholder="e.g., 12"
                min="1"
                max="12"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                required
              />
            </div>
          </div>

          {/* Preview Card */}
          {formData.name && (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <h3 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
                <BookOpen className="w-4 h-4 mr-2" />
                Category Preview
              </h3>
              <div className="bg-white rounded-lg p-4 border">
                <h4 className="font-semibold text-gray-900">{formData.name}</h4>
                <div className="mt-2 space-y-1 text-sm text-gray-600">
                  <p>Age: {formData.minAge || '?'} - {formData.maxAge || '?'} years</p>
                  <p>Class: {formData.minClass || '?'} - {formData.maxClass || '?'}</p>
                </div>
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
                {categories.map((category) => (
                  <tr key={category._id} className="hover:bg-gray-50">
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
                  onClick={() => { setEditModal(false); setEditingCategory(null) }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4">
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

              {/* Age Range */}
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
                    min="3"
                    max="30"
                    required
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
                    min="3"
                    max="30"
                    required
                  />
                </div>
              </div>

              {/* Class Range */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Minimum Class *
                  </label>
                  <input
                    type="number"
                    value={editFormData.minClass}
                    onChange={(e) => setEditFormData({ ...editFormData, minClass: parseInt(e.target.value) || '' })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    min="1"
                    max="12"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Maximum Class *
                  </label>
                  <input
                    type="number"
                    value={editFormData.maxClass}
                    onChange={(e) => setEditFormData({ ...editFormData, maxClass: parseInt(e.target.value) || '' })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    min="1"
                    max="12"
                    required
                  />
                </div>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => { setEditModal(false); setEditingCategory(null) }}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleUpdateCategory(editingCategory._id)}
                  disabled={!editFormData.name.trim()}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Update Category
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