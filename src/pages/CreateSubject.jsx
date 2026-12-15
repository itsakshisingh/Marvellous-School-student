import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CheckCircle,
  Edit3,
  Loader,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  X
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { API_BASE_URL } from '../config/api';

const CreateSubject = () => {
  const navigate = useNavigate()
  const { user } = useAuth()

  const [formData, setFormData] = useState({
    name: '',
    category: '',
    subCategory: '',
    description: ''
  })
  const [categories, setCategories] = useState([])
  const [subcategories, setSubcategories] = useState([])
  const [allSubcategories, setAllSubcategories] = useState([])
  const [subjects, setSubjects] = useState([])
  const [allSubjects, setAllSubjects] = useState([])
  const [editingSubject, setEditingSubject] = useState(null)
  const [editFormData, setEditFormData] = useState({
    name: '',
    category: '',
    subCategory: '',
    description: ''
  })
  const [editSubcategories, setEditSubcategories] = useState([])
  const [editSubcategoriesLoading, setEditSubcategoriesLoading] = useState(false)
  const [loading, setLoading] = useState(false)
  const [subjectsLoading, setSubjectsLoading] = useState(false)
  const [allSubjectsLoading, setAllSubjectsLoading] = useState(false)
  const [categoriesLoading, setCategoriesLoading] = useState(true)
  const [subcategoriesLoading, setSubcategoriesLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const [editModal, setEditModal] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [viewAllSubjects, setViewAllSubjects] = useState(false)

  // API URLs

  // Get token from localStorage
  const getToken = () => localStorage.getItem('accessToken')

  // Fetch categories for dropdown
  const fetchCategories = async () => {
    try {
      setCategoriesLoading(true)
      const token = getToken()

      const response = await fetch(`${API_BASE_URL}/categories/list`, {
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

  // Fetch subcategories based on selected category
  const fetchSubcategories = async (categoryId) => {
    if (!categoryId) {
      setSubcategories([])
      return
    }

    try {
      setSubcategoriesLoading(true)
      const token = getToken()

      console.log('🔍 Fetching subcategories for category:', categoryId)
      const response = await fetch(`${API_BASE_URL}/sub-categories/by-category/${categoryId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      console.log('📊 Subcategories response status:', response.status)

      if (response.ok) {
        const data = await response.json()
        console.log('✅ Subcategories loaded:', data.length, 'items')
        console.log('📦 Subcategories data:', data)
        setSubcategories(data)

        // Add to allSubcategories (merge without duplicates)
        setAllSubcategories(prev => {
          const existingIds = prev.map(s => s._id)
          const newSubcats = data.filter(s => !existingIds.includes(s._id))
          return [...prev, ...newSubcats]
        })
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

  // Fetch all subjects (without filtering)
  const fetchAllSubjects = async () => {
    try {
      setAllSubjectsLoading(true)
      const token = getToken()

      const response = await fetch(`${API_BASE_URL}/subjects/all`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.ok) {
        const data = await response.json()
        setAllSubjects(data)

        // Fetch subcategories for all unique categories found in subjects
        const uniqueCategoryIds = [...new Set(data.map(subject =>
          subject.category && typeof subject.category === 'object' ? subject.category._id : subject.category
        ).filter(Boolean))]

        // Fetch subcategories for each unique category
        for (const categoryId of uniqueCategoryIds) {
          try {
            const subCatResponse = await fetch(`${API_BASE_URL}/sub-categories/by-category/${categoryId}`, {
              headers: {
                'Authorization': `Bearer ${token}`
              }
            })
            if (subCatResponse.ok) {
              const subCatData = await subCatResponse.json()
              setAllSubcategories(prev => {
                const existingIds = prev.map(s => s._id)
                const newSubcats = subCatData.filter(s => !existingIds.includes(s._id))
                return [...prev, ...newSubcats]
              })
            }
          } catch (err) {
            console.error('Error fetching subcategories for category:', categoryId, err)
          }
        }
      } else {
        console.error('Failed to fetch all subjects')
        setAllSubjects([])
      }
    } catch (err) {
      console.error('Error fetching all subjects:', err)
      setAllSubjects([])
    } finally {
      setAllSubjectsLoading(false)
    }
  }

  // Fetch subjects by category and subcategory
  const fetchSubjects = async (categoryId, subCategoryId) => {
    if (!categoryId || !subCategoryId) return

    try {
      setSubjectsLoading(true)
      const token = getToken()

      const response = await fetch(`${API_BASE_URL}/subjects/by-category-sub/${categoryId}/${subCategoryId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.ok) {
        const data = await response.json()
        setSubjects(data)
      } else {
        console.error('Failed to fetch subjects')
        setSubjects([])
      }
    } catch (err) {
      console.error('Error fetching subjects:', err)
      setSubjects([])
    } finally {
      setSubjectsLoading(false)
    }
  }

  // Create subject
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setLoading(true)
    setError('')

    try {
      const token = getToken()

      const payload = {
        name: formData.name,
        category: formData.category,
        subCategory: formData.subCategory,
        description: formData.description
      }

      const response = await fetch(`${API_BASE_URL}/subjects/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      })

      if (response.ok) {
        setSuccess(true)
        setFormData({
          name: '',
          category: '',
          subCategory: '',
          description: ''
        })
        setSubcategories([])

        // Refresh subjects list if category and subcategory are still selected
        if (formData.category && formData.subCategory) {
          fetchSubjects(formData.category, formData.subCategory)
        }

        // Refresh all subjects if viewing all subjects
        if (viewAllSubjects) {
          fetchAllSubjects()
        }

        setTimeout(() => setSuccess(false), 3000)
      } else {
        const errorData = await response.json()
        setError(errorData.message || 'Failed to create subject')
      }
    } catch (err) {
      setError('Network error occurred')
      console.error('Error creating subject:', err)
    } finally {
      setLoading(false)
    }
  }

  // Fetch subcategories for edit modal
  const fetchEditSubcategories = async (categoryId) => {
    if (!categoryId) {
      setEditSubcategories([])
      return
    }

    try {
      setEditSubcategoriesLoading(true)
      const token = getToken()

      const response = await fetch(`${API_BASE_URL}/sub-categories/by-category/${categoryId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.ok) {
        const data = await response.json()
        setEditSubcategories(data)

        // Add to allSubcategories (merge without duplicates)
        setAllSubcategories(prev => {
          const existingIds = prev.map(s => s._id)
          const newSubcats = data.filter(s => !existingIds.includes(s._id))
          return [...prev, ...newSubcats]
        })
      } else {
        setEditSubcategories([])
      }
    } catch (err) {
      console.error('Error fetching edit subcategories:', err)
      setEditSubcategories([])
    } finally {
      setEditSubcategoriesLoading(false)
    }
  }

  // Update subject
  const handleUpdateSubject = async (subjectId) => {
    if (!editFormData.name.trim()) {
      setError('Subject name is required')
      return
    }
    if (!editFormData.category) {
      setError('Please select a category')
      return
    }
    if (!editFormData.subCategory) {
      setError('Please select a subcategory')
      return
    }

    try {
      setLoading(true)
      const token = getToken()

      const payload = {
        name: editFormData.name,
        category: editFormData.category,
        subCategory: editFormData.subCategory,
        description: editFormData.description
      }

      const response = await fetch(`${API_BASE_URL}/subjects/update/${subjectId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      })

      if (response.ok) {
        setEditModal(false)
        setEditingSubject(null)

        // Refresh subjects list
        if (formData.category && formData.subCategory) {
          fetchSubjects(formData.category, formData.subCategory)
        }

        // Refresh all subjects if viewing all subjects
        if (viewAllSubjects) {
          fetchAllSubjects()
        }
      } else {
        const errorData = await response.json()
        setError(errorData.message || 'Failed to update subject')
      }
    } catch (err) {
      setError('Network error occurred')
      console.error('Error updating subject:', err)
    } finally {
      setLoading(false)
    }
  }

  // Delete subject
  const handleDeleteSubject = async (subjectId) => {
    try {
      setLoading(true)
      const token = getToken()

      const response = await fetch(`${API_BASE_URL}/subjects/delete/${subjectId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.ok) {
        setDeleteConfirm(null)

        // Refresh subjects list
        if (formData.category && formData.subCategory) {
          fetchSubjects(formData.category, formData.subCategory)
        }

        // Refresh all subjects if viewing all subjects
        if (viewAllSubjects) {
          fetchAllSubjects()
        }
      } else {
        const errorData = await response.json()
        setError(errorData.message || 'Failed to delete subject')
      }
    } catch (err) {
      setError('Network error occurred')
      console.error('Error deleting subject:', err)
    } finally {
      setLoading(false)
    }
  }

  // Helper function to get category name
  const getCategoryName = (categoryId) => {
    if (typeof categoryId === 'object' && categoryId?.name) {
      return categoryId.name
    }
    const category = categories.find(cat => cat._id === categoryId)
    return category?.name || 'Unknown'
  }

  // Helper function to get subcategory name
  const getSubCategoryName = (subCategoryId) => {
    if (typeof subCategoryId === 'object' && subCategoryId?.name) {
      return subCategoryId.name
    }
    // Check in subcategories array first
    const subCat = subcategories.find(sub => sub._id === subCategoryId)
    if (subCat) return subCat.name

    // Check in editSubcategories array
    const editSubCat = editSubcategories.find(sub => sub._id === subCategoryId)
    if (editSubCat) return editSubCat.name

    // Check in allSubcategories array
    const allSubCat = allSubcategories.find(sub => sub._id === subCategoryId)
    if (allSubCat) return allSubCat.name

    return 'Unknown'
  }

  // Form validation
  const validateForm = () => {
    if (!formData.name.trim()) {
      setError('Subject name is required')
      return false
    }
    if (!formData.category) {
      setError('Please select a category')
      return false
    }
    if (!formData.subCategory) {
      setError('Please select a subcategory')
      return false
    }
    return true
  }

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))

    // Clear subcategories when category changes
    if (name === 'category') {
      setFormData(prev => ({
        ...prev,
        subCategory: ''
      }))
      setSubjects([])
      if (value) {
        fetchSubcategories(value)
      } else {
        setSubcategories([])
      }
    }

    // Fetch subjects when both category and subcategory are selected
    if (name === 'subCategory' && value && formData.category) {
      fetchSubjects(formData.category, value)
    }
  }

  // Handle edit form changes
  const handleEditInputChange = (e) => {
    const { name, value } = e.target
    setEditFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  // Open edit modal
  const openEditModal = async (subject) => {
    setEditingSubject(subject)
    const categoryId = subject.category?._id || subject.category || ''
    const subCategoryId = subject.subCategory?._id || subject.subCategory || ''

    setEditFormData({
      name: subject.name,
      category: categoryId,
      subCategory: subCategoryId,
      description: subject.description || ''
    })

    // Fetch subcategories for the selected category
    if (categoryId) {
      await fetchEditSubcategories(categoryId)
    }

    setEditModal(true)
  }

  useEffect(() => {
    fetchCategories()
  }, [])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <button
          onClick={() => navigate('/subjects')}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Create Subject</h1>
          <p className="text-gray-600">Create and manage subjects for organizing content</p>
        </div>
      </div>

      {/* Success Message */}
      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center space-x-3">
          <CheckCircle className="w-5 h-5 text-green-600" />
          <span className="text-green-700">Subject created successfully!</span>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center space-x-3">
          <AlertCircle className="w-5 h-5 text-red-600" />
          <span className="text-red-700">{error}</span>
          <button
            onClick={() => setError('')}
            className="ml-auto text-red-400 hover:text-red-600"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Create Subject Form */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Create New Subject</h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Category Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category *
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

          {/* Subcategory Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sub Category *
            </label>
            {subcategoriesLoading ? (
              <div className="flex items-center px-4 py-3 border border-gray-300 rounded-lg">
                <Loader className="w-4 h-4 animate-spin mr-2" />
                <span className="text-gray-500">Loading subcategories...</span>
              </div>
            ) : (
              <select
                name="subCategory"
                value={formData.subCategory}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                required
                disabled={!formData.category}
              >
                <option value="">Select a subcategory</option>
                {subcategories.map(subcategory => (
                  <option key={subcategory._id} value={subcategory._id}>
                    {subcategory.name}
                  </option>
                ))}
              </select>
            )}
            {!formData.category && (
              <p className="text-sm text-gray-500 mt-1">Please select a category first</p>
            )}
          </div>

          {/* Subject Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Subject Name *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="Enter subject name"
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
              placeholder="Enter subject description (optional)"
              rows="3"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
          >
            {loading ? (
              <>
                <Loader className="w-4 h-4 animate-spin" />
                <span>Creating...</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                <span>Create Subject</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* View All Subjects Button */}
      <div className="flex justify-center">
        <button
          onClick={() => {
            setViewAllSubjects(!viewAllSubjects)
            if (!viewAllSubjects) {
              fetchAllSubjects()
            }
          }}
          className="bg-indigo-600 text-white py-2 px-6 rounded-lg hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-colors flex items-center space-x-2"
        >
          <BookOpen className="w-4 h-4" />
          <span>{viewAllSubjects ? 'Hide All Subjects' : 'View All Subjects'}</span>
        </button>
      </div>

      {/* All Subjects List */}
      {viewAllSubjects && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">All Subjects</h2>
            <button
              onClick={() => fetchAllSubjects()}
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          {allSubjectsLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader className="w-6 h-6 animate-spin mr-3" />
              <span className="text-gray-500">Loading all subjects...</span>
            </div>
          ) : allSubjects.length === 0 ? (
            <div className="text-center py-8">
              <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No subjects found.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {allSubjects.map((subject) => (
                <div
                  key={subject._id}
                  className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-medium text-gray-900">{subject.name}</h3>
                      {subject.description && (
                        <p className="text-gray-600 mt-1">{subject.description}</p>
                      )}
                      <div className="flex items-center text-sm text-gray-500 mt-2">
                        <span>Category: {getCategoryName(subject.category)}</span>
                        <span className="mx-2">•</span>
                        <span>Sub Category: {getSubCategoryName(subject.subCategory)}</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 ml-4">
                      <button
                        onClick={() => openEditModal(subject)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(subject)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Subjects List */}
      {(formData.category && formData.subCategory) && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Existing Subjects</h2>
            <button
              onClick={() => fetchSubjects(formData.category, formData.subCategory)}
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          {subjectsLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader className="w-6 h-6 animate-spin mr-3" />
              <span className="text-gray-500">Loading subjects...</span>
            </div>
          ) : subjects.length === 0 ? (
            <div className="text-center py-8">
              <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No subjects found for this category and subcategory.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {subjects.map((subject) => (
                <div
                  key={subject._id}
                  className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-medium text-gray-900">{subject.name}</h3>
                      {subject.description && (
                        <p className="text-gray-600 mt-1">{subject.description}</p>
                      )}
                      <div className="flex items-center text-sm text-gray-500 mt-2">
                        <span>Category: {getCategoryName(subject.category)}</span>
                        <span className="mx-2">•</span>
                        <span>Sub Category: {getSubCategoryName(subject.subCategory)}</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 ml-4">
                      <button
                        onClick={() => openEditModal(subject)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(subject)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Edit Modal */}
      {editModal && editingSubject && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Edit Subject</h3>

              <div className="space-y-4">
                {/* Category Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category *
                  </label>
                  <select
                    name="category"
                    value={editFormData.category}
                    onChange={(e) => {
                      const value = e.target.value
                      setEditFormData(prev => ({
                        ...prev,
                        category: value,
                        subCategory: ''
                      }))
                      if (value) {
                        fetchEditSubcategories(value)
                      } else {
                        setEditSubcategories([])
                      }
                    }}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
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

                {/* Sub Category Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sub Category *
                  </label>
                  {editSubcategoriesLoading ? (
                    <div className="flex items-center px-4 py-2 border border-gray-300 rounded-lg">
                      <Loader className="w-4 h-4 animate-spin mr-2" />
                      <span className="text-gray-500">Loading subcategories...</span>
                    </div>
                  ) : (
                    <select
                      name="subCategory"
                      value={editFormData.subCategory}
                      onChange={(e) => setEditFormData(prev => ({ ...prev, subCategory: e.target.value }))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                      required
                      disabled={!editFormData.category}
                    >
                      <option value="">Select a subcategory</option>
                      {editSubcategories.map(subcategory => (
                        <option key={subcategory._id} value={subcategory._id}>
                          {subcategory.name}
                        </option>
                      ))}
                    </select>
                  )}
                  {!editFormData.category && (
                    <p className="text-sm text-gray-500 mt-1">Please select a category first</p>
                  )}
                </div>

                {/* Subject Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Subject Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={editFormData.name}
                    onChange={handleEditInputChange}
                    placeholder="Enter subject name"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={editFormData.description}
                    onChange={handleEditInputChange}
                    placeholder="Enter description"
                    rows="3"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => {
                    setEditModal(false)
                    setEditingSubject(null)
                    setEditSubcategories([])
                  }}
                  className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleUpdateSubject(editingSubject._id)}
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-50 flex items-center space-x-2"
                >
                  {loading ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      <span>Updating...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>Update</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Delete Subject</h3>
              <p className="text-gray-600 mb-6">
                Are you sure you want to delete "{deleteConfirm.name}"? This action cannot be undone.
              </p>

              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDeleteSubject(deleteConfirm._id)}
                  disabled={loading}
                  className="px-4 py-2 bg-red-600 text-white hover:bg-red-700 rounded-lg transition-colors disabled:opacity-50 flex items-center space-x-2"
                >
                  {loading ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      <span>Deleting...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-4 h-4" />
                      <span>Delete</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CreateSubject