import { useState, useEffect } from 'react'
import { 
  Search, 
  Filter, 
  Plus, 
  Eye, 
  Edit, 
  Trash2, 
  MoreHorizontal,
  UserCheck,
  UserX,
  Mail,
  Phone,
  Calendar
} from 'lucide-react'

const ManageUsers = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedFilter, setSelectedFilter] = useState('all')
  const [selectedUsers, setSelectedUsers] = useState([])
  const [users, setUsers] = useState([])
  const [stats, setStats] = useState({
    totalStudents: 0,
    activeStudents: 0,
    inactiveStudents: 0,
    newStudents: 0
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [editingUser, setEditingUser] = useState(null)
  const [editFormData, setEditFormData] = useState({
    name: '',
    email: '',
    role: '',
    isActive: true
  })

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

  // Fetch student statistics
  const fetchUserStats = async () => {
    try {
      const token = getAuthToken()
      console.log('Fetching student stats...')
      
      const response = await fetch('https://a2.onetradebot.com/api/users/student-stats', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      if (response.ok) {
        const statsData = await response.json()
        console.log('Student stats data:', statsData)
        setStats({
          totalStudents: statsData.totalStudents || 0,
          activeStudents: statsData.activeStudents || 0,
          inactiveStudents: statsData.inactiveStudents || 0,
          newStudents: statsData.newStudents || 0
        })
      } else {
        const errorData = await response.json().catch(() => ({ message: 'Unknown error' }))
        console.error('Failed to fetch student stats:', errorData)
        setError('Failed to fetch student stats: ' + (errorData.message || 'Unknown error'))
      }
    } catch (error) {
      console.error('Error fetching student stats:', error)
      setError('Failed to fetch student stats: ' + error.message)
    }
  }

  // Fetch all students
  const fetchUsers = async () => {
    try {
      const token = getAuthToken()
      const queryParams = new URLSearchParams({
        page: currentPage,
        limit: 10,
        status: ['active', 'inactive'].includes(selectedFilter) ? selectedFilter : 'all',
        search: searchTerm || ''
      })

      console.log('Fetching students with params:', queryParams.toString())
      
      const response = await fetch(`https://a2.onetradebot.com/api/users/all-students?${queryParams}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      if (response.ok) {
        const userData = await response.json()
        console.log('Users data:', userData)
        setUsers(userData.users || [])
        setTotalPages(userData.totalPages || 1)
      } else {
        const errorData = await response.json().catch(() => ({ message: 'Unknown error' }))
        console.error('Failed to fetch users:', errorData)
        setError('Failed to fetch users: ' + (errorData.message || 'Unknown error'))
      }
    } catch (error) {
      console.error('Error fetching users:', error)
      setError('Failed to fetch users: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  // Handle view student details
  const handleViewUser = async (userId) => {
    try {
      const token = getAuthToken()
      console.log('Fetching student details for:', userId)
      
      const response = await fetch(`https://a2.onetradebot.com/api/users/student-details/${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      if (response.ok) {
        const userDetails = await response.json()
        console.log('Student details:', userDetails)
        // Create a nice formatted display of student details
        const userInfo = `
Student Details:
Name: ${userDetails.name || 'N/A'}
Email: ${userDetails.email || 'N/A'}
Status: ${userDetails.isActive ? 'Active' : 'Inactive'}
Quizzes Attempted: ${userDetails.quizzesAttempted || 0}
Average Score: ${userDetails.avgScore || 0}%
Created: ${userDetails.createdAt ? new Date(userDetails.createdAt).toLocaleDateString() : 'N/A'}
Updated: ${userDetails.updatedAt ? new Date(userDetails.updatedAt).toLocaleDateString() : 'N/A'}
        `
        alert(userInfo)
      } else {
        const errorData = await response.json().catch(() => ({ message: 'Unknown error' }))
        alert(`Failed to fetch student details: ${errorData.message || 'Unknown error'}`)
      }
    } catch (error) {
      console.error('Error fetching student details:', error)
      alert('Error fetching student details: Network error')
    }
  }

  // Handle toggle student status
  const handleToggleStatus = async (userId, currentStatus) => {
    try {
      // Determine action based on current status
      const action = currentStatus === 'active' ? 'deactivate' : 'activate'
      const actionText = currentStatus === 'active' ? 'deactivate' : 'activate'
      
      if (confirm(`Are you sure you want to ${actionText} this student?`)) {
        const token = getAuthToken()
        console.log(`${actionText}ing student:`, userId)
        
        const response = await fetch(`https://a2.onetradebot.com/api/users/student-status/${userId}`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ action })
        })

        if (response.ok) {
          const result = await response.json()
          console.log(`Student ${actionText}d successfully:`, result)
          alert(`Student ${actionText}d successfully!`)
          // Refresh data
          fetchUserStats()
          fetchUsers()
        } else {
          const errorData = await response.json().catch(() => ({ message: 'Unknown error' }))
          alert(`Failed to ${actionText} student: ${errorData.message || 'Unknown error'}`)
        }
      }
    } catch (error) {
      console.error('Error updating student status:', error)
      alert('Error updating student status: Network error')
    }
  }

  // Handle delete student
  const handleDeleteUser = async (userId) => {
    try {
      if (confirm('Are you sure you want to delete this student? This action cannot be undone.')) {
        const token = getAuthToken()
        console.log('Deleting student:', userId)
        
        const response = await fetch(`https://a2.onetradebot.com/api/users/student-delete/${userId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        })

        if (response.ok) {
          const result = await response.json()
          console.log('Student deleted successfully:', result)
          alert('Student deleted successfully!')
          // Refresh data
          fetchUserStats()
          fetchUsers()
        } else {
          const errorData = await response.json().catch(() => ({ message: 'Unknown error' }))
          alert(`Failed to delete student: ${errorData.message || 'Unknown error'}`)
        }
      }
    } catch (error) {
      console.error('Error deleting student:', error)
      alert('Error deleting student: Network error')
    }
  }

  // Handle edit user
  const handleEditUser = (user) => {
    setEditingUser(user)
    setEditFormData({
      name: user.name || user.fullName || '',
      email: user.email || '',
      role: user.role || 'user',
      isActive: user.isActive || false
    })
  }

  // Handle update user
  const handleUpdateUser = async () => {
    try {
      const token = getAuthToken()
      console.log('Updating user:', editingUser._id)
      
      const response = await fetch(`https://a2.onetradebot.com/api/users/update/${editingUser._id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editFormData)
      })

      if (response.ok) {
        const result = await response.json()
        console.log('User updated successfully:', result)
        alert('User updated successfully!')
        setEditingUser(null)
        setEditFormData({ name: '', email: '', role: '', isActive: true })
        // Refresh data
        fetchUserStats()
        fetchUsers()
      } else {
        const errorData = await response.json().catch(() => ({ message: 'Unknown error' }))
        alert(`Failed to update user: ${errorData.message || 'Unknown error'}`)
      }
    } catch (error) {
      console.error('Error updating user:', error)
      alert('Error updating user: Network error')
    }
  }

  // Close edit modal
  const closeEditModal = () => {
    setEditingUser(null)
    setEditFormData({ name: '', email: '', role: '', isActive: true })
  }

  // Load data on component mount and when filters change
  useEffect(() => {
    setLoading(true)
    fetchUserStats()
    fetchUsers()
  }, [currentPage, selectedFilter])

  // Debounced search effect
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchTerm !== '') {
        setCurrentPage(1) // Reset to first page when searching
        setLoading(true)
        fetchUsers()
      }
    }, 500) // 500ms delay for search

    return () => clearTimeout(timeoutId)
  }, [searchTerm])

  // Initial stats fetch (only once)
  useEffect(() => {
    fetchUserStats()
  }, [])

  // Stats array with dynamic data
  const statsArray = [
    { title: 'Total Students', value: stats.totalStudents, change: '+12%', color: 'bg-blue-500' },
    { title: 'Active Students', value: stats.activeStudents, change: '+8%', color: 'bg-green-500' },
    { title: 'Inactive Students', value: stats.inactiveStudents, change: '+2', color: 'bg-red-500' },
    { title: 'New This Month', value: stats.newStudents, change: '+5%', color: 'bg-purple-500' }
  ]

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800'
      case 'inactive': return 'bg-red-100 text-red-800'
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin': return 'bg-blue-100 text-blue-800'
      case 'teacher': return 'bg-purple-100 text-purple-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  // Use server-filtered users directly
  const filteredUsers = users

  // Loading state
  if (loading) {
    return (
      <div className="w-full min-w-0 max-w-full overflow-x-hidden p-2 space-y-3 sm:p-4 sm:space-y-6">
        <div className="w-full min-w-0 flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading students...</p>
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
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-red-800 mb-2">Error Loading Data</h3>
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={() => {
                setError('')
                setLoading(true)
                fetchUserStats()
                fetchUsers()
              }}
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
          <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 truncate">Manage Students</h1>
          <p className="text-xs sm:text-sm md:text-base text-gray-600 mt-1 truncate">Monitor and manage all platform students</p>
        </div>
        <button className="flex items-center justify-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors w-full sm:w-auto shrink-0">
          <Plus className="w-4 h-4" />
          <span className="text-sm">Add Student</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="w-full min-w-0 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {statsArray.map((stat, index) => (
          <div key={index} className="w-full min-w-0 bg-white rounded-xl p-2 sm:p-3 card-shadow">
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1 pr-2">
                <p className="text-xs font-medium text-gray-600 truncate">{stat.title}</p>
                <p className="text-lg sm:text-xl font-bold text-gray-900 mt-1">{stat.value}</p>
                <p className="text-xs text-green-600 mt-1">{stat.change}</p>
              </div>
              <div className={`${stat.color} p-2 rounded-lg w-8 h-8 sm:w-10 sm:h-10 shrink-0`}></div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters and Search */}
      <div className="w-full min-w-0 bg-white rounded-xl p-2 sm:p-3 card-shadow">
        <div className="w-full min-w-0 flex flex-col space-y-3 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
          <div className="w-full min-w-0 flex flex-col space-y-2 sm:flex-row sm:items-center sm:space-y-0 sm:space-x-2 sm:flex-1">
            <div className="w-full min-w-0 relative sm:flex-1 sm:max-w-xs">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search students..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full min-w-0 pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-xs sm:text-sm"
              />
            </div>
            <select
              value={selectedFilter}
              onChange={(e) => setSelectedFilter(e.target.value)}
              className="w-full sm:w-auto min-w-0 px-2 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-xs sm:text-sm"
            >
              <option value="all">All Students</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          
          <div className="w-full min-w-0 flex flex-col space-y-2 sm:w-auto sm:flex-row sm:items-center sm:space-y-0 sm:space-x-2">
            <button className="flex items-center justify-center space-x-1 px-2 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-xs sm:text-sm">
              <Filter className="w-3 h-3 sm:w-4 sm:h-4" />
              <span>More Filters</span>
            </button>
            <button className="flex items-center justify-center space-x-1 px-2 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-xs sm:text-sm">
              <span>Export</span>
            </button>
          </div>
        </div>
      </div>

      {/* Students Table */}
      <div className="w-full min-w-0 bg-white rounded-xl card-shadow overflow-hidden">
        {/* Desktop Table View */}
        <div className="hidden md:block w-full min-w-0 overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <input type="checkbox" className="rounded border-gray-300" />
                </th>
                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase tracking-wider">Performance</th>
                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase tracking-wider">Join Date</th>
                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase tracking-wider">Last Active</th>
                <th className="text-left py-3 px-6 text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredUsers.map((user) => (
                <tr key={user._id || user.id} className="hover:bg-gray-50 transition-colors">
                  <td className="py-4 px-6">
                    <input type="checkbox" className="rounded border-gray-300" />
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                        <span className="text-white font-medium text-sm">
                          {(user.name || user.fullName || 'U').split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </span>
                      </div>
                      <div className="ml-3">
                        <p className="text-sm font-medium text-gray-900">{user.name || user.fullName || 'Unknown'}</p>
                        <div className="flex items-center space-x-1 text-xs text-gray-500">
                          <Mail className="w-3 h-3" />
                          <span>{user.email || 'No email'}</span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRoleColor(user.role)}`}>
                      {user.role || 'user'}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(user.isActive ? 'active' : 'inactive')}`}>
                      {user.isActive ? 'active' : 'inactive'}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <div className="text-sm">
                      <p className="text-gray-900">{user.quizzesCount || 0} quizzes</p>
                      <p className="text-gray-500">{user.studentsCount || 0} students</p>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center space-x-1 text-sm text-gray-500">
                      <Calendar className="w-3 h-3" />
                      <span>{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Unknown'}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <span className="text-sm text-gray-500">{user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'Never'}</span>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center space-x-2">
                      <button 
                        onClick={() => handleViewUser(user._id)}
                        className="p-1 text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleEditUser(user)}
                        className="p-1 text-gray-600 hover:bg-gray-50 rounded-md transition-colors"
                        title="Edit User"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      {(user.status === 'pending' || !user.isActive) && (
                        <button 
                          onClick={() => handleToggleStatus(user._id, user.isActive ? 'active' : 'inactive')}
                          className="p-1 text-green-600 hover:bg-green-50 rounded-md transition-colors"
                          title="Approve/Activate User"
                        >
                          <UserCheck className="w-4 h-4" />
                        </button>
                      )}
                      {user.isActive && (
                        <button 
                          onClick={() => handleToggleStatus(user._id, 'active')}
                          className="p-1 text-red-600 hover:bg-red-50 rounded-md transition-colors"
                          title="Deactivate User"
                        >
                          <UserX className="w-4 h-4" />
                        </button>
                      )}
                      <button 
                        onClick={() => handleDeleteUser(user._id)}
                        className="p-1 text-red-600 hover:bg-red-50 rounded-md transition-colors"
                        title="Delete User"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden w-full min-w-0 p-2 space-y-2">
          {filteredUsers.map((user) => (
            <div key={user.id} className="w-full min-w-0 bg-gray-50 rounded-lg p-2 space-y-2">
              <div className="w-full min-w-0 flex items-start justify-between">
                <div className="flex items-center min-w-0 flex-1 pr-2">
                  <input type="checkbox" className="rounded border-gray-300 mr-2 shrink-0" />
                  <div className="w-7 h-7 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center mr-2 shrink-0">
                    <span className="text-white font-medium text-xs">
                      {(user.name || user.fullName || 'U').split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-gray-900 truncate">{user.name || user.fullName || 'Unknown'}</p>
                    <div className="flex items-center space-x-1 text-xs text-gray-500">
                      <Mail className="w-2.5 h-2.5 shrink-0" />
                      <span className="truncate text-xs">{user.email || 'No email'}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-1 shrink-0">
                  <button 
                    onClick={() => handleViewUser(user._id)}
                    className="p-1 text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                    title="View Details"
                  >
                    <Eye className="w-3 h-3" />
                  </button>
                  <button 
                    onClick={() => handleEditUser(user)}
                    className="p-1 text-gray-600 hover:bg-gray-50 rounded-md transition-colors"
                    title="Edit User"
                  >
                    <Edit className="w-3 h-3" />
                  </button>
                  {(user.status === 'pending' || !user.isActive) && (
                    <button 
                      onClick={() => handleToggleStatus(user._id, user.isActive ? 'active' : 'inactive')}
                      className="p-1 text-green-600 hover:bg-green-50 rounded-md transition-colors"
                      title="Approve/Activate User"
                    >
                      <UserCheck className="w-3 h-3" />
                    </button>
                  )}
                  {user.isActive && (
                    <button 
                      onClick={() => handleToggleStatus(user._id, 'active')}
                      className="p-1 text-red-600 hover:bg-red-50 rounded-md transition-colors"
                      title="Deactivate User"
                    >
                      <UserX className="w-3 h-3" />
                    </button>
                  )}
                  <button 
                    onClick={() => handleDeleteUser(user._id)}
                    className="p-1 text-red-600 hover:bg-red-50 rounded-md transition-colors"
                    title="Delete User"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
              
              <div className="w-full min-w-0 grid grid-cols-2 gap-2 text-xs">
                <div className="min-w-0">
                  <span className="text-gray-500 text-xs">Role:</span>
                  <div className="mt-1">
                    <span className={`inline-flex items-center px-1 py-0.5 rounded-full text-xs font-medium ${getRoleColor(user.role)}`}>
                      {user.role || 'user'}
                    </span>
                  </div>
                </div>
                <div className="min-w-0">
                  <span className="text-gray-500 text-xs">Status:</span>
                  <div className="mt-1">
                    <span className={`inline-flex items-center px-1 py-0.5 rounded-full text-xs font-medium ${getStatusColor(user.isActive ? 'active' : 'inactive')}`}>
                      {user.isActive ? 'active' : 'inactive'}
                    </span>
                  </div>
                </div>
                <div className="min-w-0">
                  <span className="text-gray-500 text-xs">Performance:</span>
                  <div className="mt-1 text-gray-700">
                    <p className="text-xs">{user.quizzesCount || 0} quizzes</p>
                    <p className="text-xs">{user.studentsCount || 0} students</p>
                  </div>
                </div>
                <div className="min-w-0">
                  <span className="text-gray-500 text-xs">Phone:</span>
                  <div className="mt-1 text-gray-700 flex items-center min-w-0">
                    <Phone className="w-2.5 h-2.5 mr-1 shrink-0" />
                    <span className="text-xs truncate">{user.phone || user.phoneNumber || 'N/A'}</span>
                  </div>
                </div>
              </div>
              
              <div className="w-full min-w-0 flex justify-between items-center text-xs border-t pt-2">
                <div className="text-gray-500 flex items-center min-w-0 flex-1 pr-2">
                  <Calendar className="w-2.5 h-2.5 mr-1 shrink-0" />
                  <span className="truncate">Joined: {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Unknown'}</span>
                </div>
                <div className="text-gray-500 text-right min-w-0 shrink-0">
                  <span className="truncate">Last: {user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'Never'}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {/* Pagination */}
        <div className="w-full min-w-0 bg-white px-2 sm:px-3 py-2 border-t border-gray-200">
          <div className="w-full min-w-0 flex flex-col space-y-2 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
            <div className="text-xs text-gray-700 text-center sm:text-left truncate">
              Showing <span className="font-medium">{((currentPage - 1) * 10) + 1}</span> to <span className="font-medium">{Math.min(currentPage * 10, users.length)}</span> of{' '}
              <span className="font-medium">{users.length}</span> results
            </div>
            <div className="flex items-center justify-center space-x-1 shrink-0">
              <button 
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className={`px-1.5 py-1 border border-gray-300 rounded-md text-xs transition-colors ${
                  currentPage === 1 
                    ? 'text-gray-300 cursor-not-allowed' 
                    : 'text-gray-500 hover:bg-gray-50'
                }`}
              >
                Prev
              </button>
              <button className="px-1.5 py-1 bg-blue-600 text-white rounded-md text-xs hover:bg-blue-700 transition-colors">
                {currentPage}
              </button>
              {totalPages > currentPage && (
                <button 
                  onClick={() => setCurrentPage(prev => prev + 1)}
                  className="px-1.5 py-1 border border-gray-300 rounded-md text-xs text-gray-500 hover:bg-gray-50 transition-colors"
                >
                  {currentPage + 1}
                </button>
              )}
              <button 
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className={`px-1.5 py-1 border border-gray-300 rounded-md text-xs transition-colors ${
                  currentPage === totalPages 
                    ? 'text-gray-300 cursor-not-allowed' 
                    : 'text-gray-500 hover:bg-gray-50'
                }`}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Edit User Modal */}
      {editingUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Edit User</h2>
              <button
                onClick={closeEditModal}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="space-y-4">
              {/* Name Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={editFormData.name}
                  onChange={(e) => setEditFormData(prev => ({...prev, name: e.target.value}))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="Enter full name"
                />
              </div>

              {/* Email Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={editFormData.email}
                  onChange={(e) => setEditFormData(prev => ({...prev, email: e.target.value}))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="Enter email address"
                />
              </div>

              {/* Role Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Role
                </label>
                <select
                  value={editFormData.role}
                  onChange={(e) => setEditFormData(prev => ({...prev, role: e.target.value}))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                >
                  <option value="user">User</option>
                  <option value="teacher">Teacher</option>
                  <option value="admin">Admin</option>
                  <option value="super_admin">Super Admin</option>
                </select>
              </div>

              {/* Status Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <div className="flex items-center space-x-4">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="isActive"
                      checked={editFormData.isActive === true}
                      onChange={() => setEditFormData(prev => ({...prev, isActive: true}))}
                      className="mr-2"
                    />
                    <span className="text-sm">Active</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="isActive"
                      checked={editFormData.isActive === false}
                      onChange={() => setEditFormData(prev => ({...prev, isActive: false}))}
                      className="mr-2"
                    />
                    <span className="text-sm">Inactive</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end space-x-3 mt-6 pt-4 border-t border-gray-200">
              <button
                onClick={closeEditModal}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateUser}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Update User
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ManageUsers