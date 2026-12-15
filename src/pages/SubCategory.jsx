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
import { API_BASE_URL } from '../config/api';

const SubCategory = () => {
  const navigate = useNavigate()
  const { user } = useAuth()

  // LocalStorage key for inactive subcategories
  const INACTIVE_STORAGE_KEY = 'marvellous_inactive_subcategories'

  const [formData, setFormData] = useState({
    category: '',
    name: '',
    type: 'other',
    batchValue: '',
    startAge: '',
    endAge: ''
  })
  const [categories, setCategories] = useState([])
  const [subcategories, setSubcategories] = useState([])
  const [subCurrentPage, setSubCurrentPage] = useState(1)
  const subItemsPerPage = 10
  const [editingSubcategory, setEditingSubcategory] = useState(null)
  const [editFormData, setEditFormData] = useState({
    name: '',
    type: '',
    category: '',
    startAge: '',
    endAge: '',
    batchValue: '',
    isActive: true
  })
  const [loading, setLoading] = useState(false)
  const [subcategoriesLoading, setSubcategoriesLoading] = useState(true)
  const [categoriesLoading, setCategoriesLoading] = useState(true)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const [editModal, setEditModal] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(null)

  // API URLs - using same pattern as CreateCategory
  const CREATE_API_URL = API_BASE_URL
  const MANAGE_API_URL = API_BASE_URL

  // Get token from localStorage
  const getToken = () => localStorage.getItem('accessToken')

  // Fetch categories for dropdown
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
        console.log('Categories fetched:', data)
        setCategories(data)
      } else {
        console.error('Failed to fetch categories:', response.status)
      }
    } catch (err) {
      console.error('Error fetching categories:', err)
    } finally {
      setCategoriesLoading(false)
    }
  }

  // Fetch subcategories by category
  const fetchSubcategories = async (categoryId) => {
    if (!categoryId) {
      console.log('❌ No categoryId provided to fetchSubcategories')
      setSubcategories([])
      return
    }

    try {
      setSubcategoriesLoading(true)
      const token = getToken()
      console.log('🔍 fetchSubcategories CALLED for category:', categoryId)

      // Include inactive subcategories for teacher/admin view
      const response = await fetch(`${MANAGE_API_URL}/sub-categories/by-category/${categoryId}?includeInactive=true`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      console.log('📊 Subcategories response status:', response.status)

      if (response.ok) {
        const data = await response.json()
        console.log('✅ Subcategories fetched from API:', data.length, 'items')
        
        // Merge with locally stored inactive subcategories
        const mergedData = mergeWithInactiveSubcategories(data, categoryId)
        console.log('📦 After merging with inactive:', mergedData.length, 'items')
        console.log('📦 isActive values:', mergedData.map(item => ({ name: item.name, isActive: item.isActive })))
        
        setSubcategories(mergedData)
        setSubCurrentPage(1)
      } else {
        const errorText = await response.text()
        console.error('❌ Failed to fetch subcategories:', response.status, errorText)
        setSubcategories([])
      }
    } catch (err) {
      console.error('❌ Error fetching subcategories:', err)
      setSubcategories([])
    } finally {
      setSubcategoriesLoading(false)
    }
  }

  // Get inactive subcategories from localStorage
  const getInactiveFromStorage = () => {
    try {
      const stored = localStorage.getItem(INACTIVE_STORAGE_KEY)
      return stored ? JSON.parse(stored) : {}
    } catch (e) {
      console.error('Error reading inactive storage:', e)
      return {}
    }
  }

  // Merge API response with locally stored inactive subcategories
  const mergeWithInactiveSubcategories = (apiData, categoryId = null) => {
    const apiIds = new Set(apiData.map(item => item._id))
    const inactiveItems = []
    const storedInactive = getInactiveFromStorage()
    
    // Get inactive items from localStorage
    Object.values(storedInactive).forEach((item) => {
      // If not already in API response and matches category (if specified)
      if (!apiIds.has(item._id)) {
        if (categoryId === null || item.category === categoryId) {
          inactiveItems.push(item)
        }
      }
    })
    
    console.log('📦 Found', inactiveItems.length, 'inactive items to merge')
    return [...apiData, ...inactiveItems]
  }

  // Store inactive subcategory in localStorage
  const storeInactiveSubcategory = (subcategory) => {
    console.log('💾 Storing inactive subcategory in localStorage:', subcategory.name)
    const stored = getInactiveFromStorage()
    stored[subcategory._id] = { ...subcategory, isActive: false }
    localStorage.setItem(INACTIVE_STORAGE_KEY, JSON.stringify(stored))
  }

  // Remove from inactive storage when activated
  const removeFromInactiveStorage = (subcategoryId) => {
    console.log('🗑️ Removing from inactive storage:', subcategoryId)
    const stored = getInactiveFromStorage()
    delete stored[subcategoryId]
    localStorage.setItem(INACTIVE_STORAGE_KEY, JSON.stringify(stored))
  }

  // Fetch all subcategories
  const fetchAllSubcategories = async () => {
    try {
      setSubcategoriesLoading(true)
      const token = getToken()
      console.log('🔍 fetchAllSubcategories CALLED')

      // Include inactive subcategories for teacher/admin view
      const response = await fetch(`${MANAGE_API_URL}/sub-categories?includeInactive=true`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      console.log('📊 All subcategories response status:', response.status)

      if (response.ok) {
        const data = await response.json()
        console.log('✅ All subcategories fetched from API:', data.length, 'items')
        
        // Merge with locally stored inactive subcategories
        const mergedData = mergeWithInactiveSubcategories(data, null)
        console.log('📦 After merging with inactive:', mergedData.length, 'items')
        console.log('📦 isActive values:', mergedData.map(item => ({ name: item.name, isActive: item.isActive })))
        
        setSubcategories(mergedData)
      } else {
        const errorText = await response.text()
        console.error('❌ Failed to fetch all subcategories:', response.status, errorText)
        setSubcategories([])
      }
    } catch (err) {
      console.error('❌ Error fetching all subcategories:', err)
      setSubcategories([])
    } finally {
      setSubcategoriesLoading(false)
    }
  }

  // Create subcategory
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setLoading(true)
    setError('')

    try {
      const token = getToken()

      let payload = {
        category: formData.category,
        name: formData.name,
        type: formData.type
      }

      // Add type-specific fields
      if (formData.type === 'other') {
        payload.batchValue = formData.batchValue
      } else if (formData.type === 'age') {
        payload.startAge = parseInt(formData.startAge)
        payload.endAge = parseInt(formData.endAge)
      }

      const response = await fetch(`${MANAGE_API_URL}/sub-categories/create`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      })

      if (response.ok) {
        setSuccess(true)

        // Store category before resetting form for refresh
        const categoryId = formData.category

        // Reset form
        setFormData({
          category: '',
          name: '',
          type: 'other',
          batchValue: '',
          startAge: '',
          endAge: ''
        })

        // Refresh subcategories list using stored category
        if (categoryId) {
          fetchSubcategories(categoryId)
        }

        // Hide success message after 3 seconds
        setTimeout(() => {
          setSuccess(false)
        }, 3000)
      } else {
        const errorData = await response.json()
        setError(errorData.message || 'Failed to create subcategory')
      }
    } catch (err) {
      console.error('Error creating subcategory:', err)
      setError('Network error. Please check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  // Update subcategory
  const handleUpdateSubcategory = async (subcategoryId) => {
    try {
      const token = getToken()

      console.log('🔄 Updating subcategory:', subcategoryId)
      console.log('📦 Edit form data:', editFormData)
      console.log('📊 Original subcategory:', editingSubcategory)

      let response

      // If user selected Inactive in dropdown, use inactive endpoint
      if (editFormData.isActive === false) {
        // Use the specific inactive endpoint
        console.log('🔒 Using inactive endpoint - Making subcategory inactive')
        response = await fetch(`${MANAGE_API_URL}/sub-categories/inactive/${subcategoryId}`, {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        })
      } else {
        // Use regular update endpoint for active or other updates
        console.log('✅ Using update endpoint - Making subcategory active or updating fields')
        
        let payload = {
          name: editFormData.name,
          type: editFormData.type,
          category: editFormData.category,
          isActive: editFormData.isActive
        }

        // Add type-specific fields based on type
        if (editFormData.type === 'other') {
          payload.batchValue = editFormData.batchValue
        } else if (editFormData.type === 'age') {
          payload.startAge = parseInt(editFormData.startAge)
          payload.endAge = parseInt(editFormData.endAge)
        }

        console.log('📦 Update Payload:', payload)

        response = await fetch(`${MANAGE_API_URL}/sub-categories/update/${subcategoryId}`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        })
      }

      console.log('📊 Update response status:', response.status)

      if (response.ok) {
        const responseData = await response.json()
        console.log('✅ Subcategory update successful:', responseData)
        
        setEditModal(false)
        setEditingSubcategory(null)

        // Use the isActive value from editFormData
        const newIsActive = editFormData.isActive
        const targetId = subcategoryId

        // Store or remove from inactive storage based on new status
        if (newIsActive === false) {
          // Build the updated subcategory object for storage
          const updatedSubcategory = {
            _id: targetId,
            name: editFormData.name,
            type: editFormData.type,
            category: editFormData.category,
            batchValue: editFormData.batchValue,
            startAge: editFormData.startAge,
            endAge: editFormData.endAge,
            isActive: false
          }
          storeInactiveSubcategory(updatedSubcategory)
        } else {
          removeFromInactiveStorage(targetId)
        }
        
        console.log('📦 Target ID:', targetId)
        console.log('📦 Updating local state - new isActive:', newIsActive)
        
        // Create a completely new array with updated subcategory
        setSubcategories(prevSubcategories => {
          const newArray = []
          for (let i = 0; i < prevSubcategories.length; i++) {
            const sub = prevSubcategories[i]
            if (sub._id === targetId) {
              console.log('📦 ✅ Updating:', sub.name, 'isActive =>', newIsActive)
              newArray.push({
                _id: sub._id,
                name: editFormData.name,
                type: editFormData.type,
                category: editFormData.category,
                batchValue: editFormData.batchValue,
                startAge: editFormData.startAge,
                endAge: editFormData.endAge,
                createdAt: sub.createdAt,
                updatedAt: new Date().toISOString(),
                isActive: newIsActive
              })
            } else {
              newArray.push(sub)
            }
          }
          console.log('📦 New array length:', newArray.length)
          return newArray
        })

        setSuccess(true)
        setTimeout(() => setSuccess(false), 3000)
      } else {
        const errorData = await response.json()
        setError(errorData.message || 'Failed to update subcategory')
      }
    } catch (err) {
      console.error('Error updating subcategory:', err)
      setError('Network error. Please try again.')
    }
  }

  // Delete subcategory
  const handleDeleteSubcategory = async (subcategoryId) => {
    try {
      const token = getToken()

      const response = await fetch(`${MANAGE_API_URL}/sub-categories/delete/${subcategoryId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.ok) {
        setSuccess(true)
        setDeleteConfirm(null)

        // Refresh the appropriate list
        if (formData.category) {
          fetchSubcategories(formData.category)
        } else {
          fetchAllSubcategories()
        }

        setTimeout(() => setSuccess(false), 3000)
      } else {
        const errorData = await response.json()
        setError(errorData.message || 'Failed to delete subcategory')
      }
    } catch (err) {
      console.error('Error deleting subcategory:', err)
      setError('Network error. Please try again.')
    }
  }

  // Quick status toggle (Active/Inactive)
  const handleQuickStatusToggle = async (subcategory) => {
    try {
      const token = getToken()
      const isCurrentlyActive = subcategory.isActive !== false

      console.log('🔄 Toggling status for:', subcategory.name)
      console.log('📊 Current isActive value:', subcategory.isActive)
      console.log('📊 Current status:', isCurrentlyActive ? 'Active' : 'Inactive')
      console.log('🎯 Will change to:', isCurrentlyActive ? 'Inactive' : 'Active')

      let response

      if (isCurrentlyActive) {
        // Mark as inactive using the specific endpoint
        console.log('🔒 Using inactive endpoint')
        response = await fetch(`${MANAGE_API_URL}/sub-categories/inactive/${subcategory._id}`, {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        })
      } else {
        // Mark as active using the update endpoint
        console.log('✅ Using update endpoint to activate')
        const payload = {
          name: subcategory.name,
          type: subcategory.type,
          category: subcategory.category,
          isActive: true
        }

        // Add type-specific fields
        if (subcategory.type === 'other') {
          payload.batchValue = subcategory.batchValue
        } else if (subcategory.type === 'age') {
          payload.startAge = subcategory.startAge
          payload.endAge = subcategory.endAge
        }

        response = await fetch(`${MANAGE_API_URL}/sub-categories/update/${subcategory._id}`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        })
      }

      console.log('📊 Toggle response status:', response.status)

      if (response.ok) {
        const responseData = await response.json()
        console.log('✅ Status toggle successful:', responseData)
        
        // Calculate the new isActive value
        const newIsActive = !isCurrentlyActive
        const targetId = subcategory._id
        
        console.log('📦 Target ID:', targetId)
        console.log('📦 Changing isActive from', isCurrentlyActive, 'to', newIsActive)

        // Store or remove from inactive storage based on new status
        if (newIsActive === false) {
          storeInactiveSubcategory({ ...subcategory, isActive: false })
        } else {
          removeFromInactiveStorage(targetId)
        }
        
        // Create a completely new array with updated subcategory
        setSubcategories(prevSubcategories => {
          const newArray = []
          for (let i = 0; i < prevSubcategories.length; i++) {
            const sub = prevSubcategories[i]
            if (sub._id === targetId) {
              console.log('📦 ✅ Updating:', sub.name, 'isActive =>', newIsActive)
              newArray.push({
                _id: sub._id,
                name: sub.name,
                type: sub.type,
                category: sub.category,
                batchValue: sub.batchValue,
                startAge: sub.startAge,
                endAge: sub.endAge,
                createdAt: sub.createdAt,
                updatedAt: sub.updatedAt,
                isActive: newIsActive
              })
            } else {
              newArray.push(sub)
            }
          }
          console.log('📦 New array length:', newArray.length)
          console.log('📦 Updated items:', newArray.map(s => ({ name: s.name, isActive: s.isActive })))
          return newArray
        })
        
        setSuccess(true)
        setTimeout(() => setSuccess(false), 3000)
      } else {
        const errorData = await response.json()
        console.error('❌ Status toggle failed:', errorData)
        setError(errorData.message || 'Failed to update status')
      }
    } catch (err) {
      console.error('Error toggling status:', err)
      setError('Network error. Please try again.')
    }
  }

  // Open edit modal
  const openEditModal = (subcategory) => {
    console.log('📝 Opening edit modal with subcategory:', subcategory)
    console.log('📊 Subcategory isActive value:', subcategory.isActive, 'Type:', typeof subcategory.isActive)
    
    // Ensure isActive is a proper boolean
    const isActiveValue = subcategory.isActive === false ? false : true
    
    setEditingSubcategory(subcategory)
    setEditFormData({
      name: subcategory.name || '',
      type: subcategory.type || '',
      category: subcategory.category || '',
      startAge: subcategory.startAge || '',
      endAge: subcategory.endAge || '',
      batchValue: subcategory.batchValue || '',
      isActive: isActiveValue
    })
    console.log('📦 Edit form isActive set to:', isActiveValue)
    setEditModal(true)
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))

    // Fetch subcategories when category is selected
    if (name === 'category' && value) {
      fetchSubcategories(value)
    }

    // Clear any previous error when user starts typing
    if (error) setError('')
  }

  const validateForm = () => {
    if (!formData.category) {
      setError('Please select a category')
      return false
    }

    if (!formData.name.trim()) {
      setError('Subcategory name is required')
      return false
    }

    if (formData.type === 'other' && !formData.batchValue.trim()) {
      setError('Batch value is required for batch type')
      return false
    }

    if (formData.type === 'age') {
      if (!formData.startAge || !formData.endAge) {
        setError('Start and end age are required for age type')
        return false
      }

      if (parseInt(formData.startAge) >= parseInt(formData.endAge)) {
        setError('End age must be greater than start age')
        return false
      }
    }

    return true
  }

  const getCategoryName = (categoryId) => {
    const category = categories.find(cat => cat._id === categoryId)
    return category ? category.name : 'Unknown'
  }

  useEffect(() => {
    fetchCategories()
    fetchAllSubcategories() // Fetch all subcategories initially
  }, [])

  // Debug: Log whenever subcategories state changes
  useEffect(() => {
    console.log('🔴🔴🔴 SUBCATEGORIES STATE CHANGED 🔴🔴🔴')
    console.log('📦 Count:', subcategories.length)
    console.log('📦 Items:', subcategories.map(s => ({ name: s.name, isActive: s.isActive })))
  }, [subcategories])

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
          <h1 className="text-2xl font-bold text-gray-900">Sub Categories</h1>
          <p className="text-gray-600">Create and manage sub categories for organizing content</p>
        </div>
      </div>

      {/* Success Message */}
      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <div className="ml-3">
              <h3 className="text-sm font-medium text-green-800">Success!</h3>
              <p className="mt-1 text-sm text-green-700">Operation completed successfully.</p>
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

      {/* Create Form */}
      <div className="bg-white rounded-xl p-6 card-shadow">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Create New Sub Category</h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Category Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Parent Category *
            </label>
            {categoriesLoading ? (
              <div className="flex items-center px-4 py-3 border border-gray-300 rounded-lg">
                <Loader className="w-4 h-4 animate-spin mr-2" />
                <span className="text-gray-500">Loading categories...</span>
              </div>
            ) : (
              <select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                required
              >
                <option value="">Select a category</option>
                {categories.map(category => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Subcategory Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sub Category Name *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="Enter subcategory name"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              required
            />
          </div>

          {/* Type Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Type *
            </label>
            <select
              name="type"
              value={formData.type}
              onChange={handleInputChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              required
            >
              <option value="other">Other</option>
              <option value="age">Age Group</option>
            </select>
          </div>

          {/* Conditional Fields based on Type */}
          {formData.type === 'other' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Batch Value *
              </label>
              <input
                type="text"
                name="batchValue"
                value={formData.batchValue}
                onChange={handleInputChange}
                placeholder="Enter batch value (e.g., A, B, Morning, Evening)"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                required
              />
            </div>
          )}

          {formData.type === 'age' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Start Age *
                </label>
                <input
                  type="number"
                  name="startAge"
                  value={formData.startAge}
                  onChange={handleInputChange}
                  placeholder="e.g., 10"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  End Age *
                </label>
                <input
                  type="number"
                  name="endAge"
                  value={formData.endAge}
                  onChange={handleInputChange}
                  placeholder="e.g., 15"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                  required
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
              disabled={loading || !formData.category || !formData.name}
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
                  Create Sub Category
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Existing Subcategories */}
      <div className="bg-white rounded-xl p-6 card-shadow">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">Existing Sub Categories</h2>
          <button
            onClick={() => {
              if (formData.category) {
                fetchSubcategories(formData.category)
              } else {
                fetchAllSubcategories()
              }
            }}
            className="flex items-center px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </button>
        </div>

        {subcategoriesLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader className="w-6 h-6 animate-spin text-blue-600" />
            <span className="ml-3 text-gray-600">Loading subcategories...</span>
          </div>
        ) : subcategories.length === 0 ? (
          <div className="text-center py-8">
            <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-600">No subcategories found</p>
            <p className="text-sm text-gray-500">Create your first subcategory above</p>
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
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Value
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created At
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {subcategories.slice((subCurrentPage - 1) * subItemsPerPage, subCurrentPage * subItemsPerPage).map((subcategory) => (
                  <tr key={subcategory._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-gray-900">{subcategory.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-gray-600">{getCategoryName(subcategory.category)}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${subcategory.type === 'other' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                        }`}>
                        {subcategory.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {subcategory.type === 'other' ?
                        subcategory.batchValue :
                        `${subcategory.startAge}-${subcategory.endAge} years`
                      }
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {new Date(subcategory.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        subcategory.isActive === false
                          ? 'bg-red-100 text-red-800'
                          : 'bg-green-100 text-green-800'
                      }`}>
                        {subcategory.isActive === false ? 'Inactive' : 'Active'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => handleQuickStatusToggle(subcategory)}
                        className={`mr-3 px-2 py-1 rounded text-xs font-medium transition-colors ${
                          subcategory.isActive === false
                            ? 'bg-green-100 text-green-700 hover:bg-green-200'
                            : 'bg-red-100 text-red-700 hover:bg-red-200'
                        }`}
                        title={subcategory.isActive === false ? 'Mark as Active' : 'Mark as Inactive'}
                      >
                        {subcategory.isActive === false ? 'Active' : 'Inactive'}
                      </button>
                      <button
                        onClick={() => openEditModal(subcategory)}
                        className="text-blue-600 hover:text-blue-900 mr-4"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(subcategory)}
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
            {subcategories.length > subItemsPerPage && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 mt-2">
                <p className="text-sm text-gray-600">
                  Showing {(subCurrentPage - 1) * subItemsPerPage + 1}–{Math.min(subCurrentPage * subItemsPerPage, subcategories.length)} of {subcategories.length}
                </p>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setSubCurrentPage(p => Math.max(p - 1, 1))}
                    disabled={subCurrentPage === 1}
                    className="px-3 py-1 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  {Array.from({ length: Math.ceil(subcategories.length / subItemsPerPage) }, (_, i) => i + 1).map(page => (
                    <button
                      key={page}
                      onClick={() => setSubCurrentPage(page)}
                      className={`px-3 py-1 text-sm border rounded-lg ${subCurrentPage === page ? 'bg-blue-600 text-white border-blue-600' : 'border-gray-300 hover:bg-gray-50'}`}
                    >
                      {page}
                    </button>
                  ))}
                  <button
                    onClick={() => setSubCurrentPage(p => Math.min(p + 1, Math.ceil(subcategories.length / subItemsPerPage)))}
                    disabled={subCurrentPage === Math.ceil(subcategories.length / subItemsPerPage)}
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
      {editModal && editingSubcategory && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 sticky top-0 bg-white">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-gray-900">Edit Sub Category</h3>
                <button
                  onClick={() => { setEditModal(false); setEditingSubcategory(null) }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4">
              {/* Category Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Parent Category *
                </label>
                <select
                  value={editFormData.category}
                  onChange={(e) => setEditFormData({ ...editFormData, category: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  required
                >
                  <option value="">Select a category</option>
                  {categories.map(category => (
                    <option key={category._id} value={category._id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Sub Category Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Sub Category Name *
                </label>
                <input
                  type="text"
                  value={editFormData.name}
                  onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  required
                />
              </div>

              {/* Type Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Type *
                </label>
                <select
                  value={editFormData.type}
                  onChange={(e) => setEditFormData({ ...editFormData, type: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  required
                >
                  <option value="">Select type</option>
                  <option value="other">Other</option>
                  <option value="age">Age Group</option>
                </select>
              </div>

              {/* Conditional Fields based on Type */}
              {editFormData.type === 'other' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Batch Value *
                  </label>
                  <input
                    type="text"
                    value={editFormData.batchValue}
                    onChange={(e) => setEditFormData({ ...editFormData, batchValue: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    placeholder="Enter batch value (e.g., A, B, Morning, Evening)"
                    required
                  />
                </div>
              )}

              {editFormData.type === 'age' && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Start Age *
                    </label>
                    <input
                      type="number"
                      value={editFormData.startAge}
                      onChange={(e) => setEditFormData({ ...editFormData, startAge: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      End Age *
                    </label>
                    <input
                      type="number"
                      value={editFormData.endAge}
                      onChange={(e) => setEditFormData({ ...editFormData, endAge: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      required
                    />
                  </div>
                </div>
              )}

              {/* Active Status */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <select
                  value={editFormData.isActive === false ? 'false' : 'true'}
                  onChange={(e) => {
                    const newValue = e.target.value === 'true'
                    console.log('📝 Status dropdown changed to:', e.target.value, '=> boolean:', newValue)
                    setEditFormData({ ...editFormData, isActive: newValue })
                  }}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                >
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => { setEditModal(false); setEditingSubcategory(null) }}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleUpdateSubcategory(editingSubcategory._id)}
                  disabled={!editFormData.name.trim() || !editFormData.category || !editFormData.type}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Update Sub Category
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
                <h3 className="text-lg font-semibold text-gray-900">Delete Sub Category</h3>
              </div>

              <p className="text-gray-600 mb-6">
                Are you sure you want to delete the subcategory "<strong>{deleteConfirm.name}</strong>"?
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
                  onClick={() => handleDeleteSubcategory(deleteConfirm._id)}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default SubCategory
