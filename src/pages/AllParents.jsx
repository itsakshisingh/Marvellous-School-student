import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Users, RefreshCw, Mail, Phone, Calendar, User, Award, BookOpen, Edit2, Trash2, X, MapPin } from 'lucide-react'

const AllParents = () => {
    const navigate = useNavigate()
    const [parents, setParents] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    // Edit Modal States
    const [showEditModal, setShowEditModal] = useState(false)
    const [editingParent, setEditingParent] = useState(null)
    const [editForm, setEditForm] = useState({
        name: '',
        phone: '',
        billingAddress: '',
        photo: null
    })
    const [editLoading, setEditLoading] = useState(false)
    const [editError, setEditError] = useState('')
    const [editSuccess, setEditSuccess] = useState('')

    // Delete Modal States
    const [showDeleteModal, setShowDeleteModal] = useState(false)
    const [deletingParent, setDeletingParent] = useState(null)
    const [deleteLoading, setDeleteLoading] = useState(false)

    const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://marvellousbackend.blueheavenspa.com/api'

    // Fetch all parents
    const fetchParents = async () => {
        try {
            setLoading(true)
            setError('')
            const token = localStorage.getItem('accessToken')
            const response = await fetch(`${API_BASE_URL}/teacher/parents`, {
                headers: { 'Authorization': `Bearer ${token}` }
            })

            if (response.ok) {
                const data = await response.json()
                console.log('Parents API Response:', data)
                setParents(data.parents || [])
            } else {
                setError('Failed to fetch parents data')
            }
        } catch (err) {
            console.error('Error fetching parents:', err)
            setError('Network error. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    // Open Edit Modal
    const openEditModal = (parent) => {
        setEditingParent(parent)
        setEditForm({
            name: parent.name || '',
            phone: parent.phone || '',
            billingAddress: parent.billingAddress || '',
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
            if (editForm.billingAddress) formData.append('billingAddress', editForm.billingAddress)
            if (editForm.photo) formData.append('photo', editForm.photo)

            const response = await fetch(`${API_BASE_URL}/teacher/manage-user/${editingParent._id}`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            })

            if (response.ok) {
                setEditSuccess('Parent updated successfully!')
                fetchParents() // Refresh the list
                setTimeout(() => {
                    setShowEditModal(false)
                    setEditSuccess('')
                }, 1500)
            } else {
                const errorData = await response.json()
                setEditError(errorData.message || 'Failed to update parent')
            }
        } catch (err) {
            console.error('Error updating parent:', err)
            setEditError('Network error. Please try again.')
        } finally {
            setEditLoading(false)
        }
    }

    // Open Delete Modal
    const openDeleteModal = (parent) => {
        setDeletingParent(parent)
        setShowDeleteModal(true)
    }

    // Handle Delete
    const handleDelete = async () => {
        setDeleteLoading(true)
        try {
            const token = localStorage.getItem('accessToken')
            const response = await fetch(`${API_BASE_URL}/teacher/manage-user/${deletingParent._id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })

            if (response.ok) {
                setShowDeleteModal(false)
                fetchParents() // Refresh the list
            } else {
                const errorData = await response.json()
                alert(errorData.message || 'Failed to delete parent')
            }
        } catch (err) {
            console.error('Error deleting parent:', err)
            alert('Network error. Please try again.')
        } finally {
            setDeleteLoading(false)
        }
    }

    useEffect(() => {
        fetchParents()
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
                            <h1 className="text-3xl font-bold text-gray-900">All Parents</h1>
                            <p className="text-gray-600 mt-1">View all registered parents</p>
                        </div>
                    </div>
                    <button
                        onClick={fetchParents}
                        disabled={loading}
                        className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:shadow-md transition-all disabled:opacity-50"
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
                    <div className="bg-gradient-to-r from-blue-600 to-blue-800 px-6 py-4">
                        <div className="flex items-center justify-between text-white">
                            <div className="flex items-center space-x-3">
                                <Users className="w-6 h-6" />
                                <span className="text-xl font-semibold">Total Parents: {parents.length}</span>
                            </div>
                        </div>
                    </div>

                    {/* Loading State */}
                    {loading && (
                        <div className="flex items-center justify-center py-12">
                            <RefreshCw className="w-8 h-8 animate-spin text-gray-600" />
                            <span className="ml-3 text-lg text-gray-600">Loading parents...</span>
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
                    {!loading && !error && parents.length === 0 && (
                        <div className="text-center py-12 text-gray-500">
                            <Users className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                            <p className="text-lg">No parents found</p>
                            <p className="text-sm mt-2">Add parents from the dashboard</p>
                        </div>
                    )}

                    {/* Parents Grid */}
                    {!loading && !error && parents.length > 0 && (
                        <div className="p-6 space-y-4">
                            {parents.map((parent, index) => (
                                <div key={parent._id || index} className="bg-gray-50 rounded-xl p-6 hover:shadow-md transition-all border border-gray-200">
                                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                        {/* Left Column - Basic Info */}
                                        <div className="space-y-4">
                                            <div className="flex items-center space-x-4 mb-4">
                                                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full flex items-center justify-center">
                                                    <span className="text-white font-bold text-2xl">{parent.name?.charAt(0) || 'P'}</span>
                                                </div>
                                                <div>
                                                    <h3 className="text-lg font-bold text-gray-900">{parent.name || 'N/A'}</h3>
                                                    <div className="flex items-center space-x-2 mt-1">
                                                        <span className={`px-2 py-1 text-xs rounded-full ${parent.isActive
                                                            ? 'bg-green-100 text-green-700'
                                                            : 'bg-red-100 text-red-700'
                                                            }`}>
                                                            {parent.isActive ? 'Active' : 'Inactive'}
                                                        </span>
                                                        {parent.profileEditRequested && (
                                                            <span className="px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-700">
                                                                Edit Requested
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <h4 className="text-xs font-semibold text-gray-500 uppercase">Contact Information</h4>
                                                <div className="flex items-center text-sm text-gray-900">
                                                    <Mail className="w-4 h-4 mr-2 text-blue-500" />
                                                    <span className="truncate">{parent.email || 'N/A'}</span>
                                                </div>
                                                <div className="flex items-center text-sm text-gray-900">
                                                    <Phone className="w-4 h-4 mr-2 text-blue-500" />
                                                    {parent.phone || 'N/A'}
                                                </div>
                                                {parent.billingAddress && (
                                                    <div className="flex items-start text-sm text-gray-900">
                                                        <MapPin className="w-4 h-4 mr-2 text-blue-500 mt-0.5" />
                                                        <span className="flex-1">{parent.billingAddress}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Middle Column - Children Association */}
                                        <div className="space-y-4">
                                            <div className="space-y-2">
                                                <div className="flex items-center justify-between">
                                                    <h4 className="text-xs font-semibold text-gray-500 uppercase">Associated Children</h4>
                                                    <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                                                        {parent.children?.length || 0}
                                                    </span>
                                                </div>

                                                {parent.children && parent.children.length > 0 ? (
                                                    <div className="space-y-3 mt-3">
                                                        {parent.children.map((child, idx) => (
                                                            <div key={child._id || idx} className="bg-white rounded-lg p-3 border border-gray-200">
                                                                <div className="flex items-start space-x-3">
                                                                    <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-700 rounded-full flex items-center justify-center flex-shrink-0">
                                                                        <span className="text-white font-semibold text-sm">{child.name?.charAt(0) || 'S'}</span>
                                                                    </div>
                                                                    <div className="flex-1 min-w-0">
                                                                        <p className="font-medium text-gray-900 text-sm">{child.name || 'N/A'}</p>
                                                                        <div className="flex items-center space-x-2 mt-1">
                                                                            <BookOpen className="w-3 h-3 text-purple-500" />
                                                                            <span className="text-xs text-gray-600">{child.className || 'N/A'}</span>
                                                                        </div>
                                                                        <p className="text-xs text-gray-500 truncate mt-1">{child.email || 'N/A'}</p>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <div className="text-center py-6 text-gray-400">
                                                        <User className="w-12 h-12 mx-auto mb-2 opacity-50" />
                                                        <p className="text-sm">No children associated</p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Right Column - Additional Info */}
                                        <div className="space-y-4">
                                            <div className="space-y-2">
                                                <h4 className="text-xs font-semibold text-gray-500 uppercase">Account Details</h4>
                                                <div className="text-sm text-gray-900">
                                                    <span className="text-gray-500">Role:</span>
                                                    <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium uppercase">
                                                        {parent.role || 'Parent'}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <h4 className="text-xs font-semibold text-gray-500 uppercase">Registration</h4>
                                                <div className="text-sm text-gray-900">
                                                    <span className="text-gray-500">Joined:</span>
                                                    <span className="ml-2">{parent.createdAt ? new Date(parent.createdAt).toLocaleDateString() : 'N/A'}</span>
                                                </div>
                                                <div className="text-sm text-gray-900">
                                                    <span className="text-gray-500">Last Updated:</span>
                                                    <span className="ml-2">{parent.updatedAt ? new Date(parent.updatedAt).toLocaleDateString() : 'N/A'}</span>
                                                </div>
                                                <div className="text-sm text-gray-900">
                                                    <span className="text-gray-500">ID:</span>
                                                    <span className="ml-2 text-xs font-mono bg-gray-100 px-2 py-1 rounded">{parent._id?.slice(-8) || 'N/A'}</span>
                                                </div>
                                            </div>

                                            {/* Action Buttons */}
                                            <div className="flex items-center space-x-2 pt-2">
                                                <button
                                                    onClick={() => openEditModal(parent)}
                                                    className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                    <span>Edit</span>
                                                </button>
                                                <button
                                                    onClick={() => openDeleteModal(parent)}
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
                            <h2 className="text-xl font-bold text-gray-900">Edit Parent</h2>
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
                                    placeholder="Enter parent name"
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
                                <label className="block text-sm font-medium text-gray-700 mb-1">Billing Address</label>
                                <textarea
                                    value={editForm.billingAddress}
                                    onChange={(e) => setEditForm({ ...editForm, billingAddress: e.target.value })}
                                    rows={3}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="Enter billing address"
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
                                    {editLoading ? 'Updating...' : 'Update Parent'}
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
                            <h2 className="text-xl font-bold text-gray-900 text-center mb-2">Delete Parent</h2>
                            <p className="text-gray-600 text-center mb-6">
                                Are you sure you want to delete <span className="font-semibold">{deletingParent?.name}</span>? This action cannot be undone.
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

export default AllParents
