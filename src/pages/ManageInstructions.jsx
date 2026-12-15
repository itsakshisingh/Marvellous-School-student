import { Plus, Edit2, Trash2, Search, RefreshCw, BookOpen, CheckCircle, XCircle, FileText } from 'lucide-react'
import { useEffect, useState } from 'react'
import { API_BASE_URL } from '../config/api';


const ManageInstructions = () => {
    const [instructions, setInstructions] = useState([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const [showModal, setShowModal] = useState(false)
    const [editingInstruction, setEditingInstruction] = useState(null)
    const [formData, setFormData] = useState({
        title: '',
        content: '',
        isActive: true
    })
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1)
    const [itemsPerPage, setItemsPerPage] = useState(10)

    // Fetch all instructions
    const fetchInstructions = async () => {
        try {
            setLoading(true)
            const token = localStorage.getItem('accessToken')
            const response = await fetch(`${API_BASE_URL}/instructions/list`, {
                headers: { 'Authorization': `Bearer ${token}` }
            })

            if (response.ok) {
                const data = await response.json()
                // Ensure data is an array, handle cases where API might wrap it in an object
                const dataList = Array.isArray(data) ? data : (data.instructions || [])
                setInstructions(dataList)
            } else {
                const errorData = await response.json()
                setError(errorData.message || 'Failed to fetch instructions')
            }
        } catch (err) {
            setError('Error fetching instructions: ' + err.message)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchInstructions()
    }, [])

    // Handle form submit (Create or Update)
    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setSuccess('')

        try {
            const token = localStorage.getItem('accessToken')
            const url = editingInstruction
                ? `${API_BASE_URL}/instructions/update/${editingInstruction._id}`
                : `${API_BASE_URL}/instructions/add`

            const method = editingInstruction ? 'PUT' : 'POST'

            const response = await fetch(url, {
                method,
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            })

            if (response.ok) {
                setSuccess(editingInstruction ? 'Instruction updated successfully!' : 'Instruction added successfully!')
                setShowModal(false)
                setFormData({ title: '', content: '', isActive: true })
                setEditingInstruction(null)
                fetchInstructions()
                setTimeout(() => setSuccess(''), 3000)
            } else {
                const data = await response.json()
                setError(data.message || 'Operation failed')
            }
        } catch (err) {
            setError('Error: ' + err.message)
        }
    }

    // Handle delete
    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this instruction?')) return

        try {
            const token = localStorage.getItem('accessToken')
            const response = await fetch(`${API_BASE_URL}/instructions/delete/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            })

            if (response.ok) {
                setSuccess('Instruction deleted successfully!')
                fetchInstructions()
                setTimeout(() => setSuccess(''), 3000)
            } else {
                const errorData = await response.json()
                setError(errorData.message || 'Failed to delete instruction')
            }
        } catch (err) {
            setError('Error deleting instruction: ' + err.message)
        }
    }

    // Handle edit
    const handleEdit = (instruction) => {
        setEditingInstruction(instruction)
        setFormData({
            title: instruction.title,
            content: instruction.content || '',
            isActive: instruction.isActive ?? true
        })
        setShowModal(true)
    }

    // Handle add new
    const handleAddNew = () => {
        setEditingInstruction(null)
        setFormData({ title: '', content: '', isActive: true })
        setShowModal(true)
    }

    // Filter instructions
    const filteredInstructions = Array.isArray(instructions)
        ? instructions.filter(instruction =>
            instruction.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (instruction.content && instruction.content.toLowerCase().includes(searchTerm.toLowerCase()))
        )
        : []

    // Pagination logic
    const indexOfLastItem = currentPage * itemsPerPage
    const indexOfFirstItem = indexOfLastItem - itemsPerPage
    const currentItems = filteredInstructions.slice(indexOfFirstItem, indexOfLastItem)
    const totalPages = Math.ceil(filteredInstructions.length / itemsPerPage)

    // Reset to page 1 when search term changes
    useEffect(() => {
        setCurrentPage(1)
    }, [searchTerm])

    return (
        <div className="p-4 sm:p-6 space-y-6 bg-gray-50/50 min-h-screen">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Manage Instructions</h1>
                    <p className="text-gray-600 mt-1">Create reusable instruction sets for your exams</p>
                </div>
                <button
                    onClick={handleAddNew}
                    className="flex items-center justify-center space-x-2 px-5 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 active:scale-95"
                >
                    <Plus className="w-5 h-5" />
                    <span className="font-semibold">Add Instruction</span>
                </button>
            </div>

            {/* Success/Error Messages */}
            {success && (
                <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-xl animate-in fade-in slide-in-from-top-2 duration-300">
                    <div className="flex items-center space-x-2">
                        <CheckCircle className="w-5 h-5" />
                        <span className="font-medium">{success}</span>
                    </div>
                </div>
            )}
            {error && (
                <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-xl animate-in fade-in slide-in-from-top-2 duration-300">
                    <div className="flex items-center space-x-2">
                        <XCircle className="w-5 h-5" />
                        <span className="font-medium">{error}</span>
                    </div>
                </div>
            )}

            {/* Search and Refresh */}
            <div className="flex flex-col sm:flex-row items-center gap-4">
                <div className="w-full sm:flex-1 relative">
                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Search instructions..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-50 focus:border-blue-500 outline-none transition-all shadow-sm"
                    />
                </div>
                <button
                    onClick={fetchInstructions}
                    className="w-full sm:w-auto flex items-center justify-center space-x-2 px-5 py-3 bg-white border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-all shadow-sm active:scale-95"
                >
                    <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin text-blue-600' : ''}`} />
                    <span className="font-medium">Refresh</span>
                </button>
            </div>

            {/* Instructions Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50/50 border-b border-gray-100">
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Title</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Instruction Content</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Created At</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {loading && instructions.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="px-6 py-20 text-center">
                                        <div className="flex flex-col items-center justify-center">
                                            <RefreshCw className="w-10 h-10 animate-spin text-blue-600 mb-4" />
                                            <p className="text-gray-500 font-medium">Loading instructions...</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredInstructions.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="px-6 py-20 text-center">
                                        <div className="flex flex-col items-center justify-center">
                                            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                                                <FileText className="w-8 h-8 text-gray-300" />
                                            </div>
                                            <p className="text-gray-500 font-medium">No instructions found.</p>
                                            <button onClick={handleAddNew} className="text-blue-600 font-bold mt-2 hover:underline">Create your first set!</button>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                currentItems.map((instruction) => (
                                    <tr key={instruction._id} className="hover:bg-blue-50/30 transition-colors group">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center space-x-3">
                                                <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center font-bold">
                                                    {instruction.title?.charAt(0).toUpperCase()}
                                                </div>
                                                <span className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors uppercase tracking-tight">
                                                    {instruction.title}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="max-w-xs sm:max-w-md">
                                                <p className="text-sm text-gray-600 line-clamp-2 leading-relaxed">
                                                    {instruction.content || 'No content provided'}
                                                </p>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="text-sm text-gray-500 font-medium">
                                                {instruction.createdAt
                                                    ? new Date(instruction.createdAt).toLocaleDateString('en-IN', {
                                                        day: '2-digit',
                                                        month: 'short',
                                                        year: 'numeric',
                                                        hour: '2-digit',
                                                        minute: '2-digit'
                                                    })
                                                    : 'Just now'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right">
                                            <div className="flex items-center justify-end space-x-2">
                                                <button
                                                    onClick={() => handleEdit(instruction)}
                                                    className="p-2 text-blue-600 bg-blue-50 hover:bg-blue-600 hover:text-white rounded-lg transition-all"
                                                    title="Edit"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(instruction._id)}
                                                    className="p-2 text-red-500 bg-red-50 hover:bg-red-600 hover:text-white rounded-lg transition-all"
                                                    title="Delete"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Controls */}
                {filteredInstructions.length > 0 && (
                    <div className="bg-white px-6 py-4 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="text-sm text-gray-500 font-medium">
                            Showing <span className="text-gray-900">{indexOfFirstItem + 1}</span> to <span className="text-gray-900">{Math.min(indexOfLastItem, filteredInstructions.length)}</span> of <span className="text-gray-900">{filteredInstructions.length}</span> instructions
                        </div>

                        <div className="flex items-center space-x-2">
                            <select
                                value={itemsPerPage}
                                onChange={(e) => {
                                    setItemsPerPage(Number(e.target.value))
                                    setCurrentPage(1)
                                }}
                                className="mr-4 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                            >
                                <option value={5}>5 per page</option>
                                <option value={10}>10 per page</option>
                                <option value={25}>25 per page</option>
                                <option value={50}>50 per page</option>
                            </select>

                            <button
                                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                disabled={currentPage === 1}
                                className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-all"
                            >
                                Previous
                            </button>

                            <div className="flex items-center space-x-1">
                                {[...Array(totalPages)].map((_, i) => (
                                    <button
                                        key={i + 1}
                                        onClick={() => setCurrentPage(i + 1)}
                                        className={`w-9 h-9 rounded-lg text-sm font-bold transition-all ${currentPage === i + 1
                                                ? 'bg-blue-600 text-white shadow-md'
                                                : 'text-gray-600 hover:bg-gray-100'
                                            }`}
                                    >
                                        {i + 1}
                                    </button>
                                ))}
                            </div>

                            <button
                                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                disabled={currentPage === totalPages}
                                className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-all"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
                    <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden transform transition-all animate-in zoom-in-95 duration-300">
                        <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
                            <h3 className="text-xl font-bold text-gray-900 uppercase">
                                {editingInstruction ? 'Edit Instruction' : 'Add New Instruction'}
                            </h3>
                            <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 p-2 hover:bg-gray-100 rounded-full transition-colors">
                                <XCircle className="w-6 h-6" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-5">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">
                                    Instruction Title *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-50 focus:border-blue-500 outline-none transition-all shadow-sm"
                                    placeholder="e.g., General Quiz Rules, Coding Contest Guide"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">
                                    Instruction Content *
                                </label>
                                <textarea
                                    required
                                    value={formData.content}
                                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                                    rows="6"
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-50 focus:border-blue-500 outline-none transition-all shadow-sm resize-none"
                                    placeholder="Describe the rules and instructions..."
                                />
                            </div>

                            <div className="flex items-center p-3 bg-gray-50 rounded-xl border border-gray-100">
                                <label className="flex items-center cursor-pointer group w-full">
                                    <input
                                        type="checkbox"
                                        checked={formData.isActive}
                                        onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                                        className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                    />
                                    <span className="ml-3 text-sm font-bold text-gray-700 group-hover:text-blue-600 transition-colors">
                                        Active (Visible for selection)
                                    </span>
                                </label>
                            </div>

                            <div className="flex space-x-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowModal(false)
                                        setEditingInstruction(null)
                                        setFormData({ title: '', content: '', isActive: true })
                                    }}
                                    className="flex-1 px-4 py-3 border border-gray-200 text-gray-700 rounded-xl font-bold hover:bg-gray-50 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 active:scale-[0.98]"
                                >
                                    {editingInstruction ? 'Update Set' : 'Save Instruction'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}

export default ManageInstructions
