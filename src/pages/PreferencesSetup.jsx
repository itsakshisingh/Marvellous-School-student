import { CheckCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { API_BASE_URL } from '../config/api';


const PreferencesSetup = () => {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('categories')
  const [categories, setCategories] = useState([])
  const [subCategories, setSubCategories] = useState([])
  const [subjects, setSubjects] = useState([])
  const [selectedCategories, setSelectedCategories] = useState([])
  const [selectedSubCategories, setSelectedSubCategories] = useState([])
  const [selectedSubjects, setSelectedSubjects] = useState([])
  
  // Exam filter state
  const [selectedLevels, setSelectedLevels] = useState([])
  const [selectedClasses, setSelectedClasses] = useState([])
  const [selectedBatches, setSelectedBatches] = useState([])
  const [viewCommonExams, setViewCommonExams] = useState(false)
  const [levels, setLevels] = useState([])
  const [classes, setClasses] = useState([])
  const [batches, setBatches] = useState([])
  
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    fetchCategories()
    fetchSubCategories()
    fetchSubjects()
    fetchLevels()
    fetchClasses()
    fetchBatches()
    fetchExistingPreferences()
  }, [])

  const fetchExistingPreferences = async () => {
    try {
      const token = localStorage.getItem('accessToken')
      if (!token) return
      const response = await fetch(`${API_BASE_URL}/students/preferences`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (response.ok) {
        const data = await response.json()
        const toIds = (arr) => (Array.isArray(arr) ? arr.map(item => item._id || item) : [])
        if (data.categories?.length) setSelectedCategories(toIds(data.categories))
        if (data.subCategories?.length) setSelectedSubCategories(toIds(data.subCategories))
        if (data.subjects?.length) setSelectedSubjects(toIds(data.subjects))
        if (data.classes?.length) setSelectedClasses(toIds(data.classes))
        if (data.batches?.length) setSelectedBatches(toIds(data.batches))
        if (data.levels?.length) setSelectedLevels(toIds(data.levels))
        if (data.viewCommonExams) setViewCommonExams(true)
      }
    } catch (err) {
      console.error('Error fetching existing preferences:', err)
    }
  }

  const fetchCategories = async () => {
    const token = localStorage.getItem('accessToken')
    const endpoints = [
      '/categories/allowed-for-student',
      '/categories/student-allowed',
      '/categories/list',
      '/categories'
    ]

    for (const endpoint of endpoints) {
      try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        if (response.ok) {
          const data = await response.json()
          const list = Array.isArray(data) ? data : (data?.categories || data?.data || [])
          if (list.length > 0) {
            setCategories(list)
            return
          }
        }
      } catch (err) {
        console.error(`Error fetching categories from ${endpoint}:`, err)
      }
    }
    setCategories([])
  }

  const fetchSubCategories = async () => {
    try {
      const token = localStorage.getItem('accessToken')
      const response = await fetch(`${API_BASE_URL}/sub-categories`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (response.ok) {
        const data = await response.json()
        const list = Array.isArray(data) ? data : (data?.subCategories || data?.subcategories || data?.data || [])
        setSubCategories(list)
      }
    } catch (err) {
      console.error('Error fetching subcategories:', err)
    }
  }

  const fetchSubjects = async () => {
    try {
      const token = localStorage.getItem('accessToken')
      const response = await fetch(`${API_BASE_URL}/subjects/all`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (response.ok) {
        const data = await response.json()
        const list = Array.isArray(data) ? data : (data?.subjects || data?.data || [])
        setSubjects(list)
      }
    } catch (err) {
      console.error('Error fetching subjects:', err)
    }
  }

  const fetchLevels = async () => {
    try {
      const token = localStorage.getItem('accessToken')
      const response = await fetch(`${API_BASE_URL}/levels`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (response.ok) {
        const data = await response.json()
        setLevels(data)
      }
    } catch (err) {
      console.error('Error fetching levels:', err)
    }
  }

  const fetchClasses = async () => {
    try {
      const token = localStorage.getItem('accessToken')
      const response = await fetch(`${API_BASE_URL}/classes`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (response.ok) {
        const data = await response.json()
        setClasses(data)
      }
    } catch (err) {
      console.error('Error fetching classes:', err)
    }
  }

  const fetchBatches = async () => {
    try {
      const token = localStorage.getItem('accessToken')
      const response = await fetch(`${API_BASE_URL}/batches`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (response.ok) {
        const data = await response.json()
        setBatches(data)
      }
    } catch (err) {
      console.error('Error fetching batches:', err)
    }
  }

  const handleSubmit = async () => {
    if (
      selectedCategories.length === 0 && 
      selectedSubCategories.length === 0 && 
      selectedSubjects.length === 0 && 
      selectedClasses.length === 0 && 
      selectedBatches.length === 0 && 
      selectedLevels.length === 0 &&
      !viewCommonExams
    ) {
      setError('Please select at least one preference or filter')
      return
    }

    setLoading(true)
    setError('')

    try {
      const token = localStorage.getItem('accessToken')

      // Save all 6 preferences (categories, subCategories, subjects, classes, batches, levels) to backend
      const prefRes = await fetch(`${API_BASE_URL}/students/preferences`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          categories: selectedCategories,
          subCategories: selectedSubCategories,
          subjects: selectedSubjects,
          classes: selectedClasses,
          batches: selectedBatches,
          levels: selectedLevels,
          viewCommonExams
        })
      })

      if (!prefRes.ok) {
        const errData = await prefRes.json().catch(() => ({}))
        throw new Error(errData.message || 'Failed to save preferences')
      }

      // Save exam filters to localStorage for BrowseQuizzes compatibility
      const filters = {
        level: selectedLevels[0] || null,
        class: selectedClasses[0] || null,
        batch: selectedBatches[0] || null,
        commonExams: viewCommonExams
      }
      localStorage.setItem('studentFilters', JSON.stringify(filters))

      setSuccess('Preferences saved successfully!')
      localStorage.setItem('hasPreferences', 'true')
      setTimeout(() => {
        navigate('/browse-quizzes')
      }, 1500)
    } catch (err) {
      setError('Error saving preferences: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  const toggleSelection = (id, type) => {
    if (type === 'category') {
      setSelectedCategories(prev =>
        prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
      )
    } else if (type === 'subcategory') {
      setSelectedSubCategories(prev =>
        prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
      )
    } else if (type === 'subject') {
      setSelectedSubjects(prev =>
        prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
      )
    } else if (type === 'class') {
      setSelectedClasses(prev =>
        prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
      )
    } else if (type === 'batch') {
      setSelectedBatches(prev =>
        prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
      )
    } else if (type === 'level') {
      setSelectedLevels(prev =>
        prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
      )
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full bg-white rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-8 text-white">
          <div className="text-center">
            <div className="mx-auto w-16 h-16 bg-white rounded-full flex items-center justify-center mb-4">
              <span className="text-blue-600 font-bold text-2xl">M</span>
            </div>
            <h1 className="text-3xl font-bold mb-2">Welcome to Marvellous!</h1>
            <p className="text-blue-100">Let's personalize your learning experience</p>
          </div>
        </div>

        {/* Content */}
        <div className="p-8">
          {error && (
            <div className="mb-4 p-4 rounded-lg bg-red-50 border border-red-200 text-red-700">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 p-4 rounded-lg bg-green-50 border border-green-200 text-green-700 flex items-center gap-2">
              <CheckCircle className="w-5 h-5" />
              {success}
            </div>
          )}

          {/* Tabs */}
          <div className="flex gap-2 mb-6 border-b border-gray-200">
            <button
              onClick={() => setActiveTab('categories')}
              className={`px-6 py-3 font-medium transition-colors ${
                activeTab === 'categories'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Categories ({selectedCategories.length})
            </button>
            <button
              onClick={() => setActiveTab('subcategories')}
              className={`px-6 py-3 font-medium transition-colors ${
                activeTab === 'subcategories'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Subcategories ({selectedSubCategories.length})
            </button>
            <button
              onClick={() => setActiveTab('subjects')}
              className={`px-6 py-3 font-medium transition-colors ${
                activeTab === 'subjects'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Subjects ({selectedSubjects.length})
            </button>
            <button
              onClick={() => setActiveTab('filters')}
              className={`px-6 py-3 font-medium transition-colors ${
                activeTab === 'filters'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Exam Filters
            </button>
          </div>

          {/* Categories Tab */}
          {activeTab === 'categories' && (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {categories.length === 0 ? (
                <p className="text-center text-gray-500 py-8">No categories available</p>
              ) : (
                categories.map((category) => (
                  <div
                    key={category._id}
                    onClick={() => toggleSelection(category._id, 'category')}
                    className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                      selectedCategories.includes(category._id)
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-blue-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {category.image && (
                          <img src={category.image} alt={category.name} className="w-12 h-12 rounded-lg object-cover" />
                        )}
                        <div>
                          <h3 className="font-semibold text-gray-900">{category.name}</h3>
                          {category.description && (
                            <p className="text-sm text-gray-600">{category.description}</p>
                          )}
                        </div>
                      </div>
                      {selectedCategories.includes(category._id) && (
                        <CheckCircle className="w-6 h-6 text-blue-600" />
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Subcategories Tab */}
          {activeTab === 'subcategories' && (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {subCategories.length === 0 ? (
                <p className="text-center text-gray-500 py-8">No subcategories available</p>
              ) : (
                subCategories.map((subCategory) => (
                  <div
                    key={subCategory._id}
                    onClick={() => toggleSelection(subCategory._id, 'subcategory')}
                    className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                      selectedSubCategories.includes(subCategory._id)
                        ? 'border-purple-500 bg-purple-50'
                        : 'border-gray-200 hover:border-purple-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-900">{subCategory.name}</h3>
                        {subCategory.description && (
                          <p className="text-sm text-gray-600">{subCategory.description}</p>
                        )}
                      </div>
                      {selectedSubCategories.includes(subCategory._id) && (
                        <CheckCircle className="w-6 h-6 text-purple-600" />
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Subjects Tab */}
          {activeTab === 'subjects' && (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {subjects.length === 0 ? (
                <p className="text-center text-gray-500 py-8">No subjects available</p>
              ) : (
                subjects.map((subject) => (
                  <div
                    key={subject._id}
                    onClick={() => toggleSelection(subject._id, 'subject')}
                    className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                      selectedSubjects.includes(subject._id)
                        ? 'border-green-500 bg-green-50'
                        : 'border-gray-200 hover:border-green-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-900">{subject.name}</h3>
                        {subject.description && (
                          <p className="text-sm text-gray-600">{subject.description}</p>
                        )}
                      </div>
                      {selectedSubjects.includes(subject._id) && (
                        <CheckCircle className="w-6 h-6 text-green-600" />
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Exam Filters Tab */}
          {activeTab === 'filters' && (
            <div className="space-y-6 max-h-96 overflow-y-auto">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                <p className="text-sm text-blue-800">
                  Select your classes, batches, or levels to find relevant exams. You can select multiple options or view common exams available to all students.
                </p>
              </div>

              {/* Common Exams Toggle */}
              <div className="bg-gradient-to-r from-orange-50 to-red-50 border-2 border-orange-300 rounded-lg p-5">
                <div className="flex items-center gap-4">
                  <input
                    type="checkbox"
                    id="viewCommonExams"
                    checked={viewCommonExams}
                    onChange={(e) => setViewCommonExams(e.target.checked)}
                    className="w-6 h-6 text-orange-600 rounded focus:ring-orange-500 cursor-pointer"
                  />
                  <label htmlFor="viewCommonExams" className="flex-1 cursor-pointer">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">🌍</span>
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">View Common Exams</h3>
                        <p className="text-sm text-gray-700">Show exams that are available to all students regardless of class, batch, or level</p>
                      </div>
                    </div>
                  </label>
                </div>
              </div>

              {!viewCommonExams && (
                <>
                  {/* Select Classes */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">Select Classes</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {classes.length === 0 ? (
                    <p className="text-gray-500 text-sm col-span-2">No classes available</p>
                  ) : (
                    classes.map((cls) => (
                      <div
                        key={cls._id}
                        onClick={() => toggleSelection(cls._id, 'class')}
                        className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                          selectedClasses.includes(cls._id)
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-blue-300'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={selectedClasses.includes(cls._id)}
                            onChange={() => {}}
                            className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
                          />
                          <div className="flex-1">
                            <h4 className="font-semibold text-gray-900">{cls.name}</h4>
                            {cls.description && (
                              <p className="text-sm text-gray-600">{cls.description}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Select Batches */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Select Batches</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {batches.length === 0 ? (
                    <p className="text-gray-500 text-sm col-span-2">No batches available</p>
                  ) : (
                    batches.map((batch) => (
                      <div
                        key={batch._id}
                        onClick={() => toggleSelection(batch._id, 'batch')}
                        className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                          selectedBatches.includes(batch._id)
                            ? 'border-purple-500 bg-purple-50'
                            : 'border-gray-200 hover:border-purple-300'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={selectedBatches.includes(batch._id)}
                            onChange={() => {}}
                            className="w-5 h-5 text-purple-600 rounded focus:ring-purple-500"
                          />
                          <div className="flex-1">
                            <h4 className="font-semibold text-gray-900">{batch.name}</h4>
                            {batch.description && (
                              <p className="text-sm text-gray-600">{batch.description}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Select Levels */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Select Levels</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {levels.length === 0 ? (
                    <p className="text-gray-500 text-sm col-span-2">No levels available</p>
                  ) : (
                    levels.map((level) => (
                      <div
                        key={level._id}
                        onClick={() => toggleSelection(level._id, 'level')}
                        className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                          selectedLevels.includes(level._id)
                            ? 'border-green-500 bg-green-50'
                            : 'border-gray-200 hover:border-green-300'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={selectedLevels.includes(level._id)}
                            onChange={() => {}}
                            className="w-5 h-5 text-green-600 rounded focus:ring-green-500"
                          />
                          <div className="flex-1">
                            <h4 className="font-semibold text-gray-900">{level.name}</h4>
                            {level.description && (
                              <p className="text-sm text-gray-600">{level.description}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {(selectedClasses.length > 0 || selectedBatches.length > 0 || selectedLevels.length > 0) && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-green-800">
                    <CheckCircle className="w-5 h-5" />
                    <p className="text-sm font-medium">
                      {selectedClasses.length + selectedBatches.length + selectedLevels.length} filter(s) selected! These will be saved with your preferences.
                    </p>
                  </div>
                </div>
              )}
              </>
              )}

              {viewCommonExams && (
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-orange-800">
                    <CheckCircle className="w-5 h-5" />
                    <p className="text-sm font-medium">
                      Common exams filter enabled! You will see exams available to all students.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Submit Button */}
          <div className="mt-8 flex gap-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              Skip for Now
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading || (
                selectedCategories.length === 0 && 
                selectedSubCategories.length === 0 && 
                selectedSubjects.length === 0 && 
                selectedClasses.length === 0 && 
                selectedBatches.length === 0 && 
                selectedLevels.length === 0 &&
                !viewCommonExams
              )}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Saving...' : 'Save & Continue'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PreferencesSetup
