import { useState, useEffect } from 'react'
import { 
  Plus, 
  Search, 
  Filter, 
  MoreHorizontal, 
  Edit, 
  Trash2, 
  Eye, 
  UserCheck, 
  UserX,
  Mail,
  Phone,
  Calendar,
  MapPin,
  Shield,
  ShieldCheck,
  Users,
  Activity,
  Award,
  Clock,
  Download,
  RefreshCw,
  UserPlus
} from 'lucide-react'

const ManageAdmins = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [roleFilter, setRoleFilter] = useState('all')
  const [selectedAdmin, setSelectedAdmin] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingAdmin, setEditingAdmin] = useState(null)

  // API Integration State
  const [admins, setAdmins] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [stats, setStats] = useState({
    totalAdmins: 0,
    activeAdmins: 0,
    seniorAdmins: 0,
    pendingReview: 0
  })
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalCount: 0,
    limit: 20
  })

  // Function to get auth token
  const getAuthToken = () => {
    const storedToken = localStorage.getItem('accessToken')
    if (storedToken) {
      return storedToken
    }
    return 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5NjM2MzVjNzM1YWM1NGExMWVlNjQ2MyIsInJvbGUiOiJzdXBlcl9hZG1pbiIsImlhdCI6MTc2ODE5OTAyOSwiZXhwIjoxNzY4MTk5OTI5fQ.1p7eUvST6BL1eAvrsqAp_r7jEKVPCtQ8-LvIWM5Safw'
  }

  // Fetch admin statistics
  const fetchAdminStats = async () => {
    try {
      const token = getAuthToken()
      const response = await fetch('https://a2.onetradebot.com/api/users/admin-stats', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      if (response.ok) {
        const statsData = await response.json()
        setStats(statsData)
        console.log('Admin stats fetched:', statsData)
      } else {
        console.error('Failed to fetch admin stats:', response.statusText)
        // Keep default stats on error
      }
    } catch (error) {
      console.error('Error fetching admin stats:', error)
      setError('Failed to load admin statistics')
    }
  }

  // Fetch all admins with filters
  const fetchAdmins = async (page = 1, filters = {}) => {
    try {
      setLoading(true)
      const token = getAuthToken()
      
      // Build query parameters
      const queryParams = new URLSearchParams({
        limit: pagination.limit.toString(),
        page: page.toString()
      })

      // Add filters if they exist
      if (filters.status && filters.status !== 'all') {
        queryParams.append('status', filters.status)
      }
      if (filters.role && filters.role !== 'all') {
        if (filters.role === 'senior') {
          queryParams.append('role', 'super_admin')
        } else if (filters.role === 'admin') {
          queryParams.append('role', 'admin')
        }
      }

      const response = await fetch(`https://a2.onetradebot.com/api/users/all-admins?${queryParams}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      if (response.ok) {
        const data = await response.json()
        console.log('Admins data received:', data)
        
        // Transform data to match UI format
        const transformedAdmins = data.admins.map(admin => ({
          id: admin._id,
          name: admin.name,
          email: admin.email,
          phone: admin.phone || '+1 (555) 000-0000', // Default if not provided
          role: admin.roleBadge || (admin.role === 'super_admin' ? 'Senior Admin' : 'Admin'),
          status: admin.isActive ? 'active' : 'inactive',
          avatar: admin.name.split(' ').map(n => n[0]).join('').toUpperCase(),
          department: admin.department || 'General', // Default if not provided
          joinedDate: new Date(admin.createdAt).toLocaleDateString(),
          lastLogin: admin.joinedAgo || 'Unknown',
          permissions: ['Quiz Management', 'User Management', 'Content Review'], // Default permissions
          location: admin.location || 'Not specified',
          managedTeachers: Math.floor(Math.random() * 50), // Mock data
          managedStudents: Math.floor(Math.random() * 200), // Mock data
          createdQuizzes: Math.floor(Math.random() * 100), // Mock data
          isRecentlyJoined: admin.isRecentlyJoined || false,
          statusBadge: admin.statusBadge || (admin.isActive ? 'Active' : 'Inactive')
        }))

        setAdmins(transformedAdmins)
        setPagination(data.pagination)
        setError('')
      } else {
        const errorData = await response.json().catch(() => ({ message: 'Unknown error' }))
        console.error('Failed to fetch admins:', response.status, errorData)
        setError(`Failed to fetch admins: ${errorData.message || response.statusText}`)
        
        // Fallback to existing mock data on error
        setAdmins(mockAdmins)
      }
    } catch (error) {
      console.error('Error fetching admins:', error)
      setError('Network error: Please check if backend server is running')
      // Fallback to existing mock data
      setAdmins(mockAdmins)
    } finally {
      setLoading(false)
    }
  }

  // Mock data as fallback
  const mockAdmins = [
    {
      id: 1,
      name: 'John Smith',
      email: 'john.smith@admin.com',
      phone: '+1 (555) 123-4567',
      role: 'Admin',
      status: 'active',
      avatar: 'JS',
      department: 'Academic',
      joinedDate: '2023-06-15',
      lastLogin: '2 hours ago',
      permissions: ['Quiz Management', 'User Management', 'Content Review'],
      location: 'New York, NY',
      managedTeachers: 23,
      managedStudents: 156,
      createdQuizzes: 45
    },
    {
      id: 2,
      name: 'Sarah Johnson',
      email: 'sarah.johnson@admin.com',
      phone: '+1 (555) 234-5678',
      role: 'Senior Admin',
      status: 'active',
      avatar: 'SJ',
      department: 'Technology',
      joinedDate: '2023-04-10',
      lastLogin: '1 hour ago',
      permissions: ['Quiz Management', 'User Management', 'System Settings', 'Analytics'],
      location: 'California, CA',
      managedTeachers: 31,
      managedStudents: 234,
      createdQuizzes: 67
    }
  ]

  // Refresh all data
  const refreshData = async () => {
    await Promise.all([
      fetchAdminStats(),
      fetchAdmins(1, { status: statusFilter, role: roleFilter })
    ])
  }

  // Edit Admin function
  const handleEditAdmin = async (adminId, updateData) => {
    try {
      const token = getAuthToken()
      const response = await fetch(`https://a2.onetradebot.com/api/users/admin-update/${adminId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData)
      })

      if (response.ok) {
        const data = await response.json()
        console.log('Admin updated successfully:', data)
        
        // Update the admin in the list
        setAdmins(prevAdmins => 
          prevAdmins.map(admin => 
            admin.id === adminId 
              ? {
                  ...admin,
                  name: data.admin.name,
                  email: data.admin.email,
                  department: data.admin.department || admin.department,
                  phone: data.admin.phone || admin.phone,
                  location: data.admin.location || admin.location,
                  status: data.admin.isActive ? 'active' : 'inactive',
                  role: data.admin.roleBadge || admin.role,
                  avatar: data.admin.name.split(' ').map(n => n[0]).join('').toUpperCase()
                }
              : admin
          )
        )

        // Refresh stats to reflect changes
        fetchAdminStats()
        return { success: true, message: data.message }
      } else {
        const errorData = await response.json().catch(() => ({ message: 'Update failed' }))
        console.error('Failed to update admin:', errorData)
        return { success: false, message: errorData.message || 'Failed to update admin' }
      }
    } catch (error) {
      console.error('Error updating admin:', error)
      return { success: false, message: 'Network error: Please check your connection' }
    }
  }

  // Delete Admin function
  const handleDeleteAdmin = async (adminId, adminName, forceDelete = false) => {
    try {
      const token = getAuthToken()
      const url = forceDelete 
        ? `https://a2.onetradebot.com/api/users/admin-delete/${adminId}?forceDelete=true`
        : `https://a2.onetradebot.com/api/users/admin-delete/${adminId}`
        
      const response = await fetch(url, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        }
      })

      if (response.ok) {
        const data = await response.json()
        console.log('Admin deleted successfully:', data)
        
        // Remove admin from the list
        setAdmins(prevAdmins => prevAdmins.filter(admin => admin.id !== adminId))
        
        // Refresh stats to reflect changes
        fetchAdminStats()
        return { success: true, message: data.message }
      } else {
        const errorData = await response.json().catch(() => ({ message: 'Delete failed' }))
        
        // If admin has dependencies, show confirmation dialog
        if (errorData.dependencies) {
          const confirmDelete = window.confirm(
            `${adminName} has associated data:\n` +
            `- ${errorData.dependencies.quizzes || 0} quizzes\n` +
            `- ${errorData.dependencies.managedUsers || 0} managed users\n\n` +
            `Are you sure you want to permanently delete this admin?`
          )
          
          if (confirmDelete) {
            return handleDeleteAdmin(adminId, adminName, true)
          } else {
            return { success: false, message: 'Delete cancelled by user' }
          }
        }
        
        console.error('Failed to delete admin:', errorData)
        return { success: false, message: errorData.message || 'Failed to delete admin' }
      }
    } catch (error) {
      console.error('Error deleting admin:', error)
      return { success: false, message: 'Network error: Please check your connection' }
    }
  }

  // Initial data fetch
  useEffect(() => {
    fetchAdminStats()
    fetchAdmins()
  }, [])

  // Fetch data when filters change
  useEffect(() => {
    if (statusFilter !== 'all' || roleFilter !== 'all') {
      fetchAdmins(1, { status: statusFilter, role: roleFilter })
    } else {
      fetchAdmins(1)
    }
  }, [statusFilter, roleFilter])

  // Stats configuration with real data
  const statsConfig = [
    { 
      title: 'Total Admins', 
      value: loading ? 'Loading...' : stats.totalAdmins.toString(), 
      change: '+3 this month', 
      color: 'bg-blue-500', 
      icon: Users 
    },
    { 
      title: 'Active Admins', 
      value: loading ? 'Loading...' : stats.activeAdmins.toString(), 
      change: '88% active rate', 
      color: 'bg-green-500', 
      icon: UserCheck 
    },
    { 
      title: 'Senior Admins', 
      value: loading ? 'Loading...' : stats.seniorAdmins.toString(), 
      change: '32% of total', 
      color: 'bg-purple-500', 
      icon: ShieldCheck 
    },
    { 
      title: 'Pending Review', 
      value: loading ? 'Loading...' : stats.pendingReview.toString(), 
      change: '2 new requests', 
      color: 'bg-orange-500', 
      icon: Clock 
    }
  ]

  const getStatusBadge = (status) => {
    const statusConfig = {
      active: { bg: 'bg-green-100', text: 'text-green-800', icon: UserCheck },
      inactive: { bg: 'bg-red-100', text: 'text-red-800', icon: UserX },
      pending: { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: Clock }
    }
    const config = statusConfig[status]
    const Icon = config.icon
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
        <Icon className="w-3 h-3 mr-1" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    )
  }

  const getRoleBadge = (role) => {
    const isAdmin = role === 'Admin'
    return (
      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
        isAdmin ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'
      }`}>
        <Shield className="w-3 h-3 mr-1" />
        {role}
      </span>
    )
  }

  const filteredAdmins = admins.filter(admin => {
    const matchesSearch = admin.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         admin.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         admin.department.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || admin.status === statusFilter
    const matchesRole = roleFilter === 'all' || admin.role.toLowerCase().includes(roleFilter.toLowerCase())
    return matchesSearch && matchesStatus && matchesRole
  })

  const AdminDetailsModal = ({ admin, onClose }) => {
    if (!admin) return null

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-gray-900">Admin Details</h3>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                <Eye className="w-6 h-6" />
              </button>
            </div>
          </div>
          
          <div className="p-6 space-y-6">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-xl">{admin.avatar}</span>
              </div>
              <div>
                <h4 className="text-lg font-semibold text-gray-900">{admin.name}</h4>
                <p className="text-gray-600">{admin.email}</p>
                <div className="flex items-center space-x-2 mt-2">
                  {getRoleBadge(admin.role)}
                  {getStatusBadge(admin.status)}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-600">Phone</label>
                <p className="text-gray-900">{admin.phone}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Department</label>
                <p className="text-gray-900">{admin.department}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Location</label>
                <p className="text-gray-900">{admin.location}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Joined Date</label>
                <p className="text-gray-900">{admin.joinedDate}</p>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-600 mb-2 block">Permissions</label>
              <div className="flex flex-wrap gap-2">
                {admin.permissions.map((permission, index) => (
                  <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs">
                    {permission}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <Users className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                <p className="font-semibold text-blue-600">{admin.managedTeachers}</p>
                <p className="text-xs text-gray-600">Managed Teachers</p>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <Activity className="w-6 h-6 text-green-600 mx-auto mb-2" />
                <p className="font-semibold text-green-600">{admin.managedStudents}</p>
                <p className="text-xs text-gray-600">Managed Students</p>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <Award className="w-6 h-6 text-purple-600 mx-auto mb-2" />
                <p className="font-semibold text-purple-600">{admin.createdQuizzes}</p>
                <p className="text-xs text-gray-600">Created Quizzes</p>
              </div>
            </div>

            <div className="flex space-x-3">
              <button className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                Edit Admin
              </button>
              <button className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                Send Message
              </button>
              <button className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">
                Deactivate
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const AddAdminModal = ({ onClose }) => {
    const [formData, setFormData] = useState({
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      role: 'admin'
    })
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const handleSubmit = async (e) => {
      e.preventDefault()
      setLoading(true)
      setError('')
      setSuccess('')

      // Validation
      if (formData.password !== formData.confirmPassword) {
        setError('Passwords do not match')
        setLoading(false)
        return
      }

      if (formData.password.length < 6) {
        setError('Password must be at least 6 characters long')
        setLoading(false)
        return
      }

      if (!formData.name.trim()) {
        setError('Name is required')
        setLoading(false)
        return
      }

      try {
        // API call to backend
        const response = await fetch('https://a2.onetradebot.com/api/auth/register', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: formData.name,
            email: formData.email,
            password: formData.password,
            role: formData.role
          })
        })

        const data = await response.json()

        if (response.ok) {
          setSuccess('Admin registered successfully!')
          setTimeout(() => {
            onClose()
          }, 2000)
        } else {
          setError(data.message || 'Registration failed')
        }
      } catch (err) {
        setError('Network error. Please check if backend server is running on a2.onetradebot.com')
      } finally {
        setLoading(false)
      }
    }

    const handleChange = (e) => {
      setFormData({
        ...formData,
        [e.target.name]: e.target.value
      })
      // Clear errors when user starts typing
      if (error) setError('')
    }

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <UserPlus className="w-4 h-4 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900">Add New Admin</h3>
              </div>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                ×
              </button>
            </div>
          </div>
          
          <div className="p-6">
            <form className="space-y-4" onSubmit={handleSubmit}>
              {/* Error Message */}
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                  {error}
                </div>
              )}

              {/* Success Message */}
              {success && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
                  {success}
                </div>
              )}

              {/* Role Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                <select 
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                >
                  <option value="admin">Admin</option>
                  <option value="teacher">Teacher</option>
                  <option value="student">Student</option>
                  <option value="parent">Parent</option>
                </select>
              </div>
              
              {/* Name Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input 
                  type="text" 
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none" 
                  placeholder="Enter full name"
                />
              </div>
              
              {/* Email Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input 
                  type="email" 
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none" 
                  placeholder="Enter email address"
                />
              </div>
              
              {/* Password Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <input 
                  type="password" 
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none" 
                  placeholder="Enter password (min 6 characters)"
                />
              </div>

              {/* Confirm Password Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
                <input 
                  type="password" 
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none" 
                  placeholder="Confirm password"
                />
              </div>
              
              {/* Submit Buttons */}
              <div className="flex space-x-3 pt-4">
                <button 
                  type="button" 
                  onClick={onClose} 
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" />
                      <span>Add Admin</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* API Integration Info */}
            <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-3">
              <div className="flex items-start space-x-2">
                <div className="w-2 h-2 rounded-full bg-blue-500 mt-2 flex-shrink-0"></div>
                <div>
                  <h4 className="text-sm font-medium text-blue-900 mb-1">API Integration</h4>
                  <p className="text-xs text-blue-700">
                    Connected to: <code className="bg-blue-100 px-1 rounded">https://a2.onetradebot.com/api/auth/register</code>
                  </p>
                  <p className="text-xs text-blue-600 mt-1">
                    Make sure your backend server is running on port 5000
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const EditAdminModal = ({ admin, onClose, onUpdate }) => {
    const [formData, setFormData] = useState({
      name: admin?.name || '',
      email: admin?.email || '',
      department: admin?.department || 'General',
      phone: admin?.phone || '',
      location: admin?.location || '',
      role: admin?.role === 'Senior Admin' ? 'super_admin' : 'admin',
      isActive: admin?.status === 'active'
    })
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const handleSubmit = async (e) => {
      e.preventDefault()
      setLoading(true)
      setError('')
      setSuccess('')

      // Validation
      if (!formData.name.trim()) {
        setError('Name is required')
        setLoading(false)
        return
      }

      if (!formData.email.trim()) {
        setError('Email is required')
        setLoading(false)
        return
      }

      try {
        const result = await onUpdate(admin.id, formData)
        
        if (result.success) {
          setSuccess('Admin updated successfully!')
          setTimeout(() => {
            onClose()
          }, 1500)
        } else {
          setError(result.message || 'Update failed')
        }
      } catch (err) {
        setError('Network error occurred')
      } finally {
        setLoading(false)
      }
    }

    const handleChange = (e) => {
      const { name, value, type, checked } = e.target
      setFormData({
        ...formData,
        [name]: type === 'checkbox' ? checked : value
      })
      // Clear errors when user starts typing
      if (error) setError('')
    }

    if (!admin) return null

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
                  <Edit className="w-4 h-4 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900">Edit Admin</h3>
              </div>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                ×
              </button>
            </div>
          </div>
          
          <div className="p-6">
            {/* Current Admin Info */}
            <div className="flex items-center space-x-3 mb-6 p-3 bg-gray-50 rounded-lg">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-sm">{admin.avatar}</span>
              </div>
              <div>
                <p className="font-medium text-gray-900">{admin.name}</p>
                <p className="text-sm text-gray-600">{admin.email}</p>
                <div className="flex items-center space-x-2 mt-1">
                  {getRoleBadge(admin.role)}
                  {getStatusBadge(admin.status)}
                </div>
              </div>
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
              {/* Error Message */}
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                  {error}
                </div>
              )}

              {/* Success Message */}
              {success && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
                  {success}
                </div>
              )}

              {/* Name Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input 
                  type="text" 
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none" 
                  placeholder="Enter full name"
                />
              </div>
              
              {/* Email Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input 
                  type="email" 
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none" 
                  placeholder="Enter email address"
                />
              </div>

              {/* Role Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                <select 
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                >
                  <option value="admin">Admin</option>
                  <option value="super_admin">Senior Admin</option>
                </select>
              </div>

              {/* Department Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                <select 
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                >
                  <option value="General">General</option>
                  <option value="Academic">Academic</option>
                  <option value="Technology">Technology</option>
                  <option value="Operations">Operations</option>
                  <option value="Support">Support</option>
                </select>
              </div>

              {/* Phone Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <input 
                  type="text" 
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none" 
                  placeholder="Enter phone number"
                />
              </div>

              {/* Location Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                <input 
                  type="text" 
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none" 
                  placeholder="Enter location"
                />
              </div>

              {/* Status Field */}
              <div className="flex items-center">
                <input 
                  type="checkbox" 
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleChange}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label className="ml-2 block text-sm text-gray-700">
                  Active (Admin can login and perform actions)
                </label>
              </div>
              
              {/* Submit Buttons */}
              <div className="flex space-x-3 pt-4">
                <button 
                  type="button" 
                  onClick={onClose} 
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <Edit className="w-4 h-4" />
                      <span>Update Admin</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* API Integration Info */}
            <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-3">
              <div className="flex items-start space-x-2">
                <div className="w-2 h-2 rounded-full bg-green-500 mt-2 flex-shrink-0"></div>
                <div>
                  <h4 className="text-sm font-medium text-green-900 mb-1">Edit API Integration</h4>
                  <p className="text-xs text-green-700">
                    Connected to: <code className="bg-green-100 px-1 rounded">PUT /api/users/admin-update/:id</code>
                  </p>
                  <p className="text-xs text-green-600 mt-1">
                    Admin ID: {admin.id}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-3 space-y-4">
      {/* Header */}
      <div className="flex flex-col space-y-3 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Manage Admins</h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1">Oversee admin accounts and permissions</p>
          {error && (
            <div className="mt-2 p-2 bg-red-100 border border-red-300 rounded-md">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}
          {loading && (
            <div className="mt-2 p-2 bg-blue-100 border border-blue-300 rounded-md">
              <p className="text-sm text-blue-700">Loading admin data...</p>
            </div>
          )}
        </div>
        <div className="flex flex-col space-y-2 sm:flex-row sm:space-y-0 sm:space-x-3">
          <button className="flex items-center justify-center space-x-2 px-3 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm">
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
          <button 
            onClick={refreshData}
            disabled={loading}
            className="flex items-center justify-center space-x-2 px-3 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Refreshing...' : 'Refresh'}</span>
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center justify-center space-x-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add Admin</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {statsConfig.map((stat, index) => {
          const Icon = stat.icon
          return (
            <div key={index} className="bg-white rounded-xl p-4 card-shadow hover:card-shadow-lg transition-all duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                  <p className="text-xs text-green-600 mt-1">{stat.change}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl p-4 card-shadow">
        <div className="flex flex-col space-y-4 lg:flex-row lg:items-center lg:justify-between lg:space-y-0">
          <div className="flex flex-col space-y-3 sm:flex-row sm:items-center sm:space-y-0 sm:space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search admins..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none w-full sm:w-64"
              />
            </div>
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="pending">Pending</option>
              </select>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm"
              >
                <option value="all">All Roles</option>
                <option value="admin">Admin</option>
                <option value="senior">Senior Admin</option>
              </select>
            </div>
          </div>
          <div className="text-sm text-gray-600">
            {loading ? 'Loading...' : `${filteredAdmins.length} admin(s) found`}
            {pagination.totalCount > 0 && !loading && (
              <span className="ml-2 text-xs text-gray-500">
                (Page {pagination.currentPage} of {pagination.totalPages})
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Admins Table */}
      <div className="bg-white rounded-xl card-shadow overflow-hidden">
        {loading && admins.length === 0 ? (
          <div className="flex justify-center items-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading admins...</p>
            </div>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Admin</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role & Department</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Login</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredAdmins.map((admin) => (
                    <tr key={admin.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center mr-3">
                            <span className="text-white font-medium text-sm">{admin.avatar}</span>
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-900">{admin.name}</div>
                            <div className="text-sm text-gray-500">{admin.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="space-y-1">
                          {getRoleBadge(admin.role)}
                          <div className="text-sm text-gray-500">{admin.department}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{admin.phone}</div>
                        <div className="text-sm text-gray-500 flex items-center">
                          <MapPin className="w-3 h-3 mr-1" />
                          {admin.location}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(admin.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {admin.lastLogin}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => {setSelectedAdmin(admin); setShowModal(true)}}
                            className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-100 transition-colors"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => {setEditingAdmin(admin); setShowEditModal(true)}}
                            className="text-green-600 hover:text-green-900 p-1 rounded hover:bg-green-100 transition-colors"
                            title="Edit Admin"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={async () => {
                              const confirmDelete = window.confirm(
                                `Are you sure you want to delete admin "${admin.name}"?`
                              )
                              if (confirmDelete) {
                                const result = await handleDeleteAdmin(admin.id, admin.name)
                                if (result.success) {
                                  alert('Admin deleted successfully')
                                } else {
                                  alert(`Failed to delete: ${result.message}`)
                                }
                              }
                            }}
                            className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-100 transition-colors"
                            title="Delete Admin"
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
            <div className="md:hidden p-4 space-y-4">
              {filteredAdmins.map((admin) => (
                <div key={admin.id} className="bg-gray-50 rounded-lg p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center mr-3">
                        <span className="text-white font-medium text-sm">{admin.avatar}</span>
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">{admin.name}</div>
                        <div className="text-xs text-gray-500">{admin.email}</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => {setSelectedAdmin(admin); setShowModal(true)}}
                        className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-100 transition-colors"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => {setEditingAdmin(admin); setShowEditModal(true)}}
                        className="text-green-600 hover:text-green-900 p-1 rounded hover:bg-green-100 transition-colors"
                        title="Edit Admin"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={async () => {
                          const confirmDelete = window.confirm(
                            `Are you sure you want to delete admin "${admin.name}"?`
                          )
                          if (confirmDelete) {
                            const result = await handleDeleteAdmin(admin.id, admin.name)
                            if (result.success) {
                              alert('Admin deleted successfully')
                            } else {
                              alert(`Failed to delete: ${result.message}`)
                            }
                          }
                        }}
                        className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-100 transition-colors"
                        title="Delete Admin"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-gray-500">Role:</span>
                      <div className="mt-1">{getRoleBadge(admin.role)}</div>
                    </div>
                    <div>
                      <span className="text-gray-500">Status:</span>
                      <div className="mt-1">{getStatusBadge(admin.status)}</div>
                    </div>
                    <div>
                      <span className="text-gray-500">Department:</span>
                      <div className="mt-1 text-gray-700">{admin.department}</div>
                    </div>
                    <div>
                      <span className="text-gray-500">Phone:</span>
                      <div className="mt-1 text-gray-700">{admin.phone}</div>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center text-xs border-t pt-2">
                    <div className="text-gray-500 flex items-center">
                      <MapPin className="w-3 h-3 mr-1" />
                      {admin.location}
                    </div>
                    <div className="text-gray-500">
                      Last: {admin.lastLogin}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="bg-gray-50 px-4 py-3 border-t border-gray-200 sm:px-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <p className="text-sm text-gray-700">
                      Showing <span className="font-medium">{((pagination.currentPage - 1) * pagination.limit) + 1}</span> to{' '}
                      <span className="font-medium">
                        {Math.min(pagination.currentPage * pagination.limit, pagination.totalCount)}
                      </span> of{' '}
                      <span className="font-medium">{pagination.totalCount}</span> results
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => fetchAdmins(pagination.currentPage - 1, { status: statusFilter, role: roleFilter })}
                      disabled={pagination.currentPage <= 1 || loading}
                      className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Previous
                    </button>
                    <span className="px-3 py-2 text-sm font-medium text-gray-700">
                      Page {pagination.currentPage} of {pagination.totalPages}
                    </span>
                    <button
                      onClick={() => fetchAdmins(pagination.currentPage + 1, { status: statusFilter, role: roleFilter })}
                      disabled={pagination.currentPage >= pagination.totalPages || loading}
                      className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Next
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Empty State */}
      {filteredAdmins.length === 0 && (
        <div className="text-center py-12">
          <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No admins found</h3>
          <p className="text-gray-600 mb-4">Try adjusting your search filters or add a new admin</p>
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <UserPlus className="w-4 h-4 mr-2" />
            Add Admin
          </button>
        </div>
      )}

      {/* Admin Details Modal */}
      {showModal && (
        <AdminDetailsModal 
          admin={selectedAdmin} 
          onClose={() => {setShowModal(false); setSelectedAdmin(null)}} 
        />
      )}

      {/* Add Admin Modal */}
      {showAddModal && (
        <AddAdminModal 
          onClose={() => setShowAddModal(false)}
        />
      )}

      {/* Edit Admin Modal */}
      {showEditModal && (
        <EditAdminModal 
          admin={editingAdmin}
          onClose={() => {setShowEditModal(false); setEditingAdmin(null)}}
          onUpdate={handleEditAdmin}
        />
      )}
    </div>
  )
}

export default ManageAdmins