import { useState, useEffect } from 'react'
import { 
  Users, 
  Search, 
  Filter, 
  Plus, 
  Edit,
  Trash2,
  Eye,
  UserCheck,
  UserX,
  Mail,
  Phone,
  Calendar,
  MapPin,
  MoreVertical
} from 'lucide-react'

const ManageParents = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [showAddModal, setShowAddModal] = useState(false)
  const [selectedParent, setSelectedParent] = useState(null)
  const [parents, setParents] = useState([])
  const [stats, setStats] = useState({
    totalParents: 0,
    activeParents: 0,
    inactiveParents: 0,
    totalChildren: 0
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  // Get authentication token from localStorage
  const getAuthToken = () => {
    const token = localStorage.getItem('accessToken')
    if (!token) {
      console.error('No access token found in localStorage')
      setError('Authentication required. Please login again.')
      return null
    }
    return token
  }

  // Fetch parent statistics
  const fetchParentStats = async () => {
    try {
      const token = getAuthToken()
      const response = await fetch('https://a2.onetradebot.com/api/users/parent-stats', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      if (response.ok) {
        const statsData = await response.json()
        console.log('Parent stats:', statsData)
        setStats({
          totalParents: statsData.totalParents || 0,
          activeParents: statsData.activeParents || 0,
          inactiveParents: statsData.inactiveParents || 0,
          totalChildren: statsData.totalChildren || 0
        })
      } else {
        const errorData = await response.json().catch(() => ({ message: 'Unknown error' }))
        console.error('Failed to fetch parent stats:', errorData)
      }
    } catch (error) {
      console.error('Error fetching parent stats:', error)
    }
  }

  // Fetch all parents
  const fetchParents = async () => {
    try {
      const token = getAuthToken()
      const queryParams = new URLSearchParams({
        page: currentPage,
        limit: 10,
        status: filterStatus === 'all' ? '' : filterStatus,
        search: searchTerm || ''
      })

      const response = await fetch(`https://a2.onetradebot.com/api/users/all-parents?${queryParams}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      if (response.ok) {
        const data = await response.json()
        console.log('Parents data:', data)
        setParents(data.parents || [])
        setTotalPages(data.totalPages || 1)
      } else {
        const errorData = await response.json().catch(() => ({ message: 'Unknown error' }))
        console.error('Failed to fetch parents:', errorData)
        setError('Failed to fetch parents: ' + (errorData.message || 'Unknown error'))
      }
    } catch (error) {
      console.error('Error fetching parents:', error)
      setError('Failed to fetch parents: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  // View parent details
  const handleViewParent = async (parentId) => {
    try {
      const token = getAuthToken()
      const response = await fetch(`https://a2.onetradebot.com/api/users/parent-details/${parentId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      if (response.ok) {
        const parentDetails = await response.json()
        const childrenNames = parentDetails.children?.map(c => c.name).join(', ') || 'No children'
        const info = `
Parent Details:
Name: ${parentDetails.name || 'N/A'}
Email: ${parentDetails.email || 'N/A'}
Phone: ${parentDetails.phone || 'N/A'}
Location: ${parentDetails.location || 'N/A'}
Status: ${parentDetails.isActive ? 'Active' : 'Inactive'}
Children: ${childrenNames}
Created: ${parentDetails.createdAt ? new Date(parentDetails.createdAt).toLocaleDateString() : 'N/A'}
        `
        alert(info)
      } else {
        alert('Failed to fetch parent details')
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Error fetching parent details')
    }
  }

  // Toggle parent status
  const handleToggleStatus = async (parentId, currentStatus) => {
    const action = currentStatus ? 'deactivate' : 'activate'
    if (confirm(`Are you sure you want to ${action} this parent?`)) {
      try {
        const token = getAuthToken()
        const response = await fetch(`https://a2.onetradebot.com/api/users/parent-status/${parentId}`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ action })
        })

        if (response.ok) {
          alert(`Parent ${action}d successfully!`)
          fetchParentStats()
          fetchParents()
        } else {
          const errorData = await response.json().catch(() => ({ message: 'Unknown error' }))
          alert(`Failed to ${action} parent: ${errorData.message}`)
        }
      } catch (error) {
        console.error('Error:', error)
        alert('Error updating parent status')
      }
    }
  }

  // Delete parent
  const handleDeleteParent = async (parentId) => {
    if (confirm('Are you sure you want to delete this parent? This action cannot be undone.')) {
      try {
        const token = getAuthToken()
        
        // Find parent for optimistic update
        const deletedParent = parents.find(p => p._id === parentId)
        
        const response = await fetch(`https://a2.onetradebot.com/api/users/parent-delete/${parentId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        })

        if (response.ok) {
          // Immediate UI update
          setParents(prev => prev.filter(p => p._id !== parentId))
          
          // Update stats
          if (deletedParent) {
            setStats(prev => ({
              ...prev,
              totalParents: Math.max(0, prev.totalParents - 1),
              activeParents: deletedParent.isActive ? Math.max(0, prev.activeParents - 1) : prev.activeParents,
              inactiveParents: !deletedParent.isActive ? Math.max(0, prev.inactiveParents - 1) : prev.inactiveParents,
              totalChildren: Math.max(0, prev.totalChildren - (deletedParent.totalChildren || 0))
            }))
          }
          
          alert('Parent deleted successfully!')
          
          // Sync with server
          setTimeout(() => {
            fetchParentStats()
            fetchParents()
          }, 300)
        } else {
          const errorData = await response.json().catch(() => ({ message: 'Unknown error' }))
          alert(`Failed to delete parent: ${errorData.message}`)
        }
      } catch (error) {
        console.error('Error:', error)
        alert('Error deleting parent')
      }
    }
  }

  // Load data on mount and filter changes
  useEffect(() => {
    setLoading(true)
    fetchParentStats()
    fetchParents()
  }, [currentPage, filterStatus])

  // Debounced search
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setCurrentPage(1)
      fetchParents()
    }, 500)
    return () => clearTimeout(timeoutId)
  }, [searchTerm])

  // Initial stats fetch
  useEffect(() => {
    fetchParentStats()
  }, [])

  const getStatusColor = (isActive) => {
    return isActive 
      ? 'bg-green-100 text-green-800' 
      : 'bg-red-100 text-red-800'
  }

  const getStatusIcon = (isActive) => {
    return isActive ? UserCheck : UserX
  }

  // Loading state
  if (loading) {
    return (
      <div className="w-full min-w-0 max-w-full overflow-x-hidden p-2 space-y-3 sm:p-4 sm:space-y-6">
        <div className="w-full min-w-0 flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading parents...</p>
          </div>
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="w-full min-w-0 max-w-full overflow-x-hidden p-2 space-y-3 sm:p-4 sm:space-y-6">
        <div className="w-full min-w-0 bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="text-center">
            <h3 className="text-lg font-medium text-red-800 mb-2">Error Loading Data</h3>
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={() => { setError(''); setLoading(true); fetchParentStats(); fetchParents(); }}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full min-w-0 max-w-full overflow-x-hidden p-2 space-y-3 sm:p-4 sm:space-y-6">
      {/* Header */}
      <div className="w-full min-w-0 flex flex-col space-y-3 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <div className="min-w-0 flex-1">
          <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 truncate">Manage Parents</h1>
          <p className="text-xs sm:text-sm md:text-base text-gray-600 mt-1 truncate">Oversee and manage parent accounts and their children</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="flex items-center justify-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors w-full sm:w-auto shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span className="text-sm">Add Parent</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="w-full min-w-0 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <div className="w-full min-w-0 bg-white rounded-xl p-2 sm:p-3 card-shadow">
          <div className="flex items-center justify-between">
            <div className="min-w-0 flex-1 pr-2">
              <p className="text-xs font-medium text-gray-600 truncate">Total Parents</p>
              <p className="text-lg sm:text-xl font-bold text-gray-900 mt-1">{stats.totalParents}</p>
            </div>
            <div className="bg-blue-500 p-2 rounded-lg w-8 h-8 sm:w-10 sm:h-10 shrink-0 flex items-center justify-center">
              <Users className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
          </div>
        </div>

        <div className="w-full min-w-0 bg-white rounded-xl p-2 sm:p-3 card-shadow">
          <div className="flex items-center justify-between">
            <div className="min-w-0 flex-1 pr-2">
              <p className="text-xs font-medium text-gray-600 truncate">Active Parents</p>
              <p className="text-lg sm:text-xl font-bold text-gray-900 mt-1">{stats.activeParents}</p>
            </div>
            <div className="bg-green-500 p-2 rounded-lg w-8 h-8 sm:w-10 sm:h-10 shrink-0 flex items-center justify-center">
              <UserCheck className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
          </div>
        </div>

        <div className="w-full min-w-0 bg-white rounded-xl p-2 sm:p-3 card-shadow">
          <div className="flex items-center justify-between">
            <div className="min-w-0 flex-1 pr-2">
              <p className="text-xs font-medium text-gray-600 truncate">Inactive Parents</p>
              <p className="text-lg sm:text-xl font-bold text-gray-900 mt-1">{stats.inactiveParents}</p>
            </div>
            <div className="bg-red-500 p-2 rounded-lg w-8 h-8 sm:w-10 sm:h-10 shrink-0 flex items-center justify-center">
              <UserX className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
          </div>
        </div>

        <div className="w-full min-w-0 bg-white rounded-xl p-2 sm:p-3 card-shadow">
          <div className="flex items-center justify-between">
            <div className="min-w-0 flex-1 pr-2">
              <p className="text-xs font-medium text-gray-600 truncate">Total Children</p>
              <p className="text-lg sm:text-xl font-bold text-gray-900 mt-1">{stats.totalChildren}</p>
            </div>
            <div className="bg-purple-500 p-2 rounded-lg w-8 h-8 sm:w-10 sm:h-10 shrink-0 flex items-center justify-center">
              <Users className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="w-full min-w-0 bg-white rounded-xl p-2 sm:p-3 card-shadow">
        <div className="w-full min-w-0 flex flex-col space-y-3 md:flex-row md:items-center md:space-y-0 md:space-x-3">
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search parents by name, email, or children..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none w-full text-xs sm:text-sm"
            />
          </div>
          <div className="flex flex-col space-y-2 sm:flex-row sm:items-center sm:space-y-0 sm:space-x-2 shrink-0">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-2 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-xs sm:text-sm w-full sm:w-auto"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <button className="flex items-center justify-center space-x-1 px-2 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-xs sm:text-sm">
              <Filter className="w-3 h-3 sm:w-4 sm:h-4" />
              <span>More Filters</span>
            </button>
          </div>
        </div>
      </div>

      {/* Parents Table */}
      <div className="w-full min-w-0 bg-white rounded-xl card-shadow overflow-hidden">
        <div className="px-3 sm:px-4 py-3 border-b border-gray-200">
          <h2 className="text-base sm:text-lg font-semibold text-gray-900">Parents List</h2>
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Parent</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Children</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Login</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {parents.map((parent) => {
                const StatusIcon = getStatusIcon(parent.isActive)
                const childrenNames = parent.children?.map(c => typeof c === 'object' ? c.name : c) || []
                return (
                  <tr key={parent._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-medium">
                          {(parent.name || 'P').split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{parent.name || 'Unknown'}</div>
                          <div className="text-sm text-gray-500">Parent</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <div className="flex items-center text-sm text-gray-900">
                          <Mail className="w-4 h-4 mr-2 text-gray-400" />
                          {parent.email || 'N/A'}
                        </div>
                        <div className="flex items-center text-sm text-gray-500">
                          <Phone className="w-4 h-4 mr-2 text-gray-400" />
                          {parent.phone || 'N/A'}
                        </div>
                        <div className="flex items-center text-sm text-gray-500">
                          <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                          {parent.location || 'N/A'}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {parent.totalChildren || 0} {(parent.totalChildren || 0) === 1 ? 'Child' : 'Children'}
                        </div>
                        <div className="text-sm text-gray-500 mt-1">
                          {childrenNames.length > 0 ? childrenNames.join(', ') : 'No children linked'}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(parent.isActive)}`}>
                        <StatusIcon className="w-3 h-3 mr-1" />
                        {parent.isActive ? 'active' : 'inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">{parent.lastLogin ? new Date(parent.lastLogin).toLocaleDateString() : 'Never'}</div>
                      <div className="text-sm text-gray-500">
                        Joined {parent.createdAt ? new Date(parent.createdAt).toLocaleDateString() : 'N/A'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <button 
                          onClick={() => handleViewParent(parent._id)}
                          className="text-blue-600 hover:text-blue-800"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleToggleStatus(parent._id, parent.isActive)}
                          className={parent.isActive ? "text-red-400 hover:text-red-600" : "text-green-400 hover:text-green-600"}
                        >
                          {parent.isActive ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                        </button>
                        <button 
                          onClick={() => handleDeleteParent(parent._id)}
                          className="text-red-400 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden w-full min-w-0 p-2 space-y-2">
          {parents.map((parent) => {
            const StatusIcon = getStatusIcon(parent.isActive)
            const childrenNames = parent.children?.map(c => typeof c === 'object' ? c.name : c) || []
            return (
              <div key={parent._id} className="w-full min-w-0 bg-gray-50 rounded-lg p-2 space-y-2">
                {/* Parent Header */}
                <div className="w-full min-w-0 flex items-start justify-between">
                  <div className="flex items-center min-w-0 flex-1 pr-2">
                    <div className="w-7 h-7 bg-blue-600 text-white rounded-full flex items-center justify-center font-medium shrink-0">
                      {(parent.name || 'P').split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </div>
                    <div className="ml-2 min-w-0 flex-1">
                      <p className="text-xs font-medium text-gray-900 truncate">{parent.name || 'Unknown'}</p>
                      <p className="text-xs text-gray-500 truncate">Parent</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-1 shrink-0">
                    <button 
                      onClick={() => handleViewParent(parent._id)}
                      className="p-1 text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                    >
                      <Eye className="w-3 h-3" />
                    </button>
                    <button 
                      onClick={() => handleToggleStatus(parent._id, parent.isActive)}
                      className={`p-1 ${parent.isActive ? 'text-red-400 hover:bg-red-50' : 'text-green-400 hover:bg-green-50'} rounded-md transition-colors`}
                    >
                      {parent.isActive ? <UserX className="w-3 h-3" /> : <UserCheck className="w-3 h-3" />}
                    </button>
                    <button 
                      onClick={() => handleDeleteParent(parent._id)}
                      className="p-1 text-red-400 hover:bg-red-50 rounded-md transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Contact Info */}
                <div className="w-full min-w-0 space-y-1">
                  <div className="flex items-center text-xs text-gray-900 min-w-0">
                    <Mail className="w-2.5 h-2.5 mr-1 text-gray-400 shrink-0" />
                    <span className="truncate">{parent.email || 'N/A'}</span>
                  </div>
                  <div className="flex items-center text-xs text-gray-500 min-w-0">
                    <Phone className="w-2.5 h-2.5 mr-1 text-gray-400 shrink-0" />
                    <span className="truncate">{parent.phone || 'N/A'}</span>
                  </div>
                  <div className="flex items-center text-xs text-gray-500 min-w-0">
                    <MapPin className="w-2.5 h-2.5 mr-1 text-gray-400 shrink-0" />
                    <span className="truncate">{parent.location || 'N/A'}</span>
                  </div>
                </div>

                {/* Children Info */}
                <div className="w-full min-w-0">
                  <p className="text-xs font-medium text-gray-900">
                    {parent.totalChildren || 0} {(parent.totalChildren || 0) === 1 ? 'Child' : 'Children'}
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    {childrenNames.length > 0 ? childrenNames.join(', ') : 'No children linked'}
                  </p>
                </div>

                {/* Status and Footer */}
                <div className="w-full min-w-0 flex justify-between items-center border-t pt-2">
                  <span className={`inline-flex items-center px-1 py-0.5 rounded-full text-xs font-medium ${getStatusColor(parent.isActive)}`}>
                    <StatusIcon className="w-2.5 h-2.5 mr-1" />
                    {parent.isActive ? 'active' : 'inactive'}
                  </span>
                  <div className="text-xs text-gray-500 text-right min-w-0">
                    <div className="truncate">Last: {parent.lastLogin ? new Date(parent.lastLogin).toLocaleDateString() : 'Never'}</div>
                    <div className="truncate">Joined: {parent.createdAt ? new Date(parent.createdAt).toLocaleDateString() : 'N/A'}</div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Pagination */}
      <div className="w-full min-w-0 bg-white rounded-xl p-2 sm:p-3 card-shadow">
        <div className="w-full min-w-0 flex flex-col space-y-2 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
          <div className="text-xs text-gray-700 text-center sm:text-left truncate">
            Showing {parents.length} parents (Page {currentPage} of {totalPages})
          </div>
          <div className="flex items-center justify-center space-x-1 shrink-0">
            <button 
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              className={`px-1.5 py-1 border border-gray-300 rounded-lg text-xs ${currentPage === 1 ? 'text-gray-300 cursor-not-allowed' : 'hover:bg-gray-50'}`}
            >
              Previous
            </button>
            <span className="px-1.5 py-1 bg-blue-600 text-white rounded-lg text-xs">{currentPage}</span>
            {totalPages > currentPage && (
              <button 
                onClick={() => setCurrentPage(prev => prev + 1)}
                className="px-1.5 py-1 border border-gray-300 rounded-lg text-xs hover:bg-gray-50"
              >
                {currentPage + 1}
              </button>
            )}
            <button 
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              className={`px-1.5 py-1 border border-gray-300 rounded-lg text-xs ${currentPage === totalPages ? 'text-gray-300 cursor-not-allowed' : 'hover:bg-gray-50'}`}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ManageParents