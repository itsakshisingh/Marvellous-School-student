import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Users, RefreshCw, Mail, Phone, School, BookOpen, Calendar, MapPin, Award, User, Edit2, Trash2, X } from 'lucide-react'

const AllStudents = () => {
    const navigate = useNavigate()
    const [students, setStudents] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    // Edit Modal States
    const [showEditModal, setShowEditModal] = useState(false)
    const [editingStudent, setEditingStudent] = useState(null)
    const [editForm, setEditForm] = useState({
        name: '',
        className: '',
        schoolName: '',
        fatherName: '',
        photo: null
    })
    const [editLoading, setEditLoading] = useState(false)
    const [editError, setEditError] = useState('')
    const [editSuccess, setEditSuccess] = useState('')

    // Delete Modal States
    const [showDeleteModal, setShowDeleteModal] = useState(false)
    const [deletingStudent, setDeletingStudent] = useState(null)
    const [deleteLoading, setDeleteLoading] = useState(false)

    const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://marvellousbackend.blueheavenspa.com/api'

    // Fetch all students
    const fetchStudents = async () => {
        try {
            setLoading(true)
            setError('')
            const token = localStorage.getItem('accessToken')
            const response = await fetch(`${API_BASE_URL}/teacher/students`, {
                headers: { 'Authorization': `Bearer ${token}` }
            })

            if (response.ok) {
                const data = await response.json()
                console.log('Students API Response:', data)
                setStudents(data.students || [])
            } else {
                setError('Failed to fetch students data')
            }
        } catch (err) {
            console.error('Error fetching students:', err)
            setError('Network error. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    // Open Edit Modal
    const openEditModal = (student) => {
        setEditingStudent(student)
        setEditForm({
            name: student.name || '',
            className: student.className || '',
            schoolName: student.schoolName || '',
            fatherName: student.fatherName || '',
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
            if (editForm.className) formData.append('className', editForm.className)
            if (editForm.schoolName) formData.append('schoolName', editForm.schoolName)
            if (editForm.fatherName) formData.append('fatherName', editForm.fatherName)
            if (editForm.photo) formData.append('photo', editForm.photo)

            const response = await fetch(`${API_BASE_URL}/teacher/manage-user/${editingStudent._id}`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            })

            if (response.ok) {
                setEditSuccess('Student updated successfully!')
                fetchStudents() // Refresh the list
                setTimeout(() => {
                    setShowEditModal(false)
                    setEditSuccess('')
                }, 1500)
            } else {
                const errorData = await response.json()
                setEditError(errorData.message || 'Failed to update student')
            }
        } catch (err) {
            console.error('Error updating student:', err)
            setEditError('Network error. Please try again.')
        } finally {
            setEditLoading(false)
        }
    }

    // Open Delete Modal
    const openDeleteModal = (student) => {
        setDeletingStudent(student)
        setShowDeleteModal(true)
    }

    // Handle Delete
    const handleDelete = async () => {
        setDeleteLoading(true)
        try {
            const token = localStorage.getItem('accessToken')
            const response = await fetch(`${API_BASE_URL}/teacher/manage-user/${deletingStudent._id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })

            if (response.ok) {
                setShowDeleteModal(false)
                fetchStudents() // Refresh the list
            } else {
                const errorData = await response.json()
                alert(errorData.message || 'Failed to delete student')
            }
        } catch (err) {
            console.error('Error deleting student:', err)
            alert('Network error. Please try again.')
        } finally {
            setDeleteLoading(false)
        }
    }

    useEffect(() => {
        fetchStudents()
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
                            <h1 className="text-3xl font-bold text-gray-900">All Students</h1>
                            <p className="text-gray-600 mt-1">View all registered students</p>
                        </div>
                    </div>
                    <button
                        onClick={fetchStudents}
                        disabled={loading}
                        className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg hover:shadow-md transition-all disabled:opacity-50"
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
                    <div className="bg-gradient-to-r from-purple-600 to-purple-800 px-6 py-4">
                        <div className="flex items-center justify-between text-white">
                            <div className="flex items-center space-x-3">
                                <Users className="w-6 h-6" />
                                <span className="text-xl font-semibold">Total Students: {students.length}</span>
                            </div>
                        </div>
                    </div>

                    {/* Loading State */}
                    {loading && (
                        <div className="flex items-center justify-center py-12">
                            <RefreshCw className="w-8 h-8 animate-spin text-gray-600" />
                            <span className="ml-3 text-lg text-gray-600">Loading students...</span>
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
                    {!loading && !error && students.length === 0 && (
                        <div className="text-center py-12 text-gray-500">
                            <Users className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                            <p className="text-lg">No students found</p>
                            <p className="text-sm mt-2">Add students from the dashboard</p>
                        </div>
                    )}

                    {/* Students Grid */}
                    {!loading && !error && students.length > 0 && (
                        <div className="p-6 space-y-4">
                            {students.map((student, index) => (
                                <div key={student._id || index} className="bg-gray-50 rounded-xl p-6 hover:shadow-md transition-all border border-gray-200">
                                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                        {/* Left Column - Basic Info */}
                                        <div className="space-y-4">
                                            <div className="flex items-center space-x-4 mb-4">
                                                <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-700 rounded-full flex items-center justify-center">
                                                    <span className="text-white font-bold text-2xl">{student.name?.charAt(0) || 'S'}</span>
                                                </div>
                                                <div>
                                                    <h3 className="text-lg font-bold text-gray-900">{student.name || 'N/A'}</h3>
                                                    {student.username && (
                                                        <p className="text-sm text-gray-500">@{student.username}</p>
                                                    )}
                                                    <div className="flex items-center space-x-2 mt-1">
                                                        <span className={`px-2 py-1 text-xs rounded-full ${student.isActive
                                                            ? 'bg-green-100 text-green-700'
                                                            : 'bg-red-100 text-red-700'
                                                            }`}>
                                                            {student.isActive ? 'Active' : 'Inactive'}
                                                        </span>
                                                        <span className={`px-2 py-1 text-xs rounded-full ${student.gender === 'male'
                                                            ? 'bg-blue-100 text-blue-700'
                                                            : student.gender === 'female'
                                                                ? 'bg-pink-100 text-pink-700'
                                                                : 'bg-gray-100 text-gray-700'
                                                            }`}>
                                                            {student.gender || 'N/A'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <h4 className="text-xs font-semibold text-gray-500 uppercase">Contact Information</h4>
                                                <div className="flex items-center text-sm text-gray-900">
                                                    <Mail className="w-4 h-4 mr-2 text-purple-500" />
                                                    <span className="truncate">{student.email || 'N/A'}</span>
                                                </div>
                                                <div className="flex items-center text-sm text-gray-900">
                                                    <Phone className="w-4 h-4 mr-2 text-purple-500" />
                                                    {student.phone || 'N/A'}
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <h4 className="text-xs font-semibold text-gray-500 uppercase">Personal Details</h4>
                                                <div className="flex items-center text-sm text-gray-900">
                                                    <Calendar className="w-4 h-4 mr-2 text-purple-500" />
                                                    <span className="text-gray-500">DOB:</span>
                                                    <span className="ml-2">{student.dob ? new Date(student.dob).toLocaleDateString() : 'N/A'}</span>
                                                </div>
                                                <div className="flex items-center text-sm text-gray-900">
                                                    <User className="w-4 h-4 mr-2 text-purple-500" />
                                                    <span className="text-gray-500">Father:</span>
                                                    <span className="ml-2">{student.fatherName || 'N/A'}</span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Middle Column - Academic Info */}
                                        <div className="space-y-4">
                                            <div className="space-y-2">
                                                <h4 className="text-xs font-semibold text-gray-500 uppercase">Academic Information</h4>
                                                <div className="flex items-center text-sm text-gray-900">
                                                    <BookOpen className="w-4 h-4 mr-2 text-purple-500" />
                                                    <span className="font-medium">Class:</span>
                                                    <span className="ml-2">{student.className || 'N/A'}</span>
                                                </div>
                                                <div className="flex items-center text-sm text-gray-900">
                                                    <School className="w-4 h-4 mr-2 text-purple-500" />
                                                    <span className="font-medium">School:</span>
                                                    <span className="ml-2">{student.schoolName || 'N/A'}</span>
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <h4 className="text-xs font-semibold text-gray-500 uppercase">Competition Details</h4>
                                                <div className="space-y-1">
                                                    <div className="flex items-center text-sm">
                                                        <Award className="w-4 h-4 mr-2 text-purple-500" />
                                                        <span className="text-gray-500">Level:</span>
                                                        <span className="ml-2 px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs font-medium">
                                                            {student.competitionLevel || 'N/A'}
                                                        </span>
                                                    </div>
                                                    <div className="text-sm text-gray-900 ml-6">
                                                        <span className="text-gray-500">Choose Level:</span> {student.chooseLevel || 'N/A'}
                                                    </div>
                                                    <div className="text-sm text-gray-900 ml-6">
                                                        <span className="text-gray-500">Choose Term:</span> {student.chooseTerm || 'N/A'}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <h4 className="text-xs font-semibold text-gray-500 uppercase">Address</h4>
                                                <div className="flex items-start text-sm text-gray-900">
                                                    <MapPin className="w-4 h-4 mr-2 text-purple-500 mt-0.5" />
                                                    <p className="flex-1">{student.billingAddress || 'N/A'}</p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Right Column - Additional Info */}
                                        <div className="space-y-4">
                                            <div className="space-y-2">
                                                <h4 className="text-xs font-semibold text-gray-500 uppercase">Categories & Subjects</h4>
                                                <div className="text-sm text-gray-900">
                                                    <span className="text-gray-500">Allowed Categories:</span>
                                                    <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                                                        {student.allowedCategories?.length || 0}
                                                    </span>
                                                </div>
                                                <div className="text-sm text-gray-900">
                                                    <span className="text-gray-500">Allowed Sub-Categories:</span>
                                                    <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                                                        {student.allowedSubCategories?.length || 0}
                                                    </span>
                                                </div>
                                                <div className="text-sm text-gray-900">
                                                    <span className="text-gray-500">Allowed Subjects:</span>
                                                    <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                                                        {student.allowedSubjects?.length || 0}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <h4 className="text-xs font-semibold text-gray-500 uppercase">Profile</h4>
                                                <div className="text-sm text-gray-900">
                                                    <span className="text-gray-500">Edit Requested:</span>
                                                    <span className={`ml-2 px-2 py-1 text-xs rounded ${student.profileEditRequested
                                                        ? 'bg-yellow-100 text-yellow-700'
                                                        : 'bg-gray-100 text-gray-700'
                                                        }`}>
                                                        {student.profileEditRequested ? 'Yes' : 'No'}
                                                    </span>
                                                </div>
                                                {student.photo && (
                                                    <div className="text-sm text-gray-900">
                                                        <span className="text-gray-500">Photo:</span>
                                                        <span className="ml-2 text-xs bg-green-100 text-green-700 px-2 py-1 rounded">✓ Uploaded</span>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="space-y-2">
                                                <h4 className="text-xs font-semibold text-gray-500 uppercase">Registration</h4>
                                                <div className="text-sm text-gray-900">
                                                    <span className="text-gray-500">Joined:</span>
                                                    <span className="ml-2">{student.createdAt ? new Date(student.createdAt).toLocaleDateString() : 'N/A'}</span>
                                                </div>
                                                <div className="text-sm text-gray-900">
                                                    <span className="text-gray-500">Last Updated:</span>
                                                    <span className="ml-2">{student.updatedAt ? new Date(student.updatedAt).toLocaleDateString() : 'N/A'}</span>
                                                </div>
                                                <div className="text-sm text-gray-900">
                                                    <span className="text-gray-500">ID:</span>
                                                    <span className="ml-2 text-xs font-mono bg-gray-100 px-2 py-1 rounded">{student._id?.slice(-8) || 'N/A'}</span>
                                                </div>
                                            </div>

                                            {/* Action Buttons */}
                                            <div className="flex items-center space-x-2 pt-2">
                                                <button
                                                    onClick={() => openEditModal(student)}
                                                    className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                    <span>Edit</span>
                                                </button>
                                                <button
                                                    onClick={() => openDeleteModal(student)}
                                                    className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 transition-colors"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                    <span>Delete</span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Edit Modal */}
            {showEditModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between p-6 border-b">
                            <h2 className="text-xl font-bold text-gray-900">Edit Student</h2>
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
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                                    placeholder="Enter student name"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Class</label>
                                <input
                                    type="text"
                                    value={editForm.className}
                                    onChange={(e) => setEditForm({ ...editForm, className: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                                    placeholder="e.g., 12th Grade"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">School Name</label>
                                <input
                                    type="text"
                                    value={editForm.schoolName}
                                    onChange={(e) => setEditForm({ ...editForm, schoolName: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                                    placeholder="Enter school name"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Father's Name</label>
                                <input
                                    type="text"
                                    value={editForm.fatherName}
                                    onChange={(e) => setEditForm({ ...editForm, fatherName: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                                    placeholder="Enter father's name"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Photo (optional)</label>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => setEditForm({ ...editForm, photo: e.target.files[0] })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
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
                                    className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50"
                                >
                                    {editLoading ? 'Updating...' : 'Update Student'}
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
                            <h2 className="text-xl font-bold text-gray-900 text-center mb-2">Delete Student</h2>
                            <p className="text-gray-600 text-center mb-6">
                                Are you sure you want to delete <span className="font-semibold">{deletingStudent?.name}</span>? This action cannot be undone.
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

export default AllStudents
