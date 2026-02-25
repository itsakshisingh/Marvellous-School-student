import {
  AlertCircle,
  Check,
  CheckCircle,
  ChevronRight,
  GraduationCap,
  Grid3X3,
  Layers,
  Loader,
  Search,
  X
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const API_BASE_URL = 'https://marv.bhoomi.cloud/api'
const BASE_URL = 'https://marv.bhoomi.cloud'

// Helper function to construct image URL
const getImageUrl = (imagePath) => {
  if (!imagePath) return null
  return `${BASE_URL}/${imagePath}`
}

const StudentCategories = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()
  
  // Check if this is first-time setup after registration
  const firstTimeSetup = location.state?.firstTimeSetup || false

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
  const [selectedSubjects, setSelectedSubjects] = useState([]) // Selected subject IDs
  const [allowedSubjects, setAllowedSubjects] = useState([]) // Allowed subjects from API
  const [loadingAllowedSubjects, setLoadingAllowedSubjects] = useState(false)

  // UI state
  const [activeTab, setActiveTab] = useState('categories') // categories, subcategories, subjects
  const [searchTerm, setSearchTerm] = useState('')
  const [expandedCategories, setExpandedCategories] = useState(new Set())

  // New filter state for exam selection
  const [filterType, setFilterType] = useState('') // 'custom', 'common'
  const [selectedLevel, setSelectedLevel] = useState('')
  const [selectedClass, setSelectedClass] = useState('')
  const [selectedBatch, setSelectedBatch] = useState('')
  
  // Options for filters
  const [levels, setLevels] = useState([])
  const [classes, setClasses] = useState([])
  const [batches, setBatches] = useState([])
  const [loadingFilters, setLoadingFilters] = useState(false)
  
  // Filtered exams
  const [filteredExams, setFilteredExams] = useState([])
  const [loadingExams, setLoadingExams] = useState(false)
  
  // Success message state
  const [showSuccessMessage, setShowSuccessMessage] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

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
    let isMounted = true
    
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

          if (fallbackResponse.ok && isMounted) {
            const data = await fallbackResponse.json()
            setCategories(Array.isArray(data) ? data : data.categories || [])
            return
          }
        }

        if (!response.ok) {
          throw new Error(`Failed to fetch categories: ${response.status}`)
        }

        if (isMounted) {
          const data = await response.json()
          setCategories(Array.isArray(data) ? data : data.categories || [])
        }
      } catch (err) {
        console.error('Error fetching categories:', err)
        if (isMounted) setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchCategories()
    
    return () => {
      isMounted = false
    }
  }, [navigate])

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
      const response = await fetch(`https://marv.bhoomi.cloud/api/subjects/by-category-sub/${categoryId}/${subcategoryId}`, {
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

  // Fetch allowed subjects for student
  const fetchAllowedSubjects = async () => {
    const token = getToken()
    if (!token) return

    try {
      setLoadingAllowedSubjects(true)

      const response = await fetch(`${API_BASE_URL}/subjects/allowed-for-student`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error(`Failed to fetch allowed subjects: ${response.status}`)
      }

      const data = await response.json()
      const subjectsList = Array.isArray(data) ? data : data.subjects || []
      setAllowedSubjects(subjectsList)

      // Pre-select already allowed subjects
      const allowedIds = subjectsList.map(s => s._id || s.id)
      setSelectedSubjects(allowedIds)

      console.log('Allowed subjects loaded:', subjectsList)
    } catch (err) {
      console.error('Error fetching allowed subjects:', err)
      setAllowedSubjects([])
    } finally {
      setLoadingAllowedSubjects(false)
    }
  }

  // Fetch allowed subjects when component mounts
  useEffect(() => {
    const token = getToken()
    if (token) {
      fetchAllowedSubjects()
      fetchFilterOptions()
      
      // Load saved filters from localStorage
      const savedFilters = localStorage.getItem('studentFilters')
      if (savedFilters) {
        try {
          const filters = JSON.parse(savedFilters)
          console.log('Loading saved filters:', filters)
          if (filters.class) setSelectedClass(filters.class)
          if (filters.batch) setSelectedBatch(filters.batch)
          if (filters.level) setSelectedLevel(filters.level)
        } catch (err) {
          console.error('Error loading saved filters:', err)
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Fetch filter options (levels, classes, batches)
  const fetchFilterOptions = async () => {
    const token = getToken()
    if (!token) return

    try {
      setLoadingFilters(true)

      // Fetch levels
      const levelsRes = await fetch(`${API_BASE_URL}/levels`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })
      if (levelsRes.ok) {
        const levelsData = await levelsRes.json()
        console.log('Levels fetched:', levelsData)
        setLevels(Array.isArray(levelsData) ? levelsData : levelsData.levels || [])
      }

      // Fetch classes
      const classesRes = await fetch(`${API_BASE_URL}/classes`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })
      if (classesRes.ok) {
        const classesData = await classesRes.json()
        console.log('Classes fetched:', classesData)
        setClasses(Array.isArray(classesData) ? classesData : classesData.classes || [])
      }

      // Fetch batches
      const batchesRes = await fetch(`${API_BASE_URL}/batches`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })
      if (batchesRes.ok) {
        const batchesData = await batchesRes.json()
        console.log('Batches fetched:', batchesData)
        setBatches(Array.isArray(batchesData) ? batchesData : batchesData.batches || [])
      }

    } catch (err) {
      console.error('Error fetching filter options:', err)
    } finally {
      setLoadingFilters(false)
    }
  }

  // Fetch filtered exams based on selection
  const fetchFilteredExams = async () => {
    const token = getToken()
    if (!token) return

    try {
      setLoadingExams(true)
      
      if (filterType === 'common') {
        // Common exams - simple query
        const url = `${API_BASE_URL}/exams/filter-selection?type=common`
        console.log('Fetching common exams from:', url)

        const response = await fetch(url, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        })

        if (response.ok) {
          const data = await response.json()
          console.log('Common exams received:', data)
          setFilteredExams(Array.isArray(data) ? data : data.exams || [])
        } else {
          console.error('Failed to fetch common exams:', response.status)
          setFilteredExams([])
        }
      } else if (filterType === 'custom') {
        // Custom filters - combine class, batch, and level
        // We need to make multiple API calls and merge results
        let allExams = []
        const examIds = new Set()

        // Fetch by class if selected
        if (selectedClass) {
          const classUrl = `${API_BASE_URL}/exams/filter-selection?type=class&classId=${selectedClass}`
          console.log('Fetching exams for class:', classUrl)
          
          const classRes = await fetch(classUrl, {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          })
          
          if (classRes.ok) {
            const classData = await classRes.json()
            const classExams = Array.isArray(classData) ? classData : classData.exams || []
            classExams.forEach(exam => {
              const examId = exam._id || exam.id
              if (!examIds.has(examId)) {
                examIds.add(examId)
                allExams.push(exam)
              }
            })
          }
        }

        // Fetch by batch if selected
        if (selectedBatch) {
          const batchUrl = `${API_BASE_URL}/exams/filter-selection?type=batch&batchId=${selectedBatch}`
          console.log('Fetching exams for batch:', batchUrl)
          
          const batchRes = await fetch(batchUrl, {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          })
          
          if (batchRes.ok) {
            const batchData = await batchRes.json()
            const batchExams = Array.isArray(batchData) ? batchData : batchData.exams || []
            batchExams.forEach(exam => {
              const examId = exam._id || exam.id
              if (!examIds.has(examId)) {
                examIds.add(examId)
                allExams.push(exam)
              }
            })
          }
        }

        // Fetch by level if selected
        if (selectedLevel) {
          const levelUrl = `${API_BASE_URL}/exams/filter-selection?levelId=${selectedLevel}`
          console.log('Fetching exams for level:', levelUrl)
          
          const levelRes = await fetch(levelUrl, {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          })
          
          if (levelRes.ok) {
            const levelData = await levelRes.json()
            const levelExams = Array.isArray(levelData) ? levelData : levelData.exams || []
            levelExams.forEach(exam => {
              const examId = exam._id || exam.id
              if (!examIds.has(examId)) {
                examIds.add(examId)
                allExams.push(exam)
              }
            })
          }
        }

        console.log('Total unique exams found:', allExams.length)
        setFilteredExams(allExams)
      } else {
        setFilteredExams([])
      }
    } catch (err) {
      console.error('Error fetching filtered exams:', err)
      setFilteredExams([])
    } finally {
      setLoadingExams(false)
    }
  }

  // Trigger exam fetch when filter changes - REMOVED (now manual with button click)

  // Save filter preferences and navigate to Browse Quizzes
  const saveFiltersAndNavigate = async () => {
    const token = getToken()
    if (!token) {
      alert('Authentication required')
      return
    }

    if (!selectedClass && !selectedBatch && !selectedLevel) {
      alert('Please select at least one filter (Class, Batch, or Level)')
      return
    }

    try {
      setSaving(true)

      // Prepare the filter data to save
      const filterData = {}
      if (selectedClass) filterData.class = selectedClass
      if (selectedBatch) filterData.batch = selectedBatch
      if (selectedLevel) filterData.level = selectedLevel

      console.log('Saving filter preferences:', filterData)

      // Save to student preferences (you can create a new API endpoint or use existing one)
      // For now, we'll store in localStorage and navigate
      localStorage.setItem('studentFilters', JSON.stringify(filterData))

      // Show success message
      if (firstTimeSetup) {
        setSuccessMessage('✅ Preferences saved! Redirecting to login...')
      } else {
        setSuccessMessage('✅ Your filters have been set successfully!')
      }
      setShowSuccessMessage(true)

      // Hide success message after 2 seconds and navigate
      setTimeout(() => {
        setShowSuccessMessage(false)
        // If first-time setup, redirect to login. Otherwise, go to Browse Quizzes
        if (firstTimeSetup) {
          navigate('/login')
        } else {
          navigate('/browse-quizzes', { 
            state: { 
              filters: filterData,
              refresh: Date.now() 
            } 
          })
        }
      }, 2000)

    } catch (err) {
      console.error('Error saving filters:', err)
      alert('Failed to save filters. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  // Handle common exams - navigate directly
  const viewCommonExams = () => {
    setSuccessMessage('✅ Loading common exams for you!')
    setShowSuccessMessage(true)

    setTimeout(() => {
      setShowSuccessMessage(false)
      navigate('/browse-quizzes', { 
        state: { 
          commonExams: true,
          refresh: Date.now() 
        } 
      })
    }, 1500)
  }

  // Auto-fetch subjects when subcategories are selected
  useEffect(() => {
    if (selectedSubcategories.length === 0) return
    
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSubcategories.length, selectedCategories.length])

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

      return newSelected
    })
  }

  // Select/deselect subject
  const handleSubjectSelect = (subjectId) => {
    setSelectedSubjects(prev => {
      if (prev.includes(subjectId)) {
        return prev.filter(id => id !== subjectId)
      } else {
        return [...prev, subjectId]
      }
    })
  }

  // Save all preferences (categories, subcategories, and subjects)
  const saveSelectedSubjects = async () => {
    const token = getToken()
    if (!token) {
      alert('Authentication required')
      return
    }

    try {
      setSaving(true)

      // Save all three: categories, subcategories, and subjects
      const requests = []

      // 1. Save categories
      if (selectedCategories.length > 0) {
        requests.push(
          fetch(`${API_BASE_URL}/students/categories`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ categories: selectedCategories })
          })
        )
      }

      // 2. Save subcategories
      if (selectedSubcategories.length > 0) {
        requests.push(
          fetch(`${API_BASE_URL}/students/sub-categories`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ subCategories: selectedSubcategories })
          })
        )
      }

      // 3. Save subjects
      if (selectedSubjects.length > 0) {
        requests.push(
          fetch(`${API_BASE_URL}/students/subjects`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ subjects: selectedSubjects })
          })
        )
      }

      // Execute all API calls
      const responses = await Promise.all(requests)

      // Check if all succeeded
      const allSuccess = responses.every(res => res.ok)

      if (allSuccess) {
        console.log('All preferences saved successfully')

        // Clear any cached data
        sessionStorage.removeItem('cachedQuizzes')

        alert('Preferences saved successfully! Redirecting to Browse Quizzes...')

        // Navigate to browse quizzes with state to force refresh
        navigate('/browse-quizzes', { replace: true, state: { refresh: Date.now() } })
      } else {
        throw new Error('Some preferences failed to save')
      }
    } catch (err) {
      console.error('Error saving preferences:', err)
      alert('Failed to save preferences. Please try again.')
    } finally {
      setSaving(false)
    }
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

      const response = await fetch(`${API_BASE_URL}/students/categories`, {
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

      const response = await fetch(`${API_BASE_URL}/students/sub-categories`, {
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
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              {firstTimeSetup ? 'Welcome! Set Your Preferences' : 'Student Preferences'}
            </h1>
            <p className="text-gray-600">
              {firstTimeSetup 
                ? 'Select your exam preferences to see personalized quizzes. You can update these anytime.' 
                : 'Customize your learning experience by selecting categories, subjects, and exam filters'
              }
            </p>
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
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${selectedCategories.length > 0 ? 'bg-blue-600 text-white' : 'bg-gray-200'
                }`}>
                {selectedCategories.length > 0 ? '✓' : '1'}
              </div>
              <span className="text-sm font-medium">Categories ({selectedCategories.length})</span>
            </div>
            <div className={`h-px w-12 ${selectedCategories.length > 0 ? 'bg-blue-600' : 'bg-gray-200'}`}></div>
            <div className={`flex items-center space-x-2 ${selectedSubcategories.length > 0 ? 'text-blue-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${selectedSubcategories.length > 0 ? 'bg-blue-600 text-white' : 'bg-gray-200'
                }`}>
                {selectedSubcategories.length > 0 ? '✓' : '2'}
              </div>
              <span className="text-sm font-medium">Subcategories ({selectedSubcategories.length})</span>
            </div>
            <div className={`h-px w-12 ${selectedSubcategories.length > 0 ? 'bg-blue-600' : 'bg-gray-200'}`}></div>
            <div className={`flex items-center space-x-2 ${activeTab === 'subjects' ? 'text-blue-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${activeTab === 'subjects' ? 'bg-blue-600 text-white' : 'bg-gray-200'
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
            { id: 'subjects', label: 'Subjects', icon: GraduationCap },
            { id: 'browse', label: 'Exam Filters', icon: Search }
          ].map(tab => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-md transition-colors ${activeTab === tab.id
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
            <div className="flex items-center space-x-3">
              {selectedCategories.length > 0 && (
                <span className="text-sm text-gray-600">{selectedCategories.length} category selected</span>
              )}
              <button
                onClick={() => {
                  if (selectedCategories.length === 0) {
                    alert('Please select at least one category first')
                    return
                  }
                  setActiveTab('subcategories')
                }}
                disabled={selectedCategories.length === 0}
                className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-blue-600"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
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
                  className={`relative p-4 border rounded-lg cursor-pointer transition-all duration-200 ${selectedCategories.includes(category._id || category.id)
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-blue-300'
                    }`}
                >
                  <div className="flex items-start space-x-3">
                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 ${selectedCategories.includes(category._id || category.id)
                      ? 'border-blue-500 bg-blue-500'
                      : 'border-gray-300'
                      }`}>
                      {selectedCategories.includes(category._id || category.id) && (
                        <Check className="w-3 h-3 text-white" />
                      )}
                    </div>
                    {/* Show category image if available */}
                    {category.image && (
                      <img
                        src={getImageUrl(category.image)}
                        alt={category.name}
                        className="w-12 h-12 rounded-lg object-cover border border-gray-200 flex-shrink-0"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-gray-900">{category.name}</h3>
                      {category.description && (
                        <p className="text-sm text-gray-600 mt-1 line-clamp-2">{category.description}</p>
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
            <div className="flex items-center space-x-3">
              {selectedSubcategories.length > 0 && (
                <span className="text-sm text-gray-600">{selectedSubcategories.length} subcategory selected</span>
              )}
              <button
                onClick={() => {
                  if (selectedSubcategories.length === 0) {
                    alert('Please select at least one subcategory first')
                    return
                  }
                  setActiveTab('subjects')
                }}
                disabled={selectedSubcategories.length === 0}
                className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-blue-600"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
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
                          <p className="text-sm text-gray-600 mt-2">Loading subcategories...</p>
                        </div>
                      ) : categorySubcategories.length === 0 ? (
                        <p className="text-gray-500 text-center py-4">No subcategories available</p>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                          {categorySubcategories.map(subcategory => (
                            <div
                              key={subcategory._id || subcategory.id}
                              onClick={() => handleSubcategorySelect(subcategory._id || subcategory.id, categoryId)}
                              className={`p-3 border rounded cursor-pointer transition-all duration-200 ${selectedSubcategories.includes(subcategory._id || subcategory.id)
                                ? 'border-blue-500 bg-blue-50'
                                : 'border-gray-200 hover:border-blue-300'
                                }`}
                            >
                              <div className="flex items-center space-x-3">
                                <div className={`w-4 h-4 rounded border flex items-center justify-center ${selectedSubcategories.includes(subcategory._id || subcategory.id)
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
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Select Your Subjects</h2>
              <p className="text-sm text-gray-600 mt-1">
                {selectedSubcategories.length > 0
                  ? `Showing subjects for your selected categories and subcategories`
                  : 'Please select categories and subcategories first'}
              </p>
            </div>
            <div className="flex items-center space-x-3">
              {selectedSubjects.length > 0 && (
                <span className="text-sm text-gray-600">{selectedSubjects.length} subject{selectedSubjects.length !== 1 ? 's' : ''} selected</span>
              )}
              <button
                onClick={() => {
                  if (selectedSubjects.length === 0) {
                    alert('Please select at least one subject first')
                    return
                  }
                  saveSelectedSubjects()
                }}
                disabled={saving || selectedSubjects.length === 0}
                className="flex items-center space-x-2 bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-green-600"
              >
                {saving ? (
                  <>
                    <Loader className="w-4 h-4 animate-spin" />
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Submit Preferences</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {selectedSubcategories.length === 0 ? (
            <div className="text-center py-12">
              <GraduationCap className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Select Subcategories First</h3>
              <p className="text-gray-600 mb-4">Please go back and select at least one subcategory to see available subjects.</p>
              <button
                onClick={() => setActiveTab('subcategories')}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Go to Subcategories
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {selectedCategories.map(categoryId => {
                const category = categories.find(c => (c._id || c.id) === categoryId)
                if (!category) return null

                const categorySubcategories = (subcategories[categoryId] || []).filter(sc =>
                  selectedSubcategories.includes(sc._id || sc.id)
                )

                if (categorySubcategories.length === 0) return null

                return (
                  <div key={categoryId} className="border border-gray-200 rounded-lg p-4">
                    <h3 className="font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                      <span>{category.icon || '📚'}</span>
                      <span>{category.name}</span>
                    </h3>

                    {categorySubcategories.map(subcategory => {
                      const subjectKey = `${categoryId}-${subcategory._id || subcategory.id}`
                      const subjectList = subjects[subjectKey] || []
                      const isLoadingSubjects = loadingSubjects[subjectKey]

                      return (
                        <div key={subcategory._id || subcategory.id} className="mb-4 last:mb-0">
                          <h4 className="text-sm font-medium text-gray-700 mb-2 pl-4">
                            {subcategory.name}
                          </h4>

                          {isLoadingSubjects ? (
                            <div className="text-center py-6">
                              <Loader className="w-8 h-8 animate-spin text-blue-500 mx-auto" />
                              <p className="text-sm text-gray-500 mt-2">Loading subjects...</p>
                            </div>
                          ) : subjectList.length === 0 ? (
                            <div className="text-center py-6 bg-gray-50 rounded-lg">
                              <p className="text-sm text-gray-500">No subjects available for this subcategory</p>
                            </div>
                          ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 pl-4">
                              {subjectList.map((subject) => (
                                <div
                                  key={subject._id || subject.id}
                                  onClick={() => handleSubjectSelect(subject._id || subject.id)}
                                  className={`relative p-3 border rounded-lg cursor-pointer transition-all duration-200 ${selectedSubjects.includes(subject._id || subject.id)
                                    ? 'border-green-500 bg-green-50'
                                    : 'border-gray-200 hover:border-green-300'
                                    }`}
                                >
                                  <div className="flex items-start space-x-3">
                                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 mt-0.5 ${selectedSubjects.includes(subject._id || subject.id)
                                      ? 'border-green-500 bg-green-500'
                                      : 'border-gray-300'
                                      }`}>
                                      {selectedSubjects.includes(subject._id || subject.id) && (
                                        <Check className="w-3 h-3 text-white" />
                                      )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <h3 className="font-medium text-gray-900 text-sm">{subject.name}</h3>
                                      {subject.description && (
                                        <p className="text-xs text-gray-600 mt-1 line-clamp-2">{subject.description}</p>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* Browse Exams Tab - NEW */}
      {activeTab === 'browse' && (
        <div className="space-y-6">
          {/* Success Message */}
          {showSuccessMessage && (
            <div className="bg-green-50 border-2 border-green-500 rounded-xl p-4 shadow-lg animate-bounce">
              <div className="flex items-center justify-center space-x-3">
                <CheckCircle className="w-6 h-6 text-green-600" />
                <p className="text-green-800 font-semibold text-lg">{successMessage}</p>
              </div>
            </div>
          )}

          {/* Filter Selection Card */}
          <div className="bg-white rounded-xl p-6 shadow-md">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Filter Exams by Your Preferences</h2>
            <p className="text-sm text-gray-600 mb-6">Select your class, batch, and level to find relevant exams, or browse common exams</p>

            {/* Multi-Select Filters */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              {/* Class Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Class
                </label>
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
                  disabled={saving}
                >
                  <option value="">Choose a class...</option>
                  {classes.filter(c => c.isActive).map((cls) => (
                    <option key={cls._id || cls.id} value={cls._id || cls.id}>
                      {cls.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Batch Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Batch
                </label>
                <select
                  value={selectedBatch}
                  onChange={(e) => setSelectedBatch(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  disabled={saving}
                >
                  <option value="">Choose a batch...</option>
                  {batches.filter(b => b.isActive).map((batch) => (
                    <option key={batch._id || batch.id} value={batch._id || batch.id}>
                      {batch.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Level Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Level
                </label>
                <select
                  value={selectedLevel}
                  onChange={(e) => setSelectedLevel(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                  disabled={saving}
                >
                  <option value="">Choose a level...</option>
                  {levels.filter(l => l.isActive).map((level) => (
                    <option key={level._id || level.id} value={level._id || level.id}>
                      {level.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-center gap-4">
              <button
                onClick={saveFiltersAndNavigate}
                disabled={(!selectedClass && !selectedBatch && !selectedLevel) || saving}
                className="flex items-center space-x-2 bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-blue-600 font-medium"
              >
                {saving ? (
                  <>
                    <Loader className="w-5 h-5 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Search className="w-5 h-5" />
                    <span>Submit & Browse Exams</span>
                  </>
                )}
              </button>

              <div className="text-gray-400 font-medium">OR</div>

              <button
                onClick={viewCommonExams}
                disabled={saving}
                className="flex items-center space-x-2 bg-orange-600 text-white px-8 py-3 rounded-lg hover:bg-orange-700 transition-colors font-medium disabled:opacity-50"
              >
                <span>🌐</span>
                <span>View Common Exams</span>
              </button>

              {(selectedClass || selectedBatch || selectedLevel) && (
                <button
                  onClick={() => {
                    setSelectedClass('')
                    setSelectedBatch('')
                    setSelectedLevel('')
                    localStorage.removeItem('studentFilters')
                    alert('Filters cleared successfully!')
                  }}
                  disabled={saving}
                  className="flex items-center space-x-2 bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition-colors font-medium disabled:opacity-50"
                >
                  <X className="w-5 h-5" />
                  <span>Clear Filters</span>
                </button>
              )}
            </div>

            {/* Selected Filters Display */}
            {(selectedClass || selectedBatch || selectedLevel) && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="text-sm font-medium text-blue-900 mb-2">Selected Filters:</div>
                <div className="flex flex-wrap gap-2">
                  {selectedClass && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-green-100 text-green-800">
                      Class: {classes.find(c => (c._id || c.id) === selectedClass)?.name}
                      <button
                        onClick={() => setSelectedClass('')}
                        className="ml-2 hover:text-green-900"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}
                  {selectedBatch && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800">
                      Batch: {batches.find(b => (b._id || b.id) === selectedBatch)?.name}
                      <button
                        onClick={() => setSelectedBatch('')}
                        className="ml-2 hover:text-blue-900"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}
                  {selectedLevel && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-purple-100 text-purple-800">
                      Level: {levels.find(l => (l._id || l.id) === selectedLevel)?.name}
                      <button
                        onClick={() => setSelectedLevel('')}
                        className="ml-2 hover:text-purple-900"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Info Card */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200">
            <div className="flex items-start space-x-4">
              <div className="bg-blue-100 p-3 rounded-full">
                <AlertCircle className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">How it works:</h3>
                <ul className="text-sm text-gray-700 space-y-1">
                  <li>• Select your Class, Batch, and/or Level from the dropdowns above</li>
                  <li>• Click "Submit & Browse Exams" to see exams matching your filters</li>
                  <li>• Or click "View Common Exams" to see exams available to everyone</li>
                  <li>• You'll be redirected to the Browse Quizzes page with filtered results</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default StudentCategories