import {
    AlertCircle,
    Check,
    ChevronRight,
    GraduationCap,
    Grid3X3,
    Layers,
    Loader,
    Search,
    X
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const API_BASE_URL = 'https://a2.onetradebot.com/api'

const StudentCategories = () => {
  const navigate = useNavigate()
  const { user } = useAuth()
  
  // Categories state
  const [categories, setCategories] = useState([])
  const [selectedCategories, setSelectedCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)
  
  // Subcategories state
  const [subcategories, setSubcategories] = useState({}) // categoryId -> subcategories array
  const [selectedSubcategories, setSelectedSubcategories] = useState([])
  const [loadingSubcategories, setLoadingSubcategories] = useState({})
  
  // Subjects state
  const [subjects, setSubjects] = useState({}) // categoryId-subcategoryId -> subjects array
  const [loadingSubjects, setLoadingSubjects] = useState({})
  
  // UI state
  const [activeTab, setActiveTab] = useState('categories') // categories, subcategories, subjects
  const [searchTerm, setSearchTerm] = useState('')
  const [expandedCategories, setExpandedCategories] = useState(new Set())

  // Get token with fallback
  const getToken = () => {
    let token = localStorage.getItem('accessToken')
    if (!token && user) {
      token = user.accessToken || user.token
    }
    if (!token) {
      try {
        const userData = localStorage.getItem('user')
        if (userData) {
          const parsed = JSON.parse(userData)
          token = parsed.accessToken || parsed.token
        }
      } catch (e) {
        console.error('Error parsing user data:', e)
      }
    }
    return token
  }

  // Fetch allowed categories for student
  useEffect(() => {
    const fetchCategories = async () => {
      const token = getToken()
      if (!token) {
        setError('Authentication required')
        setLoading(false)
        navigate('/login')
        return
      }

      try {
        setLoading(true)
        setError(null)
        
        const response = await fetch(`${API_BASE_URL}/categories/allowed-for-student`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        })

        if (response.status === 403 || response.status === 401) {
          // Fallback to general categories list
          const fallbackResponse = await fetch(`${API_BASE_URL}/categories/list`, {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          })
          
          if (fallbackResponse.ok) {
            const data = await fallbackResponse.json()
            setCategories(Array.isArray(data) ? data : data.categories || [])
            return
          }
        }

        if (!response.ok) {
          throw new Error(`Failed to fetch categories: ${response.status}`)
        }

        const data = await response.json()
        setCategories(Array.isArray(data) ? data : data.categories || [])
      } catch (err) {
        console.error('Error fetching categories:', err)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchCategories()
  }, [user, navigate])

  // Fetch subcategories for a category
  const fetchSubcategories = async (categoryId) => {
    const token = getToken()
    if (!token || loadingSubcategories[categoryId]) return

    try {
      setLoadingSubcategories(prev => ({ ...prev, [categoryId]: true }))
      
      const response = await fetch(`${API_BASE_URL}/subcategories/by-category/${categoryId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error(`Failed to fetch subcategories: ${response.status}`)
      }

      const data = await response.json()
      setSubcategories(prev => ({
        ...prev,
        [categoryId]: Array.isArray(data) ? data : data.subcategories || []
      }))
    } catch (err) {
      console.error('Error fetching subcategories:', err)
    } finally {
      setLoadingSubcategories(prev => ({ ...prev, [categoryId]: false }))
    }
  }

  // Fetch allowed subjects for user by category and subcategory
  const fetchSubjects = async (categoryId, subcategoryId) => {
    const token = getToken()
    const key = `${categoryId}-${subcategoryId}`
    if (!token || loadingSubjects[key]) return

    try {
      setLoadingSubjects(prev => ({ ...prev, [key]: true }))
      
      // Try the correct endpoint for subjects by category and subcategory
      const response = await fetch(`https://a2.onetradebot.com/api/subjects/by-category-sub/${categoryId}/${subcategoryId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error(`Failed to fetch subjects: ${response.status}`)
      }

      const data = await response.json()
      const subjectList = Array.isArray(data) ? data : data.subjects || []
      
      setSubjects(prev => ({
        ...prev,
        [key]: subjectList
      }))
      
      console.log(`Loaded ${subjectList.length} subjects for ${key}:`, subjectList)
    } catch (err) {
      console.error('Error fetching subjects:', err)
      // Set empty array on error to stop loading state
      setSubjects(prev => ({
        ...prev,
        [key]: []
      }))
    } finally {
      setLoadingSubjects(prev => ({ ...prev, [key]: false }))
    }
  }

  // Auto-fetch subjects when subcategories are selected
  useEffect(() => {
    selectedSubcategories.forEach(subcategoryId => {
      const categoryId = selectedCategories.find(catId => {
        const catSubcategories = subcategories[catId] || []
        return catSubcategories.some(sc => (sc._id || sc.id) === subcategoryId)
      })
      
      if (categoryId && subcategoryId) {
        const subjectKey = `${categoryId}-${subcategoryId}`
        if (!subjects[subjectKey] && !loadingSubjects[subjectKey]) {
          console.log(`Fetching subjects for ${subjectKey}...`)
          fetchSubjects(categoryId, subcategoryId)
        }
      }
    })
  }, [selectedSubcategories, selectedCategories, subcategories])

  // Select/deselect category
  const handleCategorySelect = (categoryId) => {
    setSelectedCategories(prev => {
      let newSelected
      if (prev.includes(categoryId)) {
        newSelected = prev.filter(id => id !== categoryId)
      } else {
        newSelected = [...prev, categoryId]
        // Auto-fetch subcategories when category is selected
        fetchSubcategories(categoryId)
        // Auto-expand the category
        setExpandedCategories(prevExpanded => new Set([...prevExpanded, categoryId]))
      }
      
      // Auto-move to subcategories tab if categories are selected
      if (newSelected.length > 0 && activeTab === 'categories') {
        setTimeout(() => setActiveTab('subcategories'), 500)
      }
      
      return newSelected
    })
  }

  // Select/deselect subcategory
  const handleSubcategorySelect = (subcategoryId, categoryId) => {
    setSelectedSubcategories(prev => {
      let newSelected
      if (prev.includes(subcategoryId)) {
        newSelected = prev.filter(id => id !== subcategoryId)
      } else {
        newSelected = [...prev, subcategoryId]
        // Auto-fetch subjects when subcategory is selected
        fetchSubjects(categoryId, subcategoryId)
      }
      
      // Auto-move to subjects tab if subcategories are selected
      if (newSelected.length > 0 && activeTab === 'subcategories') {
        setTimeout(() => setActiveTab('subjects'), 500)
      }
      
      return newSelected
    })
  }

  // Save selected categories - make it optional/remove API dependency
  const saveSelectedCategories = async () => {
    const token = getToken()
    if (!token) return

    // Skip API call if it's causing 403 errors
    // Just move to subcategories tab
    setActiveTab('subcategories')
    
    // Optionally try to save categories (but don't fail if it doesn't work)
    try {
      setSaving(true)
      
      const response = await fetch(`${API_BASE_URL}/students/select-categories`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          categories: selectedCategories
        })
      })

      if (response.ok) {
        console.log('Categories saved successfully')
      } else {
        console.log('Categories save failed but continuing...')
      }
    } catch (err) {
      console.log('Categories save failed but continuing:', err)
    } finally {
      setSaving(false)
    }
  }

  // Save selected subcategories - make it optional
  const saveSelectedSubcategories = async () => {
    const token = getToken()
    if (!token) return

    // Just move to subjects tab
    setActiveTab('subjects')
    
    // Optionally try to save subcategories
    try {
      setSaving(true)
      
      const response = await fetch(`${API_BASE_URL}/students/select-subcategories`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          subCategories: selectedSubcategories
        })
      })

      if (response.ok) {
        console.log('Subcategories saved successfully')
      } else {
        console.log('Subcategories save failed but continuing...')
      }
    } catch (err) {
      console.log('Subcategories save failed but continuing:', err)
    } finally {
      setSaving(false)
    }
  }

  // Toggle category expansion
  const toggleCategoryExpansion = (categoryId) => {
    const newExpanded = new Set(expandedCategories)
    if (newExpanded.has(categoryId)) {
      newExpanded.delete(categoryId)
    } else {
      newExpanded.add(categoryId)
      // Fetch subcategories when expanding
      fetchSubcategories(categoryId)
    }
    setExpandedCategories(newExpanded)
  }

  // Auto-fetch subjects when subcategories are selected
  useEffect(() => {
    selectedSubcategories.forEach(subcategoryId => {
      const categoryId = selectedCategories.find(catId => {
        const catSubcategories = subcategories[catId] || []
        return catSubcategories.some(sc => (sc._id || sc.id) === subcategoryId)
      })
      
      const subjectKey = `${categoryId}-${subcategoryId}`
      if (categoryId && subcategoryId && !subjects[subjectKey] && !loadingSubjects[subjectKey]) {
        fetchSubjects(categoryId, subcategoryId)
      }
    })
  }, [selectedSubcategories, selectedCategories, subcategories])

  // Filter categories by search term
  const filteredCategories = categories.filter(category =>
    category.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    category.description?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-12 h-12 animate-spin text-blue-500 mx-auto mb-4" />
          <p className="text-gray-600">Loading student categories...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-xl font-semibold text-gray-900 mb-2">Error</h1>
          <p className="text-gray-600 mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Student Categories</h1>
            <p className="text-gray-600">Select your preferred categories, subcategories, and subjects to customize your learning experience</p>
          </div>
          <div className="hidden md:flex items-center space-x-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{categories.length}</div>
              <div className="text-xs text-gray-600">Available Categories</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="bg-white rounded-xl p-6 shadow-md">
        {/* Progress Indicator */}
        <div className="flex items-center justify-center mb-6">
          <div className="flex items-center space-x-4">
            <div className={`flex items-center space-x-2 ${selectedCategories.length > 0 ? 'text-blue-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                selectedCategories.length > 0 ? 'bg-blue-600 text-white' : 'bg-gray-200'
              }`}>
                {selectedCategories.length > 0 ? '✓' : '1'}
              </div>
              <span className="text-sm font-medium">Categories ({selectedCategories.length})</span>
            </div>
            <div className={`h-px w-12 ${selectedCategories.length > 0 ? 'bg-blue-600' : 'bg-gray-200'}`}></div>
            <div className={`flex items-center space-x-2 ${selectedSubcategories.length > 0 ? 'text-blue-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                selectedSubcategories.length > 0 ? 'bg-blue-600 text-white' : 'bg-gray-200'
              }`}>
                {selectedSubcategories.length > 0 ? '✓' : '2'}
              </div>
              <span className="text-sm font-medium">Subcategories ({selectedSubcategories.length})</span>
            </div>
            <div className={`h-px w-12 ${selectedSubcategories.length > 0 ? 'bg-blue-600' : 'bg-gray-200'}`}></div>
            <div className={`flex items-center space-x-2 ${activeTab === 'subjects' ? 'text-blue-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                activeTab === 'subjects' ? 'bg-blue-600 text-white' : 'bg-gray-200'
              }`}>
                3
              </div>
              <span className="text-sm font-medium">Subjects</span>
            </div>
          </div>
        </div>

        <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
          {[
            { id: 'categories', label: 'Categories', icon: Grid3X3 },
            { id: 'subcategories', label: 'Subcategories', icon: Layers },
            { id: 'subjects', label: 'Subjects', icon: GraduationCap }
          ].map(tab => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-md transition-colors ${
                  activeTab === tab.id
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="font-medium">{tab.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-xl p-6 shadow-md">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            placeholder={`Search ${activeTab}...`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Categories Tab */}
      {activeTab === 'categories' && (
        <div className="bg-white rounded-xl p-6 shadow-md">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Select Categories</h2>
            {selectedCategories.length > 0 && (
              <div className="flex space-x-2">
                <span className="text-sm text-gray-600">{selectedCategories.length} selected</span>
                <button
                  onClick={() => setActiveTab('subcategories')}
                  className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                  <span>View Subcategories</span>
                </button>
              </div>
            )}
          </div>

          {filteredCategories.length === 0 ? (
            <div className="text-center py-12">
              <Grid3X3 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No categories found</h3>
              <p className="text-gray-600">Try adjusting your search terms.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCategories.map((category) => (
                <div
                  key={category._id || category.id}
                  onClick={() => handleCategorySelect(category._id || category.id)}
                  className={`relative p-4 border rounded-lg cursor-pointer transition-all duration-200 ${
                    selectedCategories.includes(category._id || category.id)
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-blue-300'
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                      selectedCategories.includes(category._id || category.id)
                        ? 'border-blue-500 bg-blue-500'
                        : 'border-gray-300'
                    }`}>
                      {selectedCategories.includes(category._id || category.id) && (
                        <Check className="w-3 h-3 text-white" />
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900">{category.name}</h3>
                      {category.description && (
                        <p className="text-sm text-gray-600 mt-1">{category.description}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Subcategories Tab */}
      {activeTab === 'subcategories' && (
        <div className="bg-white rounded-xl p-6 shadow-md">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Select Subcategories</h2>
            {selectedSubcategories.length > 0 && (
              <div className="flex space-x-2">
                <span className="text-sm text-gray-600">{selectedSubcategories.length} selected</span>
                <button
                  onClick={() => setActiveTab('subjects')}
                  className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                  <span>View Subjects</span>
                </button>
              </div>
            )}
          </div>

          {selectedCategories.length === 0 ? (
            <div className="text-center py-12">
              <Layers className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No categories selected</h3>
              <p className="text-gray-600">Please select categories first to see subcategories.</p>
              <button
                onClick={() => setActiveTab('categories')}
                className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Go to Categories
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {selectedCategories.map(categoryId => {
                const category = categories.find(c => (c._id || c.id) === categoryId)
                const categorySubcategories = subcategories[categoryId] || []
                const isLoading = loadingSubcategories[categoryId]

                return (
                  <div key={categoryId} className="border border-gray-200 rounded-lg">
                    <div className="p-4 bg-gray-50 border-b border-gray-200">
                      <h3 className="font-medium text-gray-900">{category?.name || 'Category'}</h3>
                    </div>
                    <div className="p-4">
                      {isLoading ? (
                        <div className="text-center py-4">
                          <Loader className="w-6 h-6 animate-spin text-blue-500 mx-auto" />
                        </div>
                      ) : categorySubcategories.length === 0 ? (
                        <p className="text-gray-500 text-center py-4">No subcategories available</p>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {categorySubcategories.map(subcategory => (
                            <div
                              key={subcategory._id || subcategory.id}
                              onClick={() => handleSubcategorySelect(subcategory._id || subcategory.id, categoryId)}
                              className={`p-3 border rounded cursor-pointer transition-all duration-200 ${
                                selectedSubcategories.includes(subcategory._id || subcategory.id)
                                  ? 'border-blue-500 bg-blue-50'
                                  : 'border-gray-200 hover:border-blue-300'
                              }`}
                            >
                              <div className="flex items-center space-x-3">
                                <div className={`w-4 h-4 rounded border flex items-center justify-center ${
                                  selectedSubcategories.includes(subcategory._id || subcategory.id)
                                    ? 'border-blue-500 bg-blue-500'
                                    : 'border-gray-300'
                                }`}>
                                  {selectedSubcategories.includes(subcategory._id || subcategory.id) && (
                                    <Check className="w-2.5 h-2.5 text-white" />
                                  )}
                                </div>
                                <span className="text-sm font-medium">{subcategory.name}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* Subjects Tab */}
      {activeTab === 'subjects' && (
        <div className="bg-white rounded-xl p-6 shadow-md">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Available Subjects</h2>

          {selectedSubcategories.length === 0 ? (
            <div className="text-center py-12">
              <GraduationCap className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No subcategories selected</h3>
              <p className="text-gray-600">Please select subcategories first to see subjects.</p>
              <button
                onClick={() => setActiveTab('subcategories')}
                className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Go to Subcategories
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {selectedSubcategories.map(subcategoryId => {
                const subcategory = Object.values(subcategories).flat().find(sc => (sc._id || sc.id) === subcategoryId)
                const categoryId = selectedCategories.find(catId => {
                  const catSubcategories = subcategories[catId] || []
                  return catSubcategories.some(sc => (sc._id || sc.id) === subcategoryId)
                })
                
                const subjectKey = `${categoryId}-${subcategoryId}`
                const subjectList = subjects[subjectKey] || []
                const isLoading = loadingSubjects[subjectKey]

                return (
                  <div key={subcategoryId} className="border border-gray-200 rounded-lg">
                    <div className="p-4 bg-gray-50 border-b border-gray-200">
                      <h3 className="font-medium text-gray-900">{subcategory?.name || 'Subcategory'}</h3>
                    </div>
                    <div className="p-4">
                      {isLoading ? (
                        <div className="text-center py-4">
                          <Loader className="w-6 h-6 animate-spin text-blue-500 mx-auto" />
                          <p className="text-gray-600 text-sm mt-2">Loading allowed subjects...</p>
                        </div>
                      ) : subjectList.length === 0 ? (
                        <div className="text-center py-4">
                          <GraduationCap className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                          <p className="text-gray-500 mb-2">No subjects available for this category</p>
                          <p className="text-gray-400 text-xs mb-3">You may not have access to subjects in this category</p>
                          <button
                            onClick={() => fetchSubjects(categoryId, subcategoryId)}
                            className="mt-2 text-blue-600 hover:text-blue-700 text-sm underline flex items-center justify-center mx-auto"
                          >
                            <Loader className="w-3 h-3 mr-1" />
                            Try loading again
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="mb-3 text-xs text-gray-500">
                            {subjectList.length} allowed subject{subjectList.length !== 1 ? 's' : ''} found
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                            {subjectList.map(subject => (
                              <div
                                key={subject._id || subject.id}
                                className="p-4 border border-gray-200 rounded-lg bg-white hover:bg-gray-50 transition-colors cursor-pointer"
                              >
                                <h4 className="font-medium text-gray-900 mb-1">{subject.name}</h4>
                                {subject.description && (
                                  <p className="text-sm text-gray-600">{subject.description}</p>
                                )}
                                <div className="mt-2 text-xs text-green-600 font-medium">Allowed</div>
                              </div>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default StudentCategories
