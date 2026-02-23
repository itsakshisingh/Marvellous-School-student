// src/pages/Bookmarks.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bookmark, Loader, AlertCircle, Trash2, BookOpen } from 'lucide-react';

const API_BASE_URL = 'https://marv.bhoomi.cloud/api';

const Bookmarks = () => {
  const navigate = useNavigate();
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [removing, setRemoving] = useState(null);

  const token = localStorage.getItem('accessToken');

  useEffect(() => {
    fetchBookmarks();
  }, []);

  const fetchBookmarks = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/bookmarks`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch bookmarks');
      }

      const data = await response.json();
      setBookmarks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveBookmark = async (questionId) => {
    if (!window.confirm('Remove this bookmark?')) return;

    setRemoving(questionId);
    try {
      const response = await fetch(`${API_BASE_URL}/bookmarks/remove`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ questionId })
      });

      if (response.ok) {
        setBookmarks(prev => prev.filter(b => b.question._id !== questionId));
      } else {
        alert('Failed to remove bookmark');
      }
    } catch (err) {
      console.error('Failed to remove bookmark:', err);
      alert('Failed to remove bookmark');
    } finally {
      setRemoving(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600 font-medium">Loading bookmarks...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-red-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Error</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Bookmark className="w-8 h-8 text-yellow-600 fill-yellow-600" />
            <h1 className="text-3xl font-bold text-gray-900">My Bookmarks</h1>
          </div>
          <p className="text-gray-600">
            Review questions you've bookmarked during exams
          </p>
        </div>

        {/* Bookmarks List */}
        {bookmarks.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-800 mb-2">No Bookmarks Yet</h3>
            <p className="text-gray-600 mb-6">
              Bookmark questions during exams to review them later
            </p>
            <button
              onClick={() => navigate('/browse-quizzes')}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              Browse Quizzes
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {bookmarks.map((bookmark, index) => (
              <div
                key={bookmark._id}
                className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold">
                        Question {index + 1}
                      </span>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        bookmark.question?.type === 'mcq_single' 
                          ? 'bg-blue-100 text-blue-700'
                          : bookmark.question?.type === 'mcq_multi'
                          ? 'bg-purple-100 text-purple-700'
                          : bookmark.question?.type === 'true_false'
                          ? 'bg-pink-100 text-pink-700'
                          : bookmark.question?.type === 'descriptive'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-700'
                      }`}>
                        {bookmark.question?.type === 'mcq_single' && 'Single Choice'}
                        {bookmark.question?.type === 'mcq_multi' && 'Multiple Choice'}
                        {bookmark.question?.type === 'true_false' && 'True/False'}
                        {bookmark.question?.type === 'descriptive' && 'Descriptive'}
                        {bookmark.question?.type === 'numerical' && 'Numerical'}
                        {bookmark.question?.type === 'fill_blank' && 'Fill in Blank'}
                      </span>
                    </div>

                    <h3 className="text-lg font-semibold text-gray-800 mb-4">
                      {bookmark.question?.questionText || bookmark.question?.text || bookmark.question?.question}
                    </h3>

                    {/* Show options for MCQ questions */}
                    {(bookmark.question?.type === 'mcq_single' || bookmark.question?.type === 'mcq_multi') && 
                     bookmark.question?.options && bookmark.question.options.length > 0 && (
                      <div className="space-y-2 mb-4">
                        {bookmark.question.options.map((option, idx) => (
                          <div
                            key={idx}
                            className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200"
                          >
                            <span className="w-6 h-6 rounded-full bg-gray-200 text-gray-700 flex items-center justify-center text-sm font-semibold">
                              {String.fromCharCode(65 + idx)}
                            </span>
                            <span className="text-gray-700">
                              {option.text || option}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="text-sm text-gray-500">
                      Bookmarked on {new Date(bookmark.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </div>
                  </div>

                  <button
                    onClick={() => handleRemoveBookmark(bookmark.question._id)}
                    disabled={removing === bookmark.question._id}
                    className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition disabled:opacity-50"
                  >
                    {removing === bookmark.question._id ? (
                      <Loader className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                    <span className="text-sm font-semibold">Remove</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Bookmarks;
