// src/pages/TakeQuiz.jsx
import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Clock, Send, AlertCircle, Loader, ArrowLeft, 
  CheckCircle2, Menu, X, ChevronLeft, ChevronRight,
  AlertTriangle, FileText, Calculator as CalcIcon
} from 'lucide-react';
import Calculator from '../components/Calculator';

const API_BASE_URL = 'https://a2.onetradebot.com/api';

const TakeQuiz = () => {
  const { examId } = useParams();
  const navigate = useNavigate();

  const [examData, setExamData] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [timeLeft, setTimeLeft] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showCalculator, setShowCalculator] = useState(false);
  const [tabSwitchCount, setTabSwitchCount] = useState(0);
  const [showViolationWarning, setShowViolationWarning] = useState(false);
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());
  const [timerInitialized, setTimerInitialized] = useState(false);

  const token = localStorage.getItem('accessToken');

  // Initialize exam
  useEffect(() => {
    const initializeExam = async () => {
      try {
        if (!token) {
          navigate('/login');
          return;
        }

        let attemptData = null;
        let isResume = false;

        // Try to start/resume the exam
        console.log('🚀 Attempting to start/resume exam...');
        const startRes = await fetch(`${API_BASE_URL}/exam-attempts/start/${examId}`, {
          method: 'POST',
          headers: { 
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (!startRes.ok) {
          const errorData = await startRes.json();
          
          // If maximum attempts reached, try to get the existing attempt
          if (errorData.message === 'Maximum attempts reached' || errorData.message?.includes('already attempted')) {
            console.log('⚠️ Maximum attempts or already attempted, fetching existing attempt...');
            
            // Try to get exam history to find the existing attempt
            const historyRes = await fetch(`${API_BASE_URL}/exam-attempts/history`, {
              headers: { 'Authorization': `Bearer ${token}` }
            });

            if (historyRes.ok) {
              const history = await historyRes.json();
              // Find the attempt for this exam that's not submitted
              const existingAttempt = history.find(attempt => {
                const attemptExamId = attempt.exam?._id || attempt.exam;
                return attemptExamId === examId && attempt.status !== 'submitted';
              });

              if (existingAttempt) {
                console.log('✅ Found existing non-submitted attempt, resuming...');
                attemptData = existingAttempt;
                isResume = true;
              } else {
                // All attempts are submitted
                alert('❌ You have already submitted this exam. Maximum attempts reached.');
                navigate('/exam-history');
                return;
              }
            } else {
              alert('❌ Maximum attempts reached. You have used all your attempts for this quiz.');
              navigate('/browse-quizzes');
              return;
            }
          } else {
            throw new Error(errorData.message || "Failed to start exam");
          }
        } else {
          attemptData = await startRes.json();
          console.log('✅ New attempt created or resumed');
        }

        console.log('📋 Attempt Data:', attemptData);
        console.log('⏰ Attempt endTime:', attemptData.endTime);
        console.log('🕐 Attempt startedAt:', attemptData.startedAt);
        console.log('🔄 Is Resume:', isResume);

        // Get questions
        const questionsRes = await fetch(`${API_BASE_URL}/exam-attempts/questions/${examId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        if (!questionsRes.ok) {
          throw new Error("Failed to load questions");
        }

        const questionsData = await questionsRes.json();
        
        // Handle new API response structure
        const questionsList = questionsData.questions || questionsData || [];
        console.log('Questions loaded:', questionsList);
        setQuestions(questionsList);

        // Get exam details
        const examRes = await fetch(`${API_BASE_URL}/exams/details/${examId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (examRes.ok) {
          const examDetails = await examRes.json();
          setExamData(examDetails);
          
          console.log('📚 Exam Details:', examDetails);
          console.log('⏱️ Exam Duration:', examDetails.duration, 'minutes');
          
          // Calculate time left from endTime
          if (attemptData.endTime) {
            const endTime = new Date(attemptData.endTime).getTime();
            const now = Date.now();
            const remainingSeconds = Math.floor((endTime - now) / 1000);
            const timeToSet = Math.max(0, remainingSeconds);
            
            console.log('🎯 TIMER CALCULATION:');
            console.log('  - End Time:', new Date(attemptData.endTime).toLocaleString());
            console.log('  - Current Time:', new Date(now).toLocaleString());
            console.log('  - End Time (ms):', endTime);
            console.log('  - Now (ms):', now);
            console.log('  - Difference (ms):', endTime - now);
            console.log('  - Remaining Seconds:', remainingSeconds);
            console.log('  - Time to Set:', timeToSet);
            console.log('  - Time in MM:SS:', Math.floor(timeToSet / 60) + ':' + (timeToSet % 60).toString().padStart(2, '0'));
            
            setTimeLeft(timeToSet);
            setTimerInitialized(true);
          } else {
            const timeToSet = (examDetails.duration || 30) * 60;
            console.log('⚠️ No endTime found, using exam duration:', timeToSet, 'seconds');
            setTimeLeft(timeToSet);
            setTimerInitialized(true);
          }
        } else {
          console.log('❌ Failed to fetch exam details, using default timer');
          setTimeLeft(1800); // 30 minutes default
          setTimerInitialized(true);
        }

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    initializeExam();
  }, [examId, token, navigate]);

  // Countdown timer - starts once when timer is initialized
  useEffect(() => {
    if (!timerInitialized || timeLeft === null || timeLeft <= 0) {
      return;
    }

    console.log('Starting timer countdown from:', timeLeft);
    
    const timerId = setInterval(() => {
      setTimeLeft(prev => {
        if (prev === null || prev <= 0) {
          console.log('Timer reached 0');
          clearInterval(timerId);
          return 0;
        }
        const newTime = prev - 1;
        if (newTime % 10 === 0) {
          console.log('Timer countdown:', newTime);
        }
        return newTime;
      });
    }, 1000);

    // Cleanup only on unmount
    return () => {
      console.log('Cleaning up timer');
      clearInterval(timerId);
    };
  }, [timerInitialized]); // Only run when timerInitialized changes to true

  // Tab switching detection
  useEffect(() => {
    const handleVisibilityChange = async () => {
      if (document.hidden && !submitting) {
        // Student switched tab/window
        const newCount = tabSwitchCount + 1;
        setTabSwitchCount(newCount);
        
        // Log violation to backend
        try {
          await fetch(`${API_BASE_URL}/exam/log-violation`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
              examId,
              violationType: 'tab_switch',
              timestamp: new Date().toISOString(),
              metadata: {
                count: newCount,
                userAgent: navigator.userAgent
              }
            })
          });
        } catch (err) {
          console.error('Failed to log violation:', err);
        }
        
        // Show warning and auto-submit
        setShowViolationWarning(true);
        setTimeout(() => setShowViolationWarning(false), 3000);
        
        // Auto-submit immediately on first tab switch
        alert('⚠️ Tab switching detected! Your exam will be auto-submitted for security reasons.');
        handleFinalSubmit(true);
      }
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [tabSwitchCount, examId, token, submitting]);

  // Format time
  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    
    if (h > 0) {
      return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Update start time when question changes
  useEffect(() => {
    setQuestionStartTime(Date.now());
  }, [currentIndex]);

  // Select answer
  const handleSelectAnswer = async (questionId, optionText) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: optionText
    }));

    // Auto-save with time tracking
    await saveAnswerToBackend(questionId, optionText);
  };

  // Save answer to backend using correct API
  const saveAnswerToBackend = async (questionId, answer) => {
    setSaving(true);
    try {
      // Calculate time taken for this question (in seconds)
      const timeTaken = Math.floor((Date.now() - questionStartTime) / 1000);

      const response = await fetch(`${API_BASE_URL}/exam-attempts/save-answer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          examId,
          questionId,
          answer,
          timeTaken
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Failed to save answer:', errorData);
      } else {
        console.log('Answer saved successfully');
      }
    } catch (err) {
      console.error('Failed to save answer:', err);
    } finally {
      setSaving(false);
    }
  };

  // Final submit
  const handleFinalSubmit = useCallback(async (auto = false) => {
    if (submitting) return;

    if (!auto) {
      setShowConfirmModal(true);
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch(`${API_BASE_URL}/exam-attempts/submit/${examId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      const result = await res.json();

      if (!res.ok) throw new Error(result.message || "Submission failed");

      console.log('📊 Submission result:', result);

      // Show success message
      alert('✅ Exam submitted successfully!');

      // Check if instant results should be shown
      if (examData?.showInstantResult && result.score !== undefined) {
        // Navigate to results page with score
        navigate('/my-results', { 
          state: { 
            message: 'Exam submitted successfully!',
            examId: examId,
            score: result.score,
            showResult: true
          }
        });
      } else {
        // Navigate to exam history
        navigate('/exam-history', { 
          state: { 
            message: 'Exam submitted successfully! Results will be published soon.'
          }
        });
      }

    } catch (err) {
      alert("❌ Error: " + err.message);
      setSubmitting(false);
    }
  }, [submitting, examId, token, navigate, examData]);

  // Auto-submit when time runs out
  useEffect(() => {
    if (timeLeft === 0 && !submitting) {
      console.log('Time is up! Auto-submitting exam...');
      handleFinalSubmit(true);
    }
  }, [timeLeft, submitting, handleFinalSubmit]);

  const confirmSubmit = () => {
    setShowConfirmModal(false);
    handleFinalSubmit(true);
  };

  // Navigation
  const goToNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
    }
  };

  const goToPrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600 font-medium">Loading exam...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-red-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-6">{error}</h2>
          <button
            onClick={() => navigate('/browse-quizzes')}
            className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
          >
            Back to Quizzes
          </button>
        </div>
      </div>
    );
  }

  // No questions
  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md text-center">
          <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">No Questions</h2>
          <p className="text-gray-600 mb-6">This exam doesn't have any questions yet.</p>
          <button
            onClick={() => navigate('/browse-quizzes')}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Back to Quizzes
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];
  const selectedAnswer = answers[currentQuestion?._id];
  const answeredCount = Object.keys(answers).length;
  const unansweredCount = questions.length - answeredCount;
  const progress = (answeredCount / questions.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Header */}
      <div className="bg-white shadow-lg sticky top-0 z-40 border-b-2 border-blue-100">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowSidebar(!showSidebar)}
                className="lg:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                {showSidebar ? <X size={22} /> : <Menu size={22} />}
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                  {examData?.title || 'Quiz Exam'}
                </h1>
                <p className="text-sm text-gray-600 font-medium mt-1">
                  📚 {examData?.subject?.name || examData?.category?.name || 'Exam'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Calculator Button */}
              <button
                onClick={() => setShowCalculator(!showCalculator)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all shadow-sm ${
                  showCalculator 
                    ? 'bg-blue-600 text-white shadow-lg' 
                    : 'bg-white text-gray-700 border-2 border-gray-300 hover:border-blue-400 hover:shadow-md'
                }`}
                title="Toggle Calculator"
              >
                <CalcIcon className="w-5 h-5" />
                <span className="hidden sm:inline text-sm font-semibold">Calculator</span>
              </button>

              {/* Timer - Enhanced */}
              <div className={`flex items-center gap-3 px-5 py-3 rounded-xl font-mono text-xl font-bold shadow-lg border-2 transition-all ${
                timeLeft <= 300 
                  ? 'bg-gradient-to-r from-red-500 to-red-600 text-white border-red-700 animate-pulse shadow-red-200' 
                  : timeLeft <= 600
                  ? 'bg-gradient-to-r from-yellow-400 to-orange-500 text-white border-orange-600 shadow-orange-200'
                  : 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white border-blue-700 shadow-blue-200'
              }`}>
                <Clock className={`w-6 h-6 ${timeLeft <= 300 ? 'animate-pulse' : ''}`} />
                <div className="flex flex-col items-center">
                  <span className="text-2xl tracking-wider">{formatTime(timeLeft)}</span>
                  <span className="text-xs opacity-90 font-normal">
                    {timeLeft <= 300 ? 'Hurry!' : timeLeft <= 600 ? 'Time Low' : 'Remaining'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-4">
            <div className="flex justify-between text-sm font-semibold text-gray-700 mb-2">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-600" />
                Progress: {answeredCount}/{questions.length} questions
              </span>
              <span className="text-blue-600">{Math.round(progress)}% Complete</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 shadow-inner">
              <div
                className="bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600 h-3 rounded-full transition-all duration-500 shadow-md"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex gap-6">
          {/* Question Navigation Sidebar */}
          <div className={`${
            showSidebar ? 'w-64' : 'w-0 lg:w-64'
          } transition-all duration-300 overflow-hidden flex-shrink-0`}>
            <div className="bg-white rounded-xl shadow-lg p-5 sticky top-24 border border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-800 flex items-center gap-2 text-lg">
                  <FileText size={20} className="text-blue-600" />
                  Questions
                </h3>
                <button
                  onClick={() => setShowSidebar(false)}
                  className="lg:hidden text-gray-500 hover:text-gray-700 p-1 hover:bg-gray-100 rounded"
                >
                  <X size={18} />
                </button>
              </div>
              
              <div className="grid grid-cols-5 gap-2 max-h-[60vh] overflow-y-auto mb-4 p-1">
                {questions.map((q, idx) => {
                  const isAnswered = answers[q._id];
                  const isCurrent = idx === currentIndex;
                  return (
                    <button
                      key={q._id}
                      onClick={() => setCurrentIndex(idx)}
                      className={`w-10 h-10 rounded-lg font-bold text-sm transition-all transform hover:scale-110 shadow-sm ${
                        isCurrent 
                          ? 'ring-2 ring-blue-500 ring-offset-2 bg-blue-600 text-white' 
                          : ''
                      } ${
                        isAnswered 
                          ? 'bg-gradient-to-br from-green-500 to-green-600 text-white shadow-md hover:shadow-lg' 
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <div className="pt-4 border-t border-gray-200 space-y-3">
                <div className="flex items-center justify-between text-sm bg-green-50 p-3 rounded-lg border border-green-200">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                    <span className="text-gray-700 font-medium">Answered</span>
                  </div>
                  <span className="font-bold text-green-700 text-lg">{answeredCount}</span>
                </div>
                <div className="flex items-center justify-between text-sm bg-orange-50 p-3 rounded-lg border border-orange-200">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-orange-600" />
                    <span className="text-gray-700 font-medium">Remaining</span>
                  </div>
                  <span className="font-bold text-orange-700 text-lg">{unansweredCount}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            {/* Question Number & Save Indicator */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <span className="px-5 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg shadow-md text-sm font-bold">
                  Question {currentIndex + 1} of {questions.length}
                </span>
                {saving && (
                  <span className="flex items-center gap-2 text-blue-600 text-sm animate-pulse font-semibold bg-blue-50 px-3 py-2 rounded-lg">
                    <Loader className="w-4 h-4 animate-spin" />
                    Saving...
                  </span>
                )}
                {!saving && selectedAnswer && (
                  <span className="flex items-center gap-2 text-green-600 text-sm font-semibold bg-green-50 px-3 py-2 rounded-lg">
                    <CheckCircle2 className="w-4 h-4" />
                    Saved
                  </span>
                )}
              </div>
            </div>

            {/* Question Card */}
            <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
              {/* Question Type Badge */}
              <div className="flex items-center justify-between mb-6">
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                  currentQuestion?.type === 'short' 
                    ? 'bg-purple-100 text-purple-700' 
                    : 'bg-blue-100 text-blue-700'
                }`}>
                  {currentQuestion?.type === 'short' ? '📝 Short Answer' : '✓ Multiple Choice'}
                </span>
                <span className="text-sm text-gray-500 font-medium">
                  {currentQuestion?.points || 1} {currentQuestion?.points === 1 ? 'point' : 'points'}
                </span>
              </div>

              <div className="mb-8">
                <h2 className="text-2xl font-semibold text-gray-800 leading-relaxed">
                  {currentQuestion?.questionText || currentQuestion?.text || currentQuestion?.question}
                </h2>
              </div>

              {/* MCQ Options */}
              {currentQuestion?.type !== 'short' && currentQuestion?.options && currentQuestion.options.length > 0 && (
                <div className="space-y-3">
                  {currentQuestion.options.map((option, idx) => {
                    const optionText = option.text || option;
                    const optionId = option._id || optionText;
                    const isSelected = selectedAnswer === optionText || selectedAnswer === optionId;
                    
                    return (
                      <button
                        key={idx}
                        onClick={() => handleSelectAnswer(currentQuestion._id, optionText)}
                        className={`w-full text-left p-5 rounded-xl border-2 transition-all transform hover:scale-[1.02] ${
                          isSelected
                            ? 'border-blue-500 bg-gradient-to-r from-blue-50 to-indigo-50 shadow-lg'
                            : 'border-gray-200 hover:border-blue-200 hover:bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                            isSelected 
                              ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-md' 
                              : 'bg-gray-100 text-gray-600 border-2 border-gray-300'
                          }`}>
                            {String.fromCharCode(65 + idx)}
                          </div>
                          <span className={`flex-1 text-lg ${isSelected ? 'font-medium text-blue-900' : 'text-gray-700'}`}>
                            {optionText}
                          </span>
                          {isSelected && (
                            <CheckCircle2 className="w-6 h-6 text-blue-600" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Short Answer Input */}
              {currentQuestion?.type === 'short' && (
                <div className="space-y-4">
                  <div className="bg-gradient-to-r from-purple-50 to-indigo-50 border-2 border-purple-200 rounded-xl p-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Your Answer:
                    </label>
                    <textarea
                      value={selectedAnswer || ''}
                      onChange={(e) => handleSelectAnswer(currentQuestion._id, e.target.value)}
                      placeholder="Type your answer here..."
                      rows={6}
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 resize-none text-gray-800 placeholder-gray-400"
                    />
                    <div className="flex items-center justify-between mt-2 text-sm">
                      <span className="text-gray-500">
                        {selectedAnswer?.length || 0} characters
                      </span>
                      {selectedAnswer && (
                        <span className="text-green-600 font-medium flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4" />
                          Answer saved
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <p className="text-sm text-blue-800">
                      💡 <strong>Tip:</strong> Write a clear and concise answer. Your response will be reviewed by the instructor.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Navigation Buttons */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-gradient-to-r from-gray-50 to-blue-50 p-4 rounded-xl border border-gray-200">
              <button
                onClick={() => {
                  if (window.confirm('⚠️ Are you sure you want to exit? Your progress will be saved.')) {
                    navigate('/browse-quizzes');
                  }
                }}
                className="flex items-center gap-2 px-6 py-3 bg-white border-2 border-red-300 text-red-700 rounded-lg hover:bg-red-50 hover:border-red-400 transition-all shadow-sm font-semibold"
              >
                <ArrowLeft size={20} />
                Exit Exam
              </button>

              <div className="flex items-center gap-3">
                <button
                  onClick={goToPrev}
                  disabled={currentIndex === 0}
                  className="flex items-center gap-2 px-6 py-3 bg-white border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 hover:border-gray-400 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm font-semibold"
                >
                  <ChevronLeft size={20} />
                  Previous
                </button>

                {currentIndex < questions.length - 1 ? (
                  <button
                    onClick={goToNext}
                    className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 shadow-lg transition-all font-bold"
                  >
                    Next Question
                    <ChevronRight size={20} />
                  </button>
                ) : (
                  <button
                    onClick={() => handleFinalSubmit(false)}
                    disabled={submitting}
                    className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:from-green-700 hover:to-emerald-700 shadow-lg disabled:opacity-50 transition-all font-bold"
                  >
                    {submitting ? (
                      <>
                        <Loader className="animate-spin" size={20} />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <Send size={20} />
                        Submit Exam
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Confirm Submit Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 transform animate-scale-in">
            <div className="text-center mb-6">
              <AlertTriangle className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Submit Exam?</h3>
              <p className="text-gray-600">
                You have answered <span className="font-bold text-green-600">{answeredCount}</span> out of{' '}
                <span className="font-bold">{questions.length}</span> questions.
              </p>
              {unansweredCount > 0 && (
                <p className="text-red-600 mt-2 font-medium">
                  {unansweredCount} question{unansweredCount > 1 ? 's' : ''} remain unanswered!
                </p>
              )}
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
              >
                Review Again
              </button>
              <button
                onClick={confirmSubmit}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:from-green-700 hover:to-emerald-700 shadow-lg transition"
              >
                Yes, Submit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Time Warning Modal */}
      {timeLeft !== null && timeLeft <= 60 && timeLeft > 0 && (
        <div className="fixed bottom-4 right-4 bg-red-600 text-white px-6 py-4 rounded-lg shadow-2xl animate-bounce z-50">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-6 h-6" />
            <div>
              <p className="font-bold">Time Running Out!</p>
              <p className="text-sm">Only {timeLeft} seconds left</p>
            </div>
          </div>
        </div>
      )}

      {/* Tab Switch Violation Warning */}
      {showViolationWarning && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-red-600 text-white px-8 py-4 rounded-lg shadow-2xl z-50 animate-bounce">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-6 h-6" />
            <div>
              <p className="font-bold">Security Violation Detected!</p>
              <p className="text-sm">Tab switching is not allowed during exam</p>
            </div>
          </div>
        </div>
      )}

      {/* Calculator */}
      {showCalculator && (
        <Calculator onClose={() => setShowCalculator(false)} />
      )}

      {/* Camera & Microphone Monitor */}
      {(examData?.cameraRequired || examData?.microphoneRequired) && mediaStream && (
        <div className="fixed bottom-4 right-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl border-2 border-blue-500 overflow-hidden">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-3 py-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                {examData?.cameraRequired && (
                  <span className="text-xs font-semibold flex items-center gap-1">
                    📹 Camera
                  </span>
                )}
                {examData?.microphoneRequired && (
                  <span className="text-xs font-semibold flex items-center gap-1">
                    🎤 Mic
                  </span>
                )}
              </div>
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            </div>
            {examData?.cameraRequired && (
              <video
                ref={(ref) => {
                  if (ref && mediaStream) {
                    ref.srcObject = mediaStream;
                  }
                }}
                autoPlay
                muted
                playsInline
                className="w-48 h-36 object-cover"
              />
            )}
            {!examData?.cameraRequired && examData?.microphoneRequired && (
              <div className="w-48 h-36 bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center">
                <div className="text-center text-white">
                  <div className="text-4xl mb-2">🎤</div>
                  <div className="text-xs font-semibold">Audio Monitoring</div>
                  <div className="flex items-center justify-center gap-1 mt-2">
                    <div className="w-1 h-3 bg-white rounded animate-pulse"></div>
                    <div className="w-1 h-5 bg-white rounded animate-pulse" style={{animationDelay: '0.1s'}}></div>
                    <div className="w-1 h-4 bg-white rounded animate-pulse" style={{animationDelay: '0.2s'}}></div>
                    <div className="w-1 h-6 bg-white rounded animate-pulse" style={{animationDelay: '0.3s'}}></div>
                    <div className="w-1 h-4 bg-white rounded animate-pulse" style={{animationDelay: '0.4s'}}></div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TakeQuiz;


// import { useState, useEffect } from 'react'
// import { useNavigate } from 'react-router-dom'
// import { 
//   Clock, 
//   CheckCircle, 
//   AlertTriangle, 
//   ArrowRight, 
//   ArrowLeft,
//   Flag,
//   Send
// } from 'lucide-react'

// const TakeQuiz = () => {
//   const navigate = useNavigate()
//   const [currentQuestion, setCurrentQuestion] = useState(0)
//   const [answers, setAnswers] = useState({})
//   const [timeLeft, setTimeLeft] = useState(30 * 60) // 30 minutes in seconds
//   const [isSubmitted, setIsSubmitted] = useState(false)
//   const [showConfirm, setShowConfirm] = useState(false)
//   const [flaggedQuestions, setFlaggedQuestions] = useState(new Set())

//   const quiz = {
//     title: 'Physics Fundamentals',
//     subject: 'Physics',
//     totalQuestions: 10,
//     duration: 30,
//     questions: [
//       {
//         id: 1,
//         question: "What is Newton's second law of motion?",
//         type: "mcq",
//         options: [
//           "F = ma",
//           "E = mc²",
//           "V = IR", 
//           "P = mv"
//         ],
//         correctAnswer: 0
//       },
//       {
//         id: 2,
//         question: "Which of the following is a unit of energy?",
//         type: "mcq",
//         options: [
//           "Newton",
//           "Joule",
//           "Watt",
//           "Pascal"
//         ],
//         correctAnswer: 1
//       },
//       {
//         id: 3,
//         question: "What is the speed of light in vacuum?",
//         type: "mcq",
//         options: [
//           "3 × 10⁸ m/s",
//           "3 × 10⁶ m/s",
//           "3 × 10⁹ m/s",
//           "3 × 10⁷ m/s"
//         ],
//         correctAnswer: 0
//       },
//       {
//         id: 4,
//         question: "Which law states that energy cannot be created or destroyed?",
//         type: "mcq",
//         options: [
//           "Newton's First Law",
//           "Law of Conservation of Energy",
//           "Ohm's Law",
//           "Boyle's Law"
//         ],
//         correctAnswer: 1
//       },
//       {
//         id: 5,
//         question: "What is the SI unit of force?",
//         type: "mcq",
//         options: [
//           "Pascal",
//           "Joule",
//           "Newton",
//           "Watt"
//         ],
//         correctAnswer: 2
//       },
//       {
//         id: 6,
//         question: "Which of the following describes acceleration?",
//         type: "mcq",
//         options: [
//           "Rate of change of position",
//           "Rate of change of velocity",
//           "Rate of change of displacement",
//           "Rate of change of momentum"
//         ],
//         correctAnswer: 1
//       },
//       {
//         id: 7,
//         question: "What happens to kinetic energy when velocity doubles?",
//         type: "mcq",
//         options: [
//           "It doubles",
//           "It halves",
//           "It quadruples",
//           "It remains the same"
//         ],
//         correctAnswer: 2
//       },
//       {
//         id: 8,
//         question: "Which type of wave requires a medium to travel?",
//         type: "mcq",
//         options: [
//           "Light waves",
//           "Radio waves",
//           "Sound waves",
//           "X-rays"
//         ],
//         correctAnswer: 2
//       },
//       {
//         id: 9,
//         question: "What is the formula for gravitational potential energy?",
//         type: "mcq",
//         options: [
//           "½mv²",
//           "mgh",
//           "F×d",
//           "ma"
//         ],
//         correctAnswer: 1
//       },
//       {
//         id: 10,
//         question: "Which principle explains how airplanes generate lift?",
//         type: "mcq",
//         options: [
//           "Archimedes' Principle",
//           "Pascal's Principle",
//           "Bernoulli's Principle",
//           "Newton's Principle"
//         ],
//         correctAnswer: 2
//       }
//     ]
//   }

//   useEffect(() => {
//     if (timeLeft > 0 && !isSubmitted) {
//       const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000)
//       return () => clearTimeout(timer)
//     } else if (timeLeft === 0 && !isSubmitted) {
//       handleSubmit()
//     }
//   }, [timeLeft, isSubmitted])

//   const formatTime = (seconds) => {
//     const mins = Math.floor(seconds / 60)
//     const secs = seconds % 60
//     return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
//   }

//   const handleAnswerSelect = (questionIndex, answerIndex) => {
//     setAnswers({
//       ...answers,
//       [questionIndex]: answerIndex
//     })
//   }

//   const handleNext = () => {
//     if (currentQuestion < quiz.questions.length - 1) {
//       setCurrentQuestion(currentQuestion + 1)
//     }
//   }

//   const handlePrevious = () => {
//     if (currentQuestion > 0) {
//       setCurrentQuestion(currentQuestion - 1)
//     }
//   }

//   const handleQuestionJump = (index) => {
//     setCurrentQuestion(index)
//   }

//   const toggleFlag = (index) => {
//     const newFlagged = new Set(flaggedQuestions)
//     if (newFlagged.has(index)) {
//       newFlagged.delete(index)
//     } else {
//       newFlagged.add(index)
//     }
//     setFlaggedQuestions(newFlagged)
//   }

//   const handleSubmit = () => {
//     setIsSubmitted(true)
//     // Calculate results
//     let correct = 0
//     quiz.questions.forEach((question, index) => {
//       if (answers[index] === question.correctAnswer) {
//         correct++
//       }
//     })
//     const score = Math.round((correct / quiz.questions.length) * 100)
    
//     // Navigate to results page with score
//     setTimeout(() => {
//       navigate('/my-results', { 
//         state: { 
//           score, 
//           correct, 
//           total: quiz.questions.length,
//           quizTitle: quiz.title 
//         }
//       })
//     }, 2000)
//   }

//   const getQuestionStatus = (index) => {
//     if (answers[index] !== undefined) return 'answered'
//     if (flaggedQuestions.has(index)) return 'flagged'
//     return 'unanswered'
//   }

//   const getStatusColor = (status) => {
//     switch (status) {
//       case 'answered': return 'bg-green-500 text-white'
//       case 'flagged': return 'bg-yellow-500 text-white'
//       case 'current': return 'bg-blue-500 text-white'
//       default: return 'bg-gray-200 text-gray-700 hover:bg-gray-300'
//     }
//   }

//   const answeredCount = Object.keys(answers).length
//   const unansweredCount = quiz.questions.length - answeredCount

//   if (isSubmitted) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gray-50">
//         <div className="bg-white rounded-xl p-8 card-shadow text-center max-w-md w-full">
//           <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
//             <Send className="w-8 h-8 text-green-600" />
//           </div>
//           <h2 className="text-xl font-bold text-gray-900 mb-2">Quiz Submitted!</h2>
//           <p className="text-gray-600 mb-4">Your answers have been recorded and are being processed.</p>
//           <div className="animate-spin w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full mx-auto"></div>
//         </div>
//       </div>
//     )
//   }

//   return (
//     <div className="min-h-screen bg-gray-50">
//       {/* Confirmation Modal */}
//       {showConfirm && (
//         <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
//           <div className="bg-white rounded-xl max-w-md w-full p-6">
//             <div className="flex items-center space-x-3 mb-4">
//               <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
//                 <AlertTriangle className="w-6 h-6 text-yellow-600" />
//               </div>
//               <div>
//                 <h3 className="text-lg font-semibold text-gray-900">Submit Quiz?</h3>
//                 <p className="text-sm text-gray-600">This action cannot be undone</p>
//               </div>
//             </div>
            
//             <div className="bg-gray-50 rounded-lg p-4 mb-4">
//               <div className="flex justify-between text-sm mb-2">
//                 <span className="text-gray-600">Answered:</span>
//                 <span className="font-medium text-green-600">{answeredCount} questions</span>
//               </div>
//               <div className="flex justify-between text-sm">
//                 <span className="text-gray-600">Unanswered:</span>
//                 <span className="font-medium text-red-600">{unansweredCount} questions</span>
//               </div>
//             </div>

//             <div className="flex space-x-3">
//               <button
//                 onClick={() => setShowConfirm(false)}
//                 className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={() => {
//                   setShowConfirm(false)
//                   handleSubmit()
//                 }}
//                 className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
//               >
//                 Submit
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Header */}
//       <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           <div className="flex items-center justify-between py-4">
//             <div>
//               <h1 className="text-xl font-semibold text-gray-900">{quiz.title}</h1>
//               <p className="text-sm text-gray-600">{quiz.subject}</p>
//             </div>
//             <div className="flex items-center space-x-6">
//               <div className="flex items-center space-x-2">
//                 <Clock className="w-5 h-5 text-gray-500" />
//                 <span className={`font-mono text-lg font-medium ${timeLeft < 300 ? 'text-red-600' : 'text-gray-900'}`}>
//                   {formatTime(timeLeft)}
//                 </span>
//               </div>
//               <button
//                 onClick={() => setShowConfirm(true)}
//                 className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
//               >
//                 Submit Quiz
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>

//       <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
//         <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
//           {/* Question Navigation */}
//           <div className="lg:col-span-1">
//             <div className="bg-white rounded-xl p-4 card-shadow sticky top-24">
//               <h3 className="font-medium text-gray-900 mb-4">Questions</h3>
              
//               <div className="grid grid-cols-4 gap-2 mb-4">
//                 {quiz.questions.map((_, index) => (
//                   <button
//                     key={index}
//                     onClick={() => handleQuestionJump(index)}
//                     className={`w-10 h-10 rounded-lg text-sm font-medium ${
//                       index === currentQuestion 
//                         ? getStatusColor('current')
//                         : getStatusColor(getQuestionStatus(index))
//                     }`}
//                   >
//                     {index + 1}
//                   </button>
//                 ))}
//               </div>

//               <div className="space-y-2 text-sm">
//                 <div className="flex items-center justify-between">
//                   <div className="flex items-center space-x-2">
//                     <div className="w-3 h-3 bg-green-500 rounded"></div>
//                     <span>Answered</span>
//                   </div>
//                   <span className="font-medium">{answeredCount}</span>
//                 </div>
//                 <div className="flex items-center justify-between">
//                   <div className="flex items-center space-x-2">
//                     <div className="w-3 h-3 bg-gray-200 rounded"></div>
//                     <span>Not Answered</span>
//                   </div>
//                   <span className="font-medium">{unansweredCount}</span>
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* Question Area */}
//           <div className="lg:col-span-3">
//             <div className="bg-white rounded-xl p-6 card-shadow">
//               <div className="flex items-center justify-between mb-6">
//                 <span className="text-sm font-medium text-gray-500">
//                   Question {currentQuestion + 1} of {quiz.questions.length}
//                 </span>
//                 <button
//                   onClick={() => toggleFlag(currentQuestion)}
//                   className={`p-2 rounded-lg ${
//                     flaggedQuestions.has(currentQuestion)
//                       ? 'bg-yellow-100 text-yellow-600'
//                       : 'bg-gray-100 text-gray-600'
//                   }`}
//                 >
//                   <Flag className="w-5 h-5" />
//                 </button>
//               </div>

//               <div className="mb-8">
//                 <p className="text-lg text-gray-900 mb-6">{quiz.questions[currentQuestion].question}</p>
                
//                 <div className="space-y-3">
//                   {quiz.questions[currentQuestion].options.map((option, index) => (
//                     <button
//                       key={index}
//                       onClick={() => handleAnswerSelect(currentQuestion, index)}
//                       className={`w-full text-left p-4 rounded-lg border-2 ${
//                         answers[currentQuestion] === index
//                           ? 'border-blue-500 bg-blue-50'
//                           : 'border-gray-200 hover:border-gray-300'
//                       }`}
//                     >
//                       <div className="flex items-center space-x-3">
//                         <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
//                           answers[currentQuestion] === index
//                             ? 'border-blue-500 bg-blue-500'
//                             : 'border-gray-300'
//                         }`}>
//                           {answers[currentQuestion] === index && (
//                             <div className="w-2 h-2 bg-white rounded-full"></div>
//                           )}
//                         </div>
//                         <span>{option}</span>
//                       </div>
//                     </button>
//                   ))}
//                 </div>
//               </div>

//               <div className="flex justify-between pt-6 border-t">
//                 <button
//                   onClick={handlePrevious}
//                   disabled={currentQuestion === 0}
//                   className="flex items-center space-x-2 px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 disabled:opacity-50"
//                 >
//                   <ArrowLeft className="w-4 h-4" />
//                   <span>Previous</span>
//                 </button>

//                 <button
//                   onClick={handleNext}
//                   disabled={currentQuestion === quiz.questions.length - 1}
//                   className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
//                 >
//                   <span>Next</span>
//                   <ArrowRight className="w-4 h-4" />
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   )
// }

// export default TakeQuiz
