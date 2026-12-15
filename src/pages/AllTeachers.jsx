import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Users, RefreshCw, Mail, Phone, Calendar, MapPin, Edit2, Trash2, X } from 'lucide-react'

const AllTeachers = () => {
    const navigate = useNavigate()
    const [teachers, setTeachers] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    // Edit Modal States
    const [showEditModal, setShowEditModal] = useState(false)
    const [editingTeacher, setEditingTeacher] = useState(null)
    const [editForm, setEditForm] = useState({
        name: '',
        phone: '',
        password: '',
        photo: null
    })
    const [editLoading, setEditLoading] = useState(false)
    const [editError, setEditError] = useState('')
    const [editSuccess, setEditSuccess] = useState('')

    // Delete Modal States
    const [showDeleteModal, setShowDeleteModal] = useState(false)
    const [deletingTeacher, setDeletingTeacher] = useState(null)
    const [deleteLoading, setDeleteLoading] = useState(false)

    const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://marvellousbackend.blueheavenspa.com/api'

    // Fetch all teachers
    const fetchTeachers = async () => {
        try {
            setLoading(true)
            setError('')
            const token = localStorage.getItem('accessToken')
            const response = await fetch(`${API_BASE_URL}/teacher/sub-teachers`, {
                headers: { 'Authorization': `Bearer ${token}` }
            })

            if (response.ok) {
                const data = await response.json()
                console.log('Teachers API Response:', data)
                setTeachers(data.subTeachers || [])
            } else {
                setError('Failed to fetch teachers data')
            }
        } catch (err) {
            console.error('Error fetching teachers:', err)
            setError('Network error. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    // Open Edit Modal
    const openEditModal = (teacher) => {
        setEditingTeacher(teacher)
        setEditForm({
            name: teacher.name || '',
            phone: teacher.phone || '',
            password: '',
            photo: null
        })
        setEditError('')
        setEditSuccess('')
        setShowEditModal(true)
    }

    // Handle Edit Submit
    const handleEditSubmit = async (e) => {
        e.preventDefault()
        setEditLoading(true)
        setEditError('')
        setEditSuccess('')

        try {
            const token = localStorage.getItem('accessToken')
            const formData = new FormData()

            if (editForm.name) formData.append('name', editForm.name)
            if (editForm.phone) formData.append('phone', editForm.phone)
            if (editForm.password) formData.append('password', editForm.password)
            if (editForm.photo) formData.append('photo', editForm.photo)

            const response = await fetch(`${API_BASE_URL}/teacher/manage-user/${editingTeacher._id}`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            })

            if (response.ok) {
                setEditSuccess('Teacher updated successfully!')
                fetchTeachers() // Refresh the list
                setTimeout(() => {
                    setShowEditModal(false)
                    setEditSuccess('')
                }, 1500)
            } else {
                const errorData = await response.json()
                setEditError(errorData.message || 'Failed to update teacher')
            }
        } catch (err) {
            console.error('Error updating teacher:', err)
            setEditError('Network error. Please try again.')
        } finally {
            setEditLoading(false)
        }
    }

    // Open Delete Modal
    const openDeleteModal = (teacher) => {
        setDeletingTeacher(teacher)
        setShowDeleteModal(true)
    }

    // Handle Delete
    const handleDelete = async () => {
        setDeleteLoading(true)
        try {
            const token = localStorage.getItem('accessToken')
            const response = await fetch(`${API_BASE_URL}/teacher/manage-user/${deletingTeacher._id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })

            if (response.ok) {
                setShowDeleteModal(false)
                fetchTeachers() // Refresh the list
            } else {
                const errorData = await response.json()
                alert(errorData.message || 'Failed to delete teacher')
            }
        } catch (err) {
            console.error('Error deleting teacher:', err)
            alert('Network error. Please try again.')
        } finally {
            setDeleteLoading(false)
        }
    }

    useEffect(() => {
        fetchTeachers()
    }, [])

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
            {/* Header */}
            <div className="max-w-7xl mx-auto mb-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <button
                            onClick={() => navigate('/teacher-dashboard')}
                            className="p-2 hover:bg-white rounded-lg transition-colors"
                        >
                            <ArrowLeft className="w-6 h-6 text-gray-700" />
                        </button>
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">All Teachers</h1>
                            <p className="text-gray-600 mt-1">Manage your sub-teachers</p>
                        </div>
                    </div>
                    <button
                        onClick={fetchTeachers}
                        disabled={loading}
                        className="flex items-center space-x-2 px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-all disabled:opacity-50"
                    >
                        <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
                        <span>Refresh</span>
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto">
                <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                    {/* Stats Header */}
                    <div className="bg-gradient-to-r from-black to-gray-800 px-6 py-4">
                        <div className="flex items-center justify-between text-white">
                            <div className="flex items-center space-x-3">
                                <Users className="w-6 h-6" />
                                <span className="text-xl font-semibold">Total Teachers: {teachers.length}</span>
                            </div>
                        </div>
                    </div>

                    {/* Loading State */}
                    {loading && (
                        <div className="flex items-center justify-center py-12">
                            <RefreshCw className="w-8 h-8 animate-spin text-gray-600" />
                            <span className="ml-3 text-lg text-gray-600">Loading teachers...</span>
                        </div>
                    )}

                    {/* Error State */}
                    {error && !loading && (
                        <div className="p-6">
                            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                                {error}
                            </div>
                        </div>
                    )}

                    {/* Empty State */}
                    {!loading && !error && teachers.length === 0 && (
                        <div className="text-center py-12 text-gray-500">
                            <Users className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                            <p className="text-lg">No teachers found</p>
                            <p className="text-sm mt-2">Add teachers from the dashboard</p>
                        </div>
                    )}

                    {/* Teachers Table */}
                    {!loading && !error && teachers.length > 0 && (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50 border-b border-gray-200">
                                    <tr>
                                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Teacher</th>
                                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Gender</th>
                                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">DOB</th>
                                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                        <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {teachers.map((teacher, index) => (
                                        <tr key={teacher._id || index} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center">
                                                    <div className="w-12 h-12 bg-gradient-to-br from-black to-gray-700 rounded-full flex items-center justify-center mr-4">
                                                        <span className="text-white font-semibold text-lg">{teacher.name?.charAt(0) || 'T'}</span>
                                                    </div>
                                                    <div>
                                                        <div className="font-medium text-gray-900">{teacher.name || 'N/A'}</div>
                                                        <div className="text-sm text-gray-500">ID: {teacher._id?.slice(-6)}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="space-y-1">
                                                    <div className="flex items-center text-sm text-gray-900">
                                                        <Mail className="w-4 h-4 mr-2 text-gray-400" />
                                                        {teacher.email || 'N/A'}
                                                    </div>
                                                    <div className="flex items-center text-sm text-gray-900">
                                                        <Phone className="w-4 h-4 mr-2 text-gray-400" />
                                                        {teacher.phone || 'N/A'}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-3 py-1 text-xs rounded-full ${teacher.gender === 'male'
                                                    ? 'bg-blue-100 text-blue-700'
                                                    : teacher.gender === 'female'
                                                        ? 'bg-pink-100 text-pink-700'
                                                        : 'bg-gray-100 text-gray-700'
                                                    }`}>
                                                    {teacher.gender || 'N/A'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center text-sm text-gray-900">
                                                    <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                                                    {teacher.dob ? new Date(teacher.dob).toLocaleDateString() : 'N/A'}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-3 py-1 text-xs rounded-full ${teacher.isActive
                                                    ? 'bg-green-100 text-green-700'
                                                    : 'bg-red-100 text-red-700'
                                                    }`}>
                                                    {teacher.isActive ? 'Active' : 'Inactive'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center space-x-2">
                                                    <button
                                                        onClick={() => openEditModal(teacher)}
                                                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                        title="Edit Teacher"
                                                    >
                                                        <Edit2 className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => openDeleteModal(teacher)}
                                                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                        title="Delete Teacher"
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
                    )}
                </div>
            </div>

            {/* Edit Modal */}
            {showEditModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between p-6 border-b">
                            <h2 className="text-xl font-bold text-gray-900">Edit Teacher</h2>
                            <button
                                onClick={() => setShowEditModal(false)}
                                className="p-2 hover:bg-gray-100 rounded-lg"
                            >
                                <X className="w-5 h-5 text-gray-500" />
                            </button>
                        </div>

                        <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
                            {editError && (
                                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                                    {editError}
                                </div>
                            )}
                            {editSuccess && (
                                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
                                    {editSuccess}
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                                <input
                                    type="text"
                                    value={editForm.name}
                                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="Enter name"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                                <input
                                    type="tel"
                                    value={editForm.phone}
                                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="Enter phone number"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">New Password (optional)</label>
                                <input
                                    type="password"
                                    value={editForm.password}
                                    onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="Leave blank to keep current password"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Photo (optional)</label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => setEditForm({ ...editForm, photo: e.target.files[0] })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>

                            <div className="flex space-x-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowEditModal(false)}
                                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={editLoading}
                                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                                >
                                    {editLoading ? 'Updating...' : 'Update Teacher'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-xl max-w-md w-full">
                        <div className="p-6">
                            <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full">
                                <Trash2 className="w-8 h-8 text-red-600" />
                            </div>
                            <h2 className="text-xl font-bold text-gray-900 text-center mb-2">Delete Teacher</h2>
                            <p className="text-gray-600 text-center mb-6">
                                Are you sure you want to delete <span className="font-semibold">{deletingTeacher?.name}</span>? This action cannot be undone.
                            </p>
                            <div className="flex space-x-3">
                                <button
                                    onClick={() => setShowDeleteModal(false)}
                                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleDelete}
                                    disabled={deleteLoading}
                                    className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                                >
                                    {deleteLoading ? 'Deleting...' : 'Delete'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default AllTeachers
