// src/pages/ReportedQuestions.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Flag, Loader, AlertCircle, CheckCircle, Eye } from 'lucide-react';

const API_BASE_URL = 'https://marv.bhoomi.cloud/api';

const ReportedQuestions = () => {
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all'); // all, pending, resolved

  const token = localStorage.getItem('accessToken');

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/reports/questions`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch reported questions');
      }

      const data = await response.json();
      setReports(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResolveReport = async (reportId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/reports/resolve/${reportId}`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        setReports(prev => prev.map(report => 
          report._id === reportId 
            ? { ...report, status: 'resolved' }
            : report
        ));
        alert('✅ Report marked as resolved');
      } else {
        alert('❌ Failed to resolve report');
      }
    } catch (err) {
      console.error('Failed to resolve report:', err);
      alert('❌ Failed to resolve report');
    }
  };

  const filteredReports = reports.filter(report => {
    if (filter === 'all') return true;
    return report.status === filter;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600 font-medium">Loading reports...</p>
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
            onClick={() => navigate('/teacher-dashboard')}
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
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Flag className="w-8 h-8 text-red-600 fill-red-600" />
            <h1 className="text-3xl font-bold text-gray-900">Reported Questions</h1>
          </div>
          <p className="text-gray-600">
            Review and manage questions reported by students
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="bg-white rounded-xl shadow-lg p-2 mb-6 flex gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`flex-1 px-4 py-2 rounded-lg font-semibold transition ${
              filter === 'all'
                ? 'bg-blue-600 text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            All Reports ({reports.length})
          </button>
          <button
            onClick={() => setFilter('pending')}
            className={`flex-1 px-4 py-2 rounded-lg font-semibold transition ${
              filter === 'pending'
                ? 'bg-orange-600 text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Pending ({reports.filter(r => r.status === 'pending').length})
          </button>
          <button
            onClick={() => setFilter('resolved')}
            className={`flex-1 px-4 py-2 rounded-lg font-semibold transition ${
              filter === 'resolved'
                ? 'bg-green-600 text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            Resolved ({reports.filter(r => r.status === 'resolved').length})
          </button>
        </div>

        {/* Reports List */}
        {filteredReports.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <Flag className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-800 mb-2">
              {filter === 'all' ? 'No Reports Yet' : `No ${filter} Reports`}
            </h3>
            <p className="text-gray-600">
              {filter === 'all' 
                ? 'Students haven\'t reported any questions yet'
                : `There are no ${filter} reports at the moment`
              }
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredReports.map((report, index) => (
              <div
                key={report._id}
                className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow"
              >
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-semibold">
                      Report #{index + 1}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      report.status === 'resolved'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-orange-100 text-orange-700'
                    }`}>
                      {report.status === 'resolved' ? '✓ Resolved' : '⏳ Pending'}
                    </span>
                  </div>

                  {report.status === 'pending' && (
                    <button
                      onClick={() => handleResolveReport(report._id)}
                      className="flex items-center gap-2 px-4 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition"
                    >
                      <CheckCircle className="w-4 h-4" />
                      <span className="text-sm font-semibold">Mark Resolved</span>
                    </button>
                  )}
                </div>

                {/* Student Info */}
                <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-semibold text-gray-700">Reported by:</span>
                    <span className="text-blue-700">
                      {report.student?.name || report.student?.email || 'Unknown Student'}
                    </span>
                    <span className="text-gray-500">•</span>
                    <span className="text-gray-600">
                      {new Date(report.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                </div>

                {/* Report Reason */}
                <div className="mb-4 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                  <div className="flex items-start gap-2">
                    <Flag className="w-5 h-5 text-yellow-700 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold text-gray-700 mb-1">Issue Reported:</p>
                      <p className="text-gray-800">{report.reportReason || 'No reason provided'}</p>
                    </div>
                  </div>
                </div>

                {/* Question Details */}
                <div className="border-t border-gray-200 pt-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Eye className="w-5 h-5 text-gray-600" />
                    <h4 className="font-semibold text-gray-800">Question Details:</h4>
                  </div>

                  <div className="mb-3">
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                      report.question?.type === 'mcq_single' 
                        ? 'bg-blue-100 text-blue-700'
                        : report.question?.type === 'mcq_multi'
                        ? 'bg-purple-100 text-purple-700'
                        : report.question?.type === 'true_false'
                        ? 'bg-pink-100 text-pink-700'
                        : report.question?.type === 'descriptive'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}>
                      {report.question?.type === 'mcq_single' && 'Single Choice'}
                      {report.question?.type === 'mcq_multi' && 'Multiple Choice'}
                      {report.question?.type === 'true_false' && 'True/False'}
                      {report.question?.type === 'descriptive' && 'Descriptive'}
                      {report.question?.type === 'numerical' && 'Numerical'}
                      {report.question?.type === 'fill_blank' && 'Fill in Blank'}
                    </span>
                  </div>

                  <p className="text-lg font-medium text-gray-800 mb-4">
                    {report.question?.questionText || report.question?.text || report.question?.question}
                  </p>

                  {/* Show options for MCQ questions */}
                  {(report.question?.type === 'mcq_single' || report.question?.type === 'mcq_multi') && 
                   report.question?.options && report.question.options.length > 0 && (
                    <div className="space-y-2">
                      {report.question.options.map((option, idx) => (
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

                  {/* Exam Info */}
                  {report.exam && (
                    <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-600">
                        <span className="font-semibold">Exam:</span> {report.exam.title || 'Unknown Exam'}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportedQuestions;
