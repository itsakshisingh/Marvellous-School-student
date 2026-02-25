import { AlertCircle, BookOpen, CheckCircle, Layers, Loader, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

const API_BASE_URL = 'https://marv.bhoomi.cloud/api'

const SetupPreferences = () => {
  const navigate = useNavigate()

  // Filter state for exam selection
  const [filterType, setFilterType] = useState('') // 'custom', 'common'
  const [selectedLevel, setSelectedLevel] = useState('')
  const [selectedClass, setSelectedClass] = useState('')
  const [selectedBatch, setSelectedBatch] = useState('')
  
  // Options for filters
  const [levels, setLevels] = useState([])
  const [classes, setClasses] = useState([])
  const [batches, setBatches] = useState([])
  const [loadingFilters, setLoadingFilters] = useState(false)
  
  // UI state
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [showSuccessMessage, setShowSuccessMessage] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  // Fetch levels, classes, batches on component mount
  useEffect(() => {
    fetchFilters()
  }, [])

  const fetchFilters = async () => {
    setLoadingFilters(true)
    try {
      // Fetch levels
      const levelsResponse = await fetch(`${API_BASE_URL}/levels`)
      if (levelsResponse.ok) {
        const levelsData = await levelsResponse.json()
        setLevels(Array.isArray(levelsData) ? levelsData : levelsData.levels || [])
      }

      // Fetch classes
      const classesResponse = await fetch(`${API_BASE_URL}/classes`)
      if (classesResponse.ok) {
        const classesData = await classesResponse.json()
        setClasses(Array.isArray(classesData) ? classesData : classesData.classes || [])
      }

      // Fetch batches
      const batchesResponse = await fetch(`${API_BASE_URL}/batches`)
      if (batchesResponse.ok) {
        const batchesData = await batchesResponse.json()
        setBatches(Array.isArray(batchesData) ? batchesData : batchesData.batches || [])
      }
    } catch (err) {
      console.error('Error fetching filters:', err)
      setError('Failed to load options. Please refresh the page.')
    } finally {
      setLoadingFilters(false)
    }
  }

  // Save preferences and navigate to login
  const savePreferences = async () => {
    // Validate that at least one option is selected
    if (!selectedClass && !selectedBatch && !selectedLevel && filterType !== 'common') {
      setError('Please select at least one preference (Level, Class, Batch, or Common Exams)')
      return
    }

    try {
      setSaving(true)
      setError(null)

      // Prepare the filter data to save
      const filterData = {}
      
      if (selectedClass) filterData.class = selectedClass
      if (selectedBatch) filterData.batch = selectedBatch
      if (selectedLevel) filterData.level = selectedLevel
      if (filterType === 'common') filterData.commonExams = true

      console.log('💾 Saving preferences:', filterData)

      // Save to localStorage
      localStorage.setItem('studentFilters', JSON.stringify(filterData))

      // Also save to examPreferences for backward compatibility
      localStorage.setItem('examPreferences', JSON.stringify({
        levels: selectedLevel ? [selectedLevel] : [],
        classes: selectedClass ? [selectedClass] : [],
        batches: selectedBatch ? [selectedBatch] : [],
        commonExams: filterType === 'common'
      }))

      // Show success message
      setSuccessMessage('✅ Your preferences have been saved successfully!')
      setShowSuccessMessage(true)

      // Redirect to login after 2 seconds
      setTimeout(() => {
        navigate('/login')
      }, 2000)

    } catch (err) {
      console.error('Error saving preferences:', err)
      setError('Failed to save preferences. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  // Skip preferences and go to login
  const skipPreferences = () => {
    navigate('/login')
  }

  if (loadingFilters) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="text-center">
          <Loader className="w-12 h-12 animate-spin text-blue-500 mx-auto mb-4" />
          <p className="text-gray-600">Loading options...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center mb-4">
            <CheckCircle className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome! 🎉
          </h1>
          <p className="text-lg text-gray-600">
            Your account has been created successfully. Now, let's personalize your exam preferences.
          </p>
          <p className="text-sm text-gray-500 mt-2">
            (You can update these preferences anytime from your dashboard)
          </p>
        </div>

        {/* Success Message */}
        {showSuccessMessage && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center space-x-3">
            <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
            <p className="text-green-800 font-medium">{successMessage}</p>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-3">
            <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {/* Preferences Form */}
        <div className="bg-white rounded-xl shadow-lg p-8 space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Select Your Exam Preferences
            </h2>
            <p className="text-sm text-gray-600 mb-6">
              Choose which types of exams you want to see. This helps us show you relevant content.
            </p>
          </div>

          {/* Common Exams Option */}
          <div className="border-2 border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
            <label className="flex items-start space-x-3 cursor-pointer">
              <input
                type="checkbox"
                checked={filterType === 'common'}
                onChange={(e) => {
                  if (e.target.checked) {
                    setFilterType('common')
                  } else {
                    setFilterType('')
                  }
                }}
                className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500 mt-1"
              />
              <div className="flex-1">
                <div className="flex items-center space-x-2">
                  <BookOpen className="w-5 h-5 text-blue-600" />
                  <span className="font-semibold text-gray-900">Common Exams</span>
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  Access exams that are available to all students regardless of level, class, or batch
                </p>
              </div>
            </label>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-white text-gray-500">OR</span>
            </div>
          </div>

          {/* Custom Filters */}
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900 flex items-center space-x-2">
              <Layers className="w-5 h-5 text-purple-600" />
              <span>Select Specific Filters</span>
            </h3>

            {/* Level Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Level <span className="text-gray-400">(Optional)</span>
              </label>
              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option value="">Select a level...</option>
                {levels.map(level => (
                  <option key={level._id} value={level._id}>
                    {level.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Class Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Class <span className="text-gray-400">(Optional)</span>
              </label>
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              >
                <option value="">Select a class...</option>
                {classes.map(cls => (
                  <option key={cls._id} value={cls._id}>
                    {cls.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Batch Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Batch <span className="text-gray-400">(Optional)</span>
              </label>
              <select
                value={selectedBatch}
                onChange={(e) => setSelectedBatch(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
              >
                <option value="">Select a batch...</option>
                {batches.map(batch => (
                  <option key={batch._id} value={batch._id}>
                    {batch.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={skipPreferences}
              className="text-gray-600 hover:text-gray-900 font-medium"
              disabled={saving}
            >
              Skip for now
            </button>
            
            <button
              type="button"
              onClick={savePreferences}
              disabled={saving}
              className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <CheckCircle className="w-5 h-5" />
                  <span>Save & Continue to Login</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Info Box */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-blue-800">
              <p className="font-medium mb-1">💡 Pro Tip:</p>
              <p>You can change these preferences anytime from the "My Preferences" section in your dashboard.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SetupPreferences
