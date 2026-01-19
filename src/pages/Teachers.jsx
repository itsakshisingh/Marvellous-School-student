import { useState, useEffect } from 'react'
import { 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Eye,
  Users,
  Mail,
  Phone,
  Calendar,
  BookOpen,
  Award,
  CheckCircle,
  XCircle,
  Clock,
  MoreVertical,
  Download,
  Upload,
  Star,
  UserPlus,
  RefreshCw
} from 'lucide-react'

const Teachers = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterDepartment, setFilterDepartment] = useState('all')
  const [showAddModal, setShowAddModal] = useState(false)
  const [selectedTeacher, setSelectedTeacher] = useState(null)
  const [showDetailsModal, setShowDetailsModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingTeacher, setEditingTeacher] = useState(null)

  // API Integration State
  const [teachers, setTeachers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [stats, setStats] = useState({
    totalTeachers: 0,
    activeTeachers: 0,
    pendingApproval: 0,
    avgRating: 0.0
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
    return 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5NjM2MzVjNzM1YWM1NGExMWVlNjQ2MyIsInJvbGUiOiJzdXBlcl9hZG1pbiIsImlhdCI6MTc2ODIwMDc2MywiZXhwIjoxNzY4MjAxNjYzfQ.uukY74f-aVfJGA3PPqKepPrDb7p4cAYIZyB6rclRlco'
  }

  // Fetch teacher statistics
  const fetchTeacherStats = async () => {
    try {
      const token = getAuthToken()
      const response = await fetch('https://a2.onetradebot.com/api/users/teacher-stats', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      if (response.ok) {
        const statsData = await response.json()
        setStats(statsData)
        console.log('Teacher stats fetched:', statsData)
      } else {
        console.error('Failed to fetch teacher stats:', response.statusText)
        // Keep default stats on error
      }
    } catch (error) {
      console.error('Error fetching teacher stats:', error)
      setError('Failed to load teacher statistics')
    }
  }

  // Fetch all teachers with filters
  const fetchTeachers = async (page = 1, filters = {}) => {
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
      if (filters.department && filters.department !== 'all') {
        queryParams.append('department', filters.department)
      }
      if (filters.search) {
        queryParams.append('search', filters.search)
      }

      const response = await fetch(`https://a2.onetradebot.com/api/users/all-teachers?${queryParams}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      if (response.ok) {
        const data = await response.json()
        console.log('Teachers data received:', data)
        
        // Transform data to match UI format
        const transformedTeachers = data.teachers.map(teacher => ({
          id: teacher._id,
          name: teacher.name,
          email: teacher.email,
          phone: teacher.phone || '+1 (555) 000-0000',
          avatar: teacher.avatar,
          department: teacher.department || 'General',
          subjects: teacher.subjects || ['General Studies'],
          status: teacher.isActive ? 'active' : 'pending',
          joinedDate: new Date(teacher.createdAt).toLocaleDateString(),
          experience: teacher.experience || '1 year',
          rating: teacher.rating || 4.0,
          studentsCount: teacher.studentsCount || 0,
          quizzesCreated: teacher.quizzesCreated || 0,
          approvalRate: teacher.approvalRate || 0,
          lastActive: teacher.lastActive || 'Unknown',
          bio: teacher.bio || 'No bio available',
          qualifications: teacher.qualifications || ['Bachelor\'s Degree'],
          location: teacher.location || 'Not specified'
        }))

        setTeachers(transformedTeachers)
        setPagination(data.pagination)
        setError('')
      } else {
        const errorData = await response.json().catch(() => ({ message: 'Unknown error' }))
        console.error('Failed to fetch teachers:', response.status, errorData)
        setError(`Failed to fetch teachers: ${errorData.message || response.statusText}`)
        
        // Fallback to mock data on error
        setTeachers(mockTeachers)
      }
    } catch (error) {
      console.error('Error fetching teachers:', error)
      setError('Network error: Please check if backend server is running')
      // Fallback to mock data
      setTeachers(mockTeachers)
    } finally {
      setLoading(false)
    }
  }

  // Mock data as fallback
  const mockTeachers = [
    {
      id: 1,
      name: 'Dr. Sarah Johnson',
      email: 'sarah.johnson@school.edu',
      phone: '+1 (555) 123-4567',
      avatar: 'SJ',
      department: 'Mathematics',
      subjects: ['Calculus', 'Algebra', 'Statistics'],
      status: 'active',
      joinedDate: '2023-08-15',
      experience: '8 years',
      rating: 4.9,
      studentsCount: 1250,
      quizzesCreated: 45,
      approvalRate: 98,
      lastActive: '2 minutes ago',
      bio: 'Experienced mathematics professor with expertise in calculus and statistical analysis.',
      qualifications: ['Ph.D. Mathematics - MIT', 'M.S. Statistics - Stanford'],
      location: 'New York, NY'
    },
    {
      id: 2,
      name: 'Prof. Michael Chen',
      email: 'michael.chen@school.edu',
      phone: '+1 (555) 234-5678',
      avatar: 'MC',
      department: 'Science',
      subjects: ['Physics', 'Chemistry'],
      status: 'active',
      joinedDate: '2023-09-20',
      experience: '12 years',
      rating: 4.8,
      studentsCount: 1180,
      quizzesCreated: 42,
      approvalRate: 96,
      lastActive: '5 minutes ago',
      bio: 'Physics and Chemistry professor with focus on practical applications.',
      qualifications: ['Ph.D. Physics - Caltech', 'B.S. Chemistry - UCLA'],
      location: 'Los Angeles, CA'
    },
    {
      id: 3,
      name: 'Ms. Emily Davis',
      email: 'emily.davis@school.edu',
      phone: '+1 (555) 345-6789',
      avatar: 'ED',
      department: 'Literature',
      subjects: ['English Literature', 'Creative Writing'],
      status: 'pending',
      joinedDate: '2024-01-10',
      experience: '5 years',
      rating: 4.7,
      studentsCount: 850,
      quizzesCreated: 28,
      approvalRate: 94,
      lastActive: '1 hour ago',
      bio: 'English literature specialist with passion for creative writing and analysis.',
      qualifications: ['M.A. English Literature - Harvard', 'B.A. Creative Writing - Columbia'],
      location: 'Boston, MA'
    },
    {
      id: 4,
      name: 'Mr. Robert Wilson',
      email: 'robert.wilson@school.edu',
      phone: '+1 (555) 456-7890',
      avatar: 'RW',
      department: 'History',
      subjects: ['World History', 'American History'],
      status: 'active',
      joinedDate: '2023-07-05',
      experience: '15 years',
      rating: 4.6,
      studentsCount: 980,
      quizzesCreated: 35,
      approvalRate: 92,
      lastActive: '30 minutes ago',
      bio: 'History professor specializing in world and American historical events.',
      qualifications: ['Ph.D. History - Yale', 'M.A. American Studies - Georgetown'],
      location: 'Washington, DC'
    },
    {
      id: 5,
      name: 'Dr. Lisa Anderson',
      email: 'lisa.anderson@school.edu',
      phone: '+1 (555) 567-8901',
      avatar: 'LA',
      department: 'Science',
      subjects: ['Biology', 'Environmental Science'],
      status: 'inactive',
      joinedDate: '2023-06-12',
      experience: '10 years',
      rating: 4.5,
      studentsCount: 720,
      quizzesCreated: 31,
      approvalRate: 89,
      lastActive: '3 days ago',
      bio: 'Biology professor with focus on environmental science and sustainability.',
      qualifications: ['Ph.D. Biology - UC Berkeley', 'M.S. Environmental Science - Stanford'],
      location: 'San Francisco, CA'
    }
  ]

  // Initial data fetch
  useEffect(() => {
    fetchTeacherStats()
    fetchTeachers()
  }, [])

  // Fetch data when filters change
  useEffect(() => {
    if (filterStatus !== 'all' || filterDepartment !== 'all' || searchTerm.trim()) {
      fetchTeachers(1, { 
        status: filterStatus, 
        department: filterDepartment, 
        search: searchTerm.trim() 
      })
    } else {
      fetchTeachers(1)
    }
  }, [filterStatus, filterDepartment, searchTerm])

  // Function to refresh all data
  const refreshAllData = async () => {
    await Promise.all([
      fetchTeacherStats(),
      fetchTeachers(1, { status: filterStatus, department: filterDepartment, search: searchTerm })
    ])
  }

  // Get Teacher Details function
  const handleGetTeacherDetails = async (teacherId) => {
    try {
      const token = getAuthToken()
      const response = await fetch(`https://a2.onetradebot.com/api/users/teacher-details/${teacherId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      if (response.ok) {
        const teacherDetails = await response.json()
        console.log('Teacher details fetched:', teacherDetails)
        return { success: true, data: teacherDetails }
      } else {
        const errorData = await response.json().catch(() => ({ message: 'Unknown error' }))
        console.error('Failed to fetch teacher details:', errorData)
        return { success: false, message: errorData.message || 'Failed to fetch teacher details' }
      }
    } catch (error) {
      console.error('Error fetching teacher details:', error)
      return { success: false, message: 'Network error: Please check your connection' }
    }
  }

  // Update Teacher function
  const handleUpdateTeacher = async (teacherId, updateData) => {
    try {
      const token = getAuthToken()
      const response = await fetch(`https://a2.onetradebot.com/api/users/teacher-update/${teacherId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData)
      })

      if (response.ok) {
        const data = await response.json()
        console.log('Teacher updated successfully:', data)
        
        // Update the teacher in the list
        setTeachers(prevTeachers => 
          prevTeachers.map(teacher => 
            teacher.id === teacherId 
              ? {
                  ...teacher,
                  name: data.teacher.name,
                  email: data.teacher.email,
                  department: data.teacher.department || teacher.department,
                  subjects: data.teacher.subjects || teacher.subjects,
                  phone: data.teacher.phone || teacher.phone,
                  status: data.teacher.isActive ? 'active' : 'inactive',
                  bio: data.teacher.bio || teacher.bio,
                  avatar: data.teacher.name.split(' ').map(n => n[0]).join('').toUpperCase()
                }
              : teacher
          )
        )

        // Refresh stats to reflect changes
        fetchTeacherStats()
        return { success: true, message: data.message }
      } else {
        const errorData = await response.json().catch(() => ({ message: 'Update failed' }))
        console.error('Failed to update teacher:', errorData)
        return { success: false, message: errorData.message || 'Failed to update teacher' }
      }
    } catch (error) {
      console.error('Error updating teacher:', error)
      return { success: false, message: 'Network error: Please check your connection' }
    }
  }

  // Delete Teacher function
  const handleDeleteTeacher = async (teacherId, teacherName, forceDelete = false) => {
    try {
      const token = getAuthToken()
      const url = forceDelete 
        ? `https://a2.onetradebot.com/api/users/teacher-delete/${teacherId}?forceDelete=true`
        : `https://a2.onetradebot.com/api/users/teacher-delete/${teacherId}`
        
      const response = await fetch(url, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        }
      })

      if (response.ok) {
        const data = await response.json()
        console.log('Teacher deleted successfully:', data)
        
        // Remove teacher from the list
        setTeachers(prevTeachers => prevTeachers.filter(teacher => teacher.id !== teacherId))
        
        // Refresh stats to reflect changes
        fetchTeacherStats()
        return { success: true, message: data.message }
      } else {
        const errorData = await response.json().catch(() => ({ message: 'Delete failed' }))
        
        // If teacher has dependencies, show confirmation dialog
        if (errorData.dependencies) {
          const confirmDelete = window.confirm(
            `${teacherName} has associated data:\n` +
            `- ${errorData.dependencies.quizzes || 0} quizzes\n` +
            `- ${errorData.dependencies.students || 0} students\n\n` +
            `Are you sure you want to permanently delete this teacher?`
          )
          
          if (confirmDelete) {
            return handleDeleteTeacher(teacherId, teacherName, true)
          } else {
            return { success: false, message: 'Delete cancelled by user' }
          }
        }
        
        console.error('Failed to delete teacher:', errorData)
        return { success: false, message: errorData.message || 'Failed to delete teacher' }
      }
    } catch (error) {
      console.error('Error deleting teacher:', error)
      return { success: false, message: 'Network error: Please check your connection' }
    }
  }

  // Stats configuration with real data
  const statsConfig = [
    { 
      title: 'Total Teachers', 
      value: loading ? 'Loading...' : stats.totalTeachers.toString(), 
      color: 'bg-blue-500', 
      icon: Users 
    },
    { 
      title: 'Active Teachers', 
      value: loading ? 'Loading...' : stats.activeTeachers.toString(), 
      color: 'bg-green-500', 
      icon: CheckCircle 
    },
    { 
      title: 'Pending Approval', 
      value: loading ? 'Loading...' : stats.pendingApproval.toString(), 
      color: 'bg-yellow-500', 
      icon: Clock 
    },
    { 
      title: 'Avg Rating', 
      value: loading ? 'Loading...' : stats.avgRating.toString(), 
      color: 'bg-purple-500', 
      icon: Star 
    }
  ]

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800'
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      case 'inactive': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active': return <CheckCircle className="w-4 h-4 text-green-600" />
      case 'pending': return <Clock className="w-4 h-4 text-yellow-600" />
      case 'inactive': return <XCircle className="w-4 h-4 text-red-600" />
      default: return <Clock className="w-4 h-4 text-gray-600" />
    }
  }

  const filteredTeachers = teachers.filter(teacher => {
    const matchesSearch = teacher.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         teacher.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         teacher.department.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === 'all' || teacher.status === filterStatus
    const matchesDepartment = filterDepartment === 'all' || teacher.department === filterDepartment
    return matchesSearch && matchesStatus && matchesDepartment
  })

  const handleViewDetails = async (teacher) => {
    console.log('handleViewDetails called with teacher:', teacher)
    try {
      // Try to fetch fresh details from API
      const teacherId = teacher.id || teacher._id
      console.log('Using teacher ID:', teacherId)
      
      const result = await handleGetTeacherDetails(teacherId)
      console.log('API result:', result)
      
      if (result.success) {
        console.log('Setting selectedTeacher from API:', result.data)
        setSelectedTeacher(result.data)
      } else {
        // Fallback to existing teacher data if API fails
        console.log('Setting selectedTeacher from fallback:', teacher)
        setSelectedTeacher(teacher)
      }
      
      console.log('Opening modal...')
      setShowDetailsModal(true)
    } catch (error) {
      console.error('Error in handleViewDetails:', error)
      setSelectedTeacher(teacher)
      setShowDetailsModal(true)
    }
  }

  const handleEditTeacher = (teacher) => {
    setEditingTeacher(teacher)
    setShowEditModal(true)
  }

  const handleDeleteTeacherClick = async (teacher) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete teacher "${teacher.name}"?`
    )
    if (confirmDelete) {
      const result = await handleDeleteTeacher(teacher.id, teacher.name)
      if (result.success) {
        alert('Teacher deleted successfully')
      } else {
        alert(`Failed to delete: ${result.message}`)
      }
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Teachers Management</h1>
          <p className="text-gray-600 mt-1">Manage teacher profiles, permissions, and performance</p>
          {error && (
            <div className="mt-2 p-2 bg-red-100 border border-red-300 rounded-md">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}
          {loading && (
            <div className="mt-2 p-2 bg-blue-100 border border-blue-300 rounded-md">
              <p className="text-sm text-blue-700">Loading teacher data...</p>
            </div>
          )}
        </div>
        <div className="flex items-center space-x-3 mt-4 sm:mt-0">
          <button className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            <Upload className="w-4 h-4" />
            <span>Import</span>
          </button>
          <button className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
          <button 
            onClick={refreshAllData}
            disabled={loading}
            className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Refreshing...' : 'Refresh'}</span>
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add Teacher</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsConfig.map((stat, index) => {
          const Icon = stat.icon
          return (
            <div key={index} className="bg-white rounded-xl p-6 card-shadow hover:card-shadow-lg transition-all duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-xl p-6 card-shadow">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search teachers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none w-64"
              />
            </div>
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-gray-400" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="pending">Pending</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <select
              value={filterDepartment}
              onChange={(e) => setFilterDepartment(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            >
              <option value="all">All Departments</option>
              <option value="Mathematics">Mathematics</option>
              <option value="Science">Science</option>
              <option value="Literature">Literature</option>
              <option value="History">History</option>
            </select>
          </div>
          <div className="text-sm text-gray-600">
            Showing {filteredTeachers.length} of {teachers.length} teachers
          </div>
        </div>
      </div>

      {/* Teachers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredTeachers.map((teacher) => (
          <div key={teacher.id} className="bg-white rounded-xl p-6 card-shadow hover:card-shadow-lg transition-all duration-200">
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-start space-x-3">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-medium text-lg">{teacher.avatar}</span>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{teacher.name}</h3>
                  <p className="text-sm text-gray-600">{teacher.department}</p>
                  <div className="flex items-center space-x-1 mt-1">
                    <Star className="w-4 h-4 text-yellow-400 fill-current" />
                    <span className="text-sm font-medium text-gray-700">{teacher.rating}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <div className="flex items-center space-x-1">
                  {getStatusIcon(teacher.status)}
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(teacher.status)}`}>
                    {teacher.status}
                  </span>
                </div>
                <button className="p-1 hover:bg-gray-100 rounded transition-colors">
                  <MoreVertical className="w-4 h-4 text-gray-400" />
                </button>
              </div>
            </div>

            {/* Contact Info */}
            <div className="space-y-2 mb-4">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Mail className="w-4 h-4" />
                <span className="truncate">{teacher.email}</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Phone className="w-4 h-4" />
                <span>{teacher.phone}</span>
              </div>
            </div>

            {/* Subjects */}
            <div className="mb-4">
              <p className="text-sm font-medium text-gray-700 mb-2">Subjects</p>
              <div className="flex flex-wrap gap-1">
                {teacher.subjects.map((subject, index) => (
                  <span key={index} className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-md">
                    {subject}
                  </span>
                ))}
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-3 mb-4">
              <div className="text-center">
                <p className="text-lg font-bold text-gray-900">{teacher.studentsCount}</p>
                <p className="text-xs text-gray-600">Students</p>
              </div>
              <div className="text-center">
                <p className="text-lg font-bold text-gray-900">{teacher.quizzesCreated}</p>
                <p className="text-xs text-gray-600">Quizzes</p>
              </div>
              <div className="text-center">
                <p className="text-lg font-bold text-gray-900">{teacher.approvalRate}%</p>
                <p className="text-xs text-gray-600">Approval</p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center space-x-2 pt-4 border-t border-gray-200">
              <button 
                onClick={() => handleViewDetails(teacher)}
                className="flex-1 flex items-center justify-center space-x-1 py-2 px-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
              >
                <Eye className="w-4 h-4" />
                <span className="text-sm">View Details</span>
              </button>
              <button 
                onClick={() => handleEditTeacher(teacher)}
                className="flex items-center justify-center p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                title="Edit Teacher"
              >
                <Edit className="w-4 h-4" />
              </button>
              <button 
                onClick={() => handleDeleteTeacherClick(teacher)}
                className="flex items-center justify-center p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Delete Teacher"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            {/* Last Activity */}
            <div className="mt-3 text-xs text-gray-500 text-center">
              Last active: {teacher.lastActive}
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredTeachers.length === 0 && (
        <div className="bg-white rounded-xl p-12 text-center card-shadow">
          <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No teachers found</h3>
          <p className="text-gray-600 mb-4">
            {searchTerm || filterStatus !== 'all' || filterDepartment !== 'all'
              ? 'Try adjusting your search or filter criteria.'
              : 'Start by adding your first teacher to the platform.'
            }
          </p>
          <button 
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Add Teacher
          </button>
        </div>
      )}

      {/* Add Teacher Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">Add New Teacher</h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 hover:bg-gray-100 rounded transition-colors"
              >
                <XCircle className="w-5 h-5 text-gray-400" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                  <input
                    type="text"
                    placeholder="Dr. John Doe"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <input
                    type="email"
                    placeholder="john.doe@school.edu"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                  <input
                    type="tel"
                    placeholder="+1 (555) 123-4567"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none">
                    <option>Mathematics</option>
                    <option>Science</option>
                    <option>Literature</option>
                    <option>History</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Subjects (comma-separated)</label>
                <input
                  type="text"
                  placeholder="Calculus, Algebra, Statistics"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Bio</label>
                <textarea
                  placeholder="Brief description of teaching experience and expertise..."
                  rows="3"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>
            </div>

            <div className="flex items-center space-x-3 mt-6">
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                Add Teacher
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Teacher Details Modal */}
      {showDetailsModal && selectedTeacher && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">Teacher Details</h2>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="p-1 hover:bg-gray-100 rounded transition-colors"
              >
                <XCircle className="w-5 h-5 text-gray-400" />
              </button>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Profile Section */}
              <div className="lg:col-span-1">
                <div className="text-center mb-6">
                  <div className="w-24 h-24 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-white font-medium text-2xl">{selectedTeacher.avatar || selectedTeacher.name?.charAt(0) || 'T'}</span>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900">{selectedTeacher.name || 'Unknown Teacher'}</h3>
                  <p className="text-gray-600">{selectedTeacher.department || 'General'}</p>
                  <div className="flex items-center justify-center space-x-1 mt-2">
                    <Star className="w-4 h-4 text-yellow-400 fill-current" />
                    <span className="font-medium text-gray-700">{selectedTeacher.rating || 4.0}</span>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Contact Information</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center space-x-2">
                        <Mail className="w-4 h-4 text-gray-400" />
                        <span>{selectedTeacher.email || 'No email provided'}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Phone className="w-4 h-4 text-gray-400" />
                        <span>{selectedTeacher.phone || 'No phone provided'}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Details Section */}
              <div className="lg:col-span-2 space-y-6">
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Overview</h4>
                  <p className="text-gray-600 mb-4">{selectedTeacher.bio || 'No bio available'}</p>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium text-gray-700">Experience:</span>
                      <p>{selectedTeacher.experience || 'Not specified'}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Joined:</span>
                      <p>{selectedTeacher.joinedDate || 'Unknown'}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Location:</span>
                      <p>{selectedTeacher.location || 'Not specified'}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Status:</span>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedTeacher.status || 'pending')}`}>
                        {selectedTeacher.status || 'pending'}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Subjects</h4>
                  <div className="flex flex-wrap gap-2">
                    {(selectedTeacher.subjects && Array.isArray(selectedTeacher.subjects) ? selectedTeacher.subjects : ['General Studies']).map((subject, index) => (
                      <span key={index} className="px-3 py-1 bg-blue-100 text-blue-700 text-sm rounded-md">
                        {subject}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Qualifications</h4>
                  <ul className="space-y-1 text-sm text-gray-600">
                    {(selectedTeacher.qualifications && Array.isArray(selectedTeacher.qualifications) ? selectedTeacher.qualifications : ['Bachelor\'s Degree']).map((qual, index) => (
                      <li key={index} className="flex items-start space-x-2">
                        <Award className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                        <span>{qual}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Performance Statistics</h4>
                  <div className="grid grid-cols-4 gap-4">
                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                      <p className="text-2xl font-bold text-blue-600">{selectedTeacher.studentsCount || 0}</p>
                      <p className="text-sm text-gray-600">Students</p>
                    </div>
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <p className="text-2xl font-bold text-green-600">{selectedTeacher.quizzesCreated || 0}</p>
                      <p className="text-sm text-gray-600">Quizzes</p>
                    </div>
                    <div className="text-center p-3 bg-purple-50 rounded-lg">
                      <p className="text-2xl font-bold text-purple-600">{selectedTeacher.approvalRate || 0}%</p>
                      <p className="text-sm text-gray-600">Approval Rate</p>
                    </div>
                    <div className="text-center p-3 bg-yellow-50 rounded-lg">
                      <p className="text-2xl font-bold text-yellow-600">{selectedTeacher.rating || 4.0}</p>
                      <p className="text-sm text-gray-600">Rating</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-3 mt-6">
              <button
                onClick={() => setShowDetailsModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Close
              </button>
              <button 
                onClick={() => {
                  setShowDetailsModal(false)
                  handleEditTeacher(selectedTeacher)
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Edit Teacher
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Teacher Modal */}
      {showEditModal && editingTeacher && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">Edit Teacher</h2>
              <button
                onClick={() => {setShowEditModal(false); setEditingTeacher(null)}}
                className="p-1 hover:bg-gray-100 rounded transition-colors"
              >
                <XCircle className="w-5 h-5 text-gray-400" />
              </button>
            </div>
            
            <EditTeacherForm 
              teacher={editingTeacher}
              onSave={handleUpdateTeacher}
              onCancel={() => {setShowEditModal(false); setEditingTeacher(null)}}
            />
          </div>
        </div>
      )}
    </div>
  )
}

// Edit Teacher Form Component
const EditTeacherForm = ({ teacher, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    name: teacher?.name || '',
    email: teacher?.email || '',
    phone: teacher?.phone || '',
    department: teacher?.department || 'Mathematics',
    subjects: Array.isArray(teacher?.subjects) ? teacher.subjects.join(', ') : '',
    bio: teacher?.bio || '',
    isActive: teacher?.status === 'active'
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
      const updateData = {
        ...formData,
        subjects: formData.subjects.split(',').map(s => s.trim()).filter(s => s)
      }

      const result = await onSave(teacher.id, updateData)
      
      if (result.success) {
        setSuccess('Teacher updated successfully!')
        setTimeout(() => {
          onCancel()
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

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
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

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            placeholder="Dr. John Doe"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            placeholder="john.doe@school.edu"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            placeholder="+1 (555) 123-4567"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
          <select 
            name="department"
            value={formData.department}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          >
            <option value="Mathematics">Mathematics</option>
            <option value="Science">Science</option>
            <option value="Literature">Literature</option>
            <option value="History">History</option>
            <option value="Arts">Arts</option>
            <option value="Physical Education">Physical Education</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Subjects (comma-separated)</label>
        <input
          type="text"
          name="subjects"
          value={formData.subjects}
          onChange={handleChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          placeholder="Calculus, Algebra, Statistics"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Bio</label>
        <textarea
          name="bio"
          value={formData.bio}
          onChange={handleChange}
          placeholder="Brief description of teaching experience and expertise..."
          rows="3"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
        />
      </div>

      <div className="flex items-center">
        <input
          type="checkbox"
          name="isActive"
          checked={formData.isActive}
          onChange={handleChange}
          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
        />
        <label className="ml-2 block text-sm text-gray-700">
          Active (Teacher can login and create content)
        </label>
      </div>

      <div className="flex items-center space-x-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <div className="flex items-center justify-center">
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
              Updating...
            </div>
          ) : (
            'Update Teacher'
          )}
        </button>
      </div>

      {/* API Integration Info */}
      <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-3">
        <div className="flex items-start space-x-2">
          <div className="w-2 h-2 rounded-full bg-green-500 mt-2 flex-shrink-0"></div>
          <div>
            <h4 className="text-sm font-medium text-green-900 mb-1">Update API Integration</h4>
            <p className="text-xs text-green-700">
              Connected to: <code className="bg-green-100 px-1 rounded">PUT /api/users/teacher-update/:id</code>
            </p>
            <p className="text-xs text-green-600 mt-1">
              Teacher ID: {teacher?.id}
            </p>
          </div>
        </div>
      </div>
    </form>
  )
}

export default Teachers