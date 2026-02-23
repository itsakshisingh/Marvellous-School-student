import { Loader, MessageSquare, Send, Star, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useAuth } from '../contexts/AuthContext'

const API_BASE_URL = 'https://marv.bhoomi.cloud/api'

const Feedback = () => {
    const { user } = useAuth()
    const [loading, setLoading] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [message, setMessage] = useState('')
    const [rating, setRating] = useState(0)
    const [hoverRating, setHoverRating] = useState(0)
    const [myFeedbacks, setMyFeedbacks] = useState([])
    const [successMessage, setSuccessMessage] = useState('')
    const [errorMessage, setErrorMessage] = useState('')

    const token = user?.accessToken || user?.token || localStorage.getItem('accessToken')

    // Fetch user's previous feedbacks (optional - if API supports it)
    useEffect(() => {
        const fetchMyFeedbacks = async () => {
            if (!token) return

            try {
                setLoading(true)
                // Try to fetch user's own feedbacks if endpoint exists
                const response = await fetch(`${API_BASE_URL}/feedback/my-feedbacks`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                })

                if (response.ok) {
                    const data = await response.json()
                    setMyFeedbacks(Array.isArray(data) ? data : (data.feedbacks || []))
                }
            } catch (err) {
                console.log('Could not fetch previous feedbacks:', err)
            } finally {
                setLoading(false)
            }
        }

        fetchMyFeedbacks()
    }, [token])

    const handleSubmitFeedback = async (e) => {
        e.preventDefault()

        if (!message.trim()) {
            setErrorMessage('Please enter your feedback message')
            return
        }

        if (rating === 0) {
            setErrorMessage('Please select a rating')
            return
        }

        try {
            setSubmitting(true)
            setErrorMessage('')
            setSuccessMessage('')

            const response = await fetch(`${API_BASE_URL}/feedback/submit`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    message: message.trim(),
                    rating: rating
                })
            })

            if (response.ok) {
                const data = await response.json()
                setSuccessMessage('Thank you! Your feedback has been submitted successfully.')
                setMessage('')
                setRating(0)

                // Add to local list if we have one
                if (data.feedback) {
                    setMyFeedbacks(prev => [data.feedback, ...prev])
                }
            } else {
                const errorData = await response.json()
                setErrorMessage(errorData.message || 'Failed to submit feedback. Please try again.')
            }
        } catch (err) {
            console.error('Error submitting feedback:', err)
            setErrorMessage('An error occurred. Please try again.')
        } finally {
            setSubmitting(false)
        }
    }

    const StarRating = ({ value, onChange, onHover, size = 'large' }) => {
        const stars = [1, 2, 3, 4, 5]
        const sizeClass = size === 'large' ? 'w-10 h-10' : 'w-5 h-5'

        return (
            <div className="flex items-center space-x-1">
                {stars.map((star) => (
                    <button
                        key={star}
                        type="button"
                        onClick={() => onChange && onChange(star)}
                        onMouseEnter={() => onHover && onHover(star)}
                        onMouseLeave={() => onHover && onHover(0)}
                        className="focus:outline-none transition-transform hover:scale-110"
                    >
                        <Star
                            className={`${sizeClass} ${star <= (hoverRating || value)
                                ? 'text-yellow-400 fill-yellow-400'
                                : 'text-gray-300'
                                } transition-colors`}
                        />
                    </button>
                ))}
            </div>
        )
    }

    const getRatingText = (rating) => {
        switch (rating) {
            case 1: return 'Poor'
            case 2: return 'Fair'
            case 3: return 'Good'
            case 4: return 'Very Good'
            case 5: return 'Excellent'
            default: return 'Select Rating'
        }
    }

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-6 text-white">
                <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                        <MessageSquare className="w-6 h-6" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold">Share Your Feedback</h1>
                        <p className="text-blue-100">Help us improve by sharing your experience</p>
                    </div>
                </div>
            </div>

            {/* Success/Error Messages */}
            {successMessage && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                        <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                            <Star className="w-4 h-4 text-green-600 fill-green-600" />
                        </div>
                        <span className="text-green-800">{successMessage}</span>
                    </div>
                    <button onClick={() => setSuccessMessage('')} className="text-green-600 hover:text-green-800">
                        <X className="w-5 h-5" />
                    </button>
                </div>
            )}

            {errorMessage && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center justify-between">
                    <span className="text-red-800">{errorMessage}</span>
                    <button onClick={() => setErrorMessage('')} className="text-red-600 hover:text-red-800">
                        <X className="w-5 h-5" />
                    </button>
                </div>
            )}

            {/* Feedback Form */}
            <div className="bg-white rounded-xl p-6 card-shadow">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Submit Feedback</h2>

                <form onSubmit={handleSubmitFeedback} className="space-y-6">
                    {/* Rating */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-3">
                            How would you rate your experience? *
                        </label>
                        <div className="flex items-center space-x-4">
                            <StarRating
                                value={rating}
                                onChange={setRating}
                                onHover={setHoverRating}
                            />
                            <span className={`text-lg font-medium ${rating > 0 ? 'text-yellow-600' : 'text-gray-400'
                                }`}>
                                {getRatingText(hoverRating || rating)}
                            </span>
                        </div>
                    </div>

                    {/* Message */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Your Feedback *
                        </label>
                        <textarea
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            rows={5}
                            placeholder="Tell us about your experience with our exam system. What did you like? What can we improve?"
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
                        />
                        <p className="text-xs text-gray-500 mt-1">{message.length}/500 characters</p>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full md:w-auto px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                    >
                        {submitting ? (
                            <>
                                <Loader className="w-5 h-5 animate-spin" />
                                <span>Submitting...</span>
                            </>
                        ) : (
                            <>
                                <Send className="w-5 h-5" />
                                <span>Submit Feedback</span>
                            </>
                        )}
                    </button>
                </form>
            </div>

            {/* Previous Feedbacks (if available) */}
            {myFeedbacks.length > 0 && (
                <div className="bg-white rounded-xl p-6 card-shadow">
                    <h2 className="text-xl font-semibold text-gray-900 mb-4">Your Previous Feedbacks</h2>

                    <div className="space-y-4">
                        {myFeedbacks.map((feedback, index) => (
                            <div key={feedback._id || index} className="border border-gray-200 rounded-lg p-4">
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center space-x-1">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <Star
                                                key={star}
                                                className={`w-4 h-4 ${star <= feedback.rating
                                                    ? 'text-yellow-400 fill-yellow-400'
                                                    : 'text-gray-300'
                                                    }`}
                                            />
                                        ))}
                                    </div>
                                    <span className="text-xs text-gray-500">
                                        {formatDate(feedback.createdAt)}
                                    </span>
                                </div>
                                <p className="text-gray-700">{feedback.message}</p>
                                {feedback.status && (
                                    <span className={`inline-block mt-2 px-2 py-1 rounded-full text-xs font-medium ${feedback.status === 'reviewed'
                                        ? 'bg-green-100 text-green-700'
                                        : 'bg-yellow-100 text-yellow-700'
                                        }`}>
                                        {feedback.status}
                                    </span>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Tips Section */}
            <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-6 border border-yellow-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">💡 Tips for Great Feedback</h3>
                <ul className="space-y-2 text-gray-700">
                    <li className="flex items-start space-x-2">
                        <span className="text-yellow-500">•</span>
                        <span>Be specific about what you liked or found challenging</span>
                    </li>
                    <li className="flex items-start space-x-2">
                        <span className="text-yellow-500">•</span>
                        <span>Suggest improvements that would enhance your learning experience</span>
                    </li>
                    <li className="flex items-start space-x-2">
                        <span className="text-yellow-500">•</span>
                        <span>Share any technical issues you encountered</span>
                    </li>
                    <li className="flex items-start space-x-2">
                        <span className="text-yellow-500">•</span>
                        <span>Your feedback helps us create a better platform for everyone!</span>
                    </li>
                </ul>
            </div>
        </div>
    )
}

export default Feedback
