import { useState, useEffect } from 'react'
import {
  Trophy,
  Target,
  Clock,
  Award,
  Eye,
  FileText,
  Search,
  XCircle,
  Loader,
  ChevronLeft,
  ChevronRight,
  Mail,
  CheckCircle,
  Download
} from 'lucide-react'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import AnswerKeyViewer from '../components/AnswerKeyViewer'

const API_BASE_URL = 'https://a2.onetradebot.com/api';

const MyResults = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedResult, setSelectedResult] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [loading, setLoading] = useState(true)
  const [results, setResults] = useState([])
  const [examAttempts, setExamAttempts] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const [answerKeys, setAnswerKeys] = useState({})
  const [showAnswerKeyModal, setShowAnswerKeyModal] = useState(false)
  const [selectedAnswerKey, setSelectedAnswerKey] = useState(null)

  // Check if already verified in this session
  const [isEmailVerified, setIsEmailVerified] = useState(() => {
    return localStorage.getItem('emailVerified') === 'true'
  })
  const [verificationLoading, setVerificationLoading] = useState(false)
  const [showVerificationForm, setShowVerificationForm] = useState(() => {
    return localStorage.getItem('emailVerified') !== 'true'
  })

  const [otpSent, setOtpSent] = useState(false)
  const [verificationForm, setVerificationForm] = useState({
    email: '',
    password: '',
    otp: ''
  })
  const [verificationError, setVerificationError] = useState('')
  const [sendingOtp, setSendingOtp] = useState(false)
  const [verifyingOtp, setVerifyingOtp] = useState(false)
  const itemsPerPage = 10

  const token = localStorage.getItem('accessToken');

  // Check email verification status - DISABLED FOR NOW, WILL ENABLE AFTER API IS READY
  // useEffect(() => {
  //   const checkEmailVerification = async () => {
  //     try {
  //       setVerificationLoading(true)
  //       const response = await fetch(`${API_BASE_URL}/auth/verify-status`, {
  //         headers: { 'Authorization': `Bearer ${token}` }
  //       })
  //       if (response.ok) {
  //         const data = await response.json()
  //         setIsEmailVerified(data.isVerified)
  //         if (!data.isVerified) {
  //           setShowVerificationForm(true)
  //         }
  //       }
  //     } catch (error) {
  //       console.error('Error:', error)
  //     } finally {
  //       setVerificationLoading(false)
  //     }
  //   }
  //   checkEmailVerification()
  // }, [token])

  // Handle form input change
  const handleVerificationInputChange = (e) => {
    const { name, value } = e.target
    setVerificationForm(prev => ({
      ...prev,
      [name]: value
    }))
    setVerificationError('')
  }

  // Send OTP
  const handleSendOtp = async (e) => {
    e.preventDefault()

    if (!verificationForm.email || !verificationForm.password) {
      setVerificationError('Please enter email and password')
      return
    }

    try {
      setSendingOtp(true)
      setVerificationError('')

      const response = await fetch(`${API_BASE_URL}/auth/login-send-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: verificationForm.email,
          password: verificationForm.password
        })
      })

      const data = await response.json()

      if (response.ok) {
        setOtpSent(true)
        alert('OTP sent to your email!')
      } else {
        setVerificationError(data.message || 'Failed to send OTP')
      }
    } catch (error) {
      console.error('Error sending OTP:', error)
      setVerificationError('Network error. Please try again.')
    } finally {
      setSendingOtp(false)
    }
  }

  // Verify OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault()

    if (!verificationForm.otp) {
      setVerificationError('Please enter OTP')
      return
    }

    try {
      setVerifyingOtp(true)
      setVerificationError('')

      const response = await fetch(`${API_BASE_URL}/auth/verify-login-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: verificationForm.email,
          otp: verificationForm.otp
        })
      })

      const data = await response.json()

      if (response.ok) {
        // Save verification status in localStorage
        localStorage.setItem('emailVerified', 'true')

        setIsEmailVerified(true)
        setShowVerificationForm(false)
        alert('Email verified successfully!')
      } else {
        setVerificationError(data.message || 'Invalid OTP')
      }
    } catch (error) {
      console.error('Error verifying OTP:', error)
      setVerificationError('Network error. Please try again.')
    } finally {
      setVerifyingOtp(false)
    }
  }

  // Fetch exam attempts and results
  useEffect(() => {
    // Only fetch results if email is verified
    if (!isEmailVerified) return

    const fetchResultsData = async () => {
      try {
        setLoading(true);
        console.log('🔄 Fetching exam results...');

        // Fetch exam history (attempts) - CORRECT API
        const historyRes = await fetch(`${API_BASE_URL}/exam-attempts/history`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });

        console.log('📡 History API response:', historyRes.status);

        if (historyRes.ok) {
          const attempts = await historyRes.json();
          console.log('📋 Exam attempts:', attempts);

          // API returns array of attempts with structure:
          // { attemptId, exam: {_id, title, startTime}, score, totalMarks, correctCount, wrongCount, accuracy, rank, totalParticipants, submittedAt }

          setExamAttempts(attempts);

          // Transform attempts to results format based on actual API response
          const transformedResults = attempts.map(attempt => {
            const totalMarks = attempt.totalMarks || 0;
            const score = attempt.score || 0;
            const percentage = totalMarks > 0 ? (score / totalMarks) * 100 : 0;

            return {
              _id: attempt.attemptId,
              examId: attempt.exam?._id,
              examTitle: attempt.exam?.title || 'Exam',
              score: score,
              totalMarks: totalMarks,
              correctCount: attempt.correctCount || 0,
              wrongCount: attempt.wrongCount || 0,
              accuracy: attempt.accuracy || 0,
              totalQuestions: attempt.totalQuestions || 0,
              attemptedQuestions: attempt.attemptedQuestions || 0,
              unattemptedQuestions: attempt.unattemptedQuestions || 0,
              rank: attempt.rank || 0,
              totalParticipants: attempt.totalParticipants || 0,
              submittedAt: attempt.submittedAt,
              percentage: percentage,
              status: 'submitted',
              createdAt: attempt.submittedAt,
              startTime: attempt.exam?.startTime
            };
          });

          console.log('📊 Transformed results:', transformedResults);
          setResults(transformedResults);

          // Fetch answer keys for submitted exams
          fetchAnswerKeys(attempts);
        } else {
          console.error('❌ Failed to fetch history:', historyRes.status);
        }
      } catch (err) {
        console.error('💥 Error fetching results:', err);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchResultsData();
    } else {
      console.error('❌ No token found');
    }
  }, [token, isEmailVerified]);

  // Fetch answer keys for exams
  const fetchAnswerKeys = async (attempts) => {
    const answerKeyPromises = attempts.map(async (attempt) => {
      try {
        const examId = attempt.exam?._id || attempt.exam
        const res = await fetch(`${API_BASE_URL}/answer-keys/${examId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
        if (res.ok) {
          const data = await res.json()
          return { examId, data }
        } else if (res.status === 403) {
          return { examId, notYetPublished: true }
        }
        return null
      } catch (err) {
        return null
      }
    })

    const answerKeyResults = await Promise.all(answerKeyPromises)
    const answerKeysMap = {}
    answerKeyResults.forEach(result => {
      if (result && result.examId) {
        answerKeysMap[result.examId] = result
      }
    })
    setAnswerKeys(answerKeysMap)
  }

  // Calculate stats from actual data
  const stats = [
    {
      title: 'Exams Taken',
      value: examAttempts.length.toString(),
      change: `${examAttempts.length} total attempts`,
      color: 'bg-blue-500',
      icon: Trophy
    },
    {
      title: 'Average Score',
      value: results.length > 0
        ? `${(results.reduce((acc, r) => acc + (r.percentage || 0), 0) / results.length).toFixed(1)}%`
        : '0%',
      change: `${results.length} results published`,
      color: 'bg-green-500',
      icon: Target
    },
    {
      title: 'Best Rank',
      value: results.length > 0 && results.some(r => r.rank)
        ? `#${Math.min(...results.filter(r => r.rank).map(r => r.rank))}`
        : '-',
      change: results.length > 0 && results.some(r => r.totalParticipants)
        ? `Out of ${Math.max(...results.filter(r => r.totalParticipants).map(r => r.totalParticipants))} participants`
        : 'Not available',
      color: 'bg-purple-500',
      icon: Award
    },
    {
      title: 'Published Results',
      value: results.length.toString(),
      change: '0 pending',
      color: 'bg-orange-500',
      icon: Clock
    }
  ];

  const performanceData = results.length > 0
    ? results.slice(-6).map((result) => {
      const date = new Date(result.submittedAt)
      return {
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        score: result.percentage || 0,
        average: results.reduce((acc, r) => acc + (r.percentage || 0), 0) / results.length
      }
    })
    : [
      { date: 'No Data', score: 0, average: 0 }
    ];

  const subjectPerformance = [];

  const getGrade = (percentage) => {
    if (percentage >= 90) return 'A+';
    if (percentage >= 85) return 'A';
    if (percentage >= 80) return 'A-';
    if (percentage >= 75) return 'B+';
    if (percentage >= 70) return 'B';
    if (percentage >= 65) return 'B-';
    if (percentage >= 60) return 'C+';
    if (percentage >= 55) return 'C';
    return 'F';
  };

  const getGradeColor = (grade) => {
    if (grade.includes('A')) return 'text-green-600 bg-green-100'
    if (grade.includes('B')) return 'text-blue-600 bg-blue-100'
    if (grade.includes('C')) return 'text-yellow-600 bg-yellow-100'
    return 'text-red-600 bg-red-100'
  }

  // Download Certificate Function
  // certificateData will come from API when admin posts certificate for an exam
  // Expected API response structure:
  // {
  //   backgroundImageUrl: "https://...", // Certificate background template URL
  //   studentName: "Krishna Kashyap",
  //   parentName: "Anil Kumar",
  //   examName: "International Abacus Main Exam L-1 T-1",
  //   competitionName: "4th Online International Level Abacus Arithmetic Competition",
  //   competitionDate: "July 8 to 12, 2025",
  //   category: "C",
  //   term: "term 1",
  //   level: "level 1",
  //   portalName: "RIGHT GUIDE",
  //   directorName: "Durga Dutt Mishra",
  //   directorTitle: "Director"
  // }
  const downloadCertificate = async (result, certificateData = null) => {
    // Certificate background image URL - this should come from API
    const backgroundImageUrl = certificateData?.backgroundImageUrl || '/Certificate.jpeg'

    // Create canvas
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')

    // Load background image
    const loadBackgroundImage = () => {
      return new Promise((resolve, reject) => {
        const img = new Image()
        img.crossOrigin = 'anonymous'
        img.onload = () => resolve(img)
        img.onerror = () => {
          console.warn('Failed to load background image, generating without it')
          resolve(null)
        }
        img.src = backgroundImageUrl
      })
    }

    try {
      const bgImage = await loadBackgroundImage()

      if (bgImage) {
        // Set canvas size to match image
        canvas.width = bgImage.width || 1400
        canvas.height = bgImage.height || 990

        // Draw background image
        ctx.drawImage(bgImage, 0, 0, canvas.width, canvas.height)
      } else {
        // Fallback: white background with basic styling
        canvas.width = 1400
        canvas.height = 990
        ctx.fillStyle = '#ffffff'
        ctx.fillRect(0, 0, canvas.width, canvas.height)

        // Draw simple border
        ctx.strokeStyle = '#DAA520'
        ctx.lineWidth = 8
        ctx.strokeRect(25, 25, canvas.width - 50, canvas.height - 50)
      }

      // Only add text overlay if certificateData is provided from API
      if (certificateData) {
        // Get student info from certificateData or localStorage
        let studentName = certificateData.studentName || ''
        let parentName = certificateData.parentName || ''

        if (!certificateData.studentName) {
          try {
            const userStr = localStorage.getItem('user')
            if (userStr) {
              const user = JSON.parse(userStr)
              studentName = user.name || ''
              parentName = user.fatherName || user.parentName || ''
            }
          } catch (e) {
            console.error('Error getting user name:', e)
          }
        }

        // Get certificate text data from API
        const examName = certificateData.examName || ''
        const competitionName = certificateData.competitionName || ''
        const competitionDate = certificateData.competitionDate || ''
        const category = certificateData.category || ''
        const term = certificateData.term || ''
        const level = certificateData.level || ''
        const portalName = certificateData.portalName || ''
        const directorName = certificateData.directorName || ''
        const directorTitle = certificateData.directorTitle || ''

        const centerX = canvas.width / 2
        ctx.textAlign = 'center'

        // "This is to certify that" - positioned below the seal
        if (studentName) {
          ctx.font = 'italic 22px Georgia'
          ctx.fillStyle = '#333333'
          ctx.fillText('This is to certify that', centerX, 405)

          // Student Name - Bold and prominent (script-like font)
          ctx.font = 'bold italic 42px "Times New Roman", Georgia, serif'
          ctx.fillStyle = '#1a1a5c'
          ctx.fillText(studentName, centerX, 460)
        }

        // S/o D/o Parent Name line
        if (parentName) {
          ctx.font = 'italic 20px Georgia'
          ctx.fillStyle = '#333333'
          const parentLine = `S/o D/o `
          const suffixText = '  has participated in'

          // Calculate text widths for proper positioning
          const prefixWidth = ctx.measureText(parentLine).width
          const parentNameWidth = ctx.measureText(parentName).width
          const suffixWidth = ctx.measureText(suffixText).width
          const totalWidth = prefixWidth + parentNameWidth + suffixWidth
          const startX = centerX - totalWidth / 2

          // Draw "S/o D/o"
          ctx.textAlign = 'left'
          ctx.fillText(parentLine, startX, 505)

          // Draw parent name in red
          ctx.font = 'bold italic 20px Georgia'
          ctx.fillStyle = '#cc0000'
          ctx.fillText(parentName, startX + prefixWidth, 505)

          // Draw "has participated in"
          ctx.font = 'italic 20px Georgia'
          ctx.fillStyle = '#333333'
          ctx.fillText(suffixText, startX + prefixWidth + parentNameWidth, 505)
          ctx.textAlign = 'center'
        }

        // Exam Name - styled in red and bold
        if (examName) {
          ctx.font = 'bold 26px "Times New Roman"'
          ctx.fillStyle = '#cc0000'
          ctx.fillText(examName, centerX, 550)
        }

        // Competition name with "in"
        if (competitionName) {
          ctx.font = '18px Georgia'
          ctx.fillStyle = '#333333'
          ctx.fillText(`in ${competitionName}`, centerX, 585)
        }

        // Competition date
        if (competitionDate) {
          ctx.font = '18px Georgia'
          ctx.fillStyle = '#333333'
          ctx.fillText(competitionDate + ' in the category', centerX, 615)
        }

        // Category, Term, Level line
        if (category || term || level) {
          ctx.font = 'bold 22px "Times New Roman"'
          ctx.fillStyle = '#cc0000'
          let categoryText = ''
          if (category) categoryText += category
          if (term) categoryText += ` ${term}`
          if (level) categoryText += ` of ${level}`
          ctx.fillText(categoryText, centerX, 650)
        }

        // Portal info
        if (portalName) {
          ctx.font = 'italic 18px Georgia'
          ctx.fillStyle = '#333333'
          ctx.fillText(`held online on ${portalName} portal.`, centerX, 685)
        }

        // Director Name and Title (positioned at bottom right)
        if (directorName) {
          ctx.textAlign = 'right'
          ctx.font = 'bold 18px Georgia'
          ctx.fillStyle = '#1a1a1a'
          ctx.fillText(directorName, canvas.width - 120, 790)
        }

        if (directorTitle) {
          ctx.textAlign = 'right'
          ctx.font = '16px Georgia'
          ctx.fillStyle = '#333333'
          ctx.fillText(directorTitle, canvas.width - 120, 815)
        }
      }

      // Convert to image and download as PNG
      canvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `Certificate_${result.examTitle.replace(/[^a-z0-9]/gi, '_')}_${new Date().getTime()}.png`
        link.click()
        URL.revokeObjectURL(url)
      }, 'image/png')

    } catch (err) {
      console.error('Error generating certificate:', err)
      alert('Failed to generate certificate. Please try again.')
    }
  }

  const filteredResults = results.filter(result => {
    const matchesSearch = (result.examTitle || '').toLowerCase().includes(searchTerm.toLowerCase())
    return matchesSearch
  })

  // Pagination calculations
  const totalPages = Math.ceil(filteredResults.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedResults = filteredResults.slice(startIndex, endIndex)

  // Reset to page 1 when search changes
  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm])

  const ResultModal = ({ result, onClose }) => {
    if (!result) return null

    const grade = getGrade(result.percentage || 0);

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-gray-900">Exam Result Details</h3>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                <XCircle className="w-6 h-6" />
              </button>
            </div>
          </div>

          <div className="p-6 space-y-6">
            <div className="text-center">
              <h4 className="text-lg font-medium text-gray-900">{result.examTitle}</h4>
              <div className={`inline-flex px-3 py-1 rounded-full text-sm font-medium mt-2 ${getGradeColor(grade)}`}>
                Grade: {grade}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <Target className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-blue-600">{result.score}/{result.totalMarks}</div>
                <div className="text-sm text-gray-600">Score</div>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <Award className="w-8 h-8 text-green-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-green-600">{result.percentage.toFixed(1)}%</div>
                <div className="text-sm text-gray-600">Percentage</div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <label className="font-medium text-gray-700">Correct Answers:</label>
                <p className="text-gray-900">{result.correctCount}</p>
              </div>
              <div>
                <label className="font-medium text-gray-700">Wrong Answers:</label>
                <p className="text-gray-900">{result.wrongCount}</p>
              </div>
              <div>
                <label className="font-medium text-gray-700">Accuracy:</label>
                <p className="text-gray-900">{result.accuracy}%</p>
              </div>
              <div>
                <label className="font-medium text-gray-700">Total Questions:</label>
                <p className="text-gray-900">{result.totalQuestions}</p>
              </div>
              <div>
                <label className="font-medium text-gray-700">Attempted:</label>
                <p className="text-gray-900">{result.attemptedQuestions || 0}</p>
              </div>
              <div>
                <label className="font-medium text-gray-700">Unattempted:</label>
                <p className="text-gray-900">{result.unattemptedQuestions || 0}</p>
              </div>
              <div>
                <label className="font-medium text-gray-700">Rank:</label>
                <p className="text-gray-900">{result.rank ? `#${result.rank}` : 'N/A'}</p>
              </div>
              <div>
                <label className="font-medium text-gray-700">Total Participants:</label>
                <p className="text-gray-900">{result.totalParticipants || 'N/A'}</p>
              </div>
              <div>
                <label className="font-medium text-gray-700">Exam Start Time:</label>
                <p className="text-gray-900">{result.startTime ? new Date(result.startTime).toLocaleString() : 'N/A'}</p>
              </div>
              <div>
                <label className="font-medium text-gray-700">Submitted:</label>
                <p className="text-gray-900">{new Date(result.submittedAt).toLocaleString()}</p>
              </div>
              <div>
                <label className="font-medium text-gray-700">Status:</label>
                <span className="inline-block px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-600">
                  {result.status}
                </span>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                onClick={() => downloadCertificate(result)}
                className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center justify-center space-x-2"
              >
                <Download className="w-4 h-4" />
                <span>Download Certificate</span>
              </button>
              <button
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Show email verification form FIRST (before loading check)
  if (showVerificationForm && !isEmailVerified) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50 p-4">
        <div className="max-w-md w-full bg-white rounded-xl p-8 shadow-lg">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trophy className="w-8 h-8 text-blue-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Verify Your Email</h2>
            <p className="text-gray-600">Please verify your email to view exam results</p>
          </div>

          {verificationError && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
              {verificationError}
            </div>
          )}

          {!otpSent ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={verificationForm.email}
                  onChange={handleVerificationInputChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="Enter your email"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                <input
                  type="password"
                  name="password"
                  value={verificationForm.password}
                  onChange={handleVerificationInputChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="Enter your password"
                />
              </div>

              <button
                type="submit"
                disabled={sendingOtp}
                className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                {sendingOtp ? (
                  <div className="flex items-center justify-center">
                    <Loader className="w-5 h-5 animate-spin mr-2" />
                    Sending OTP...
                  </div>
                ) : (
                  'Send OTP'
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                <p className="text-sm text-green-800">
                  OTP has been sent to <strong>{verificationForm.email}</strong>
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Enter OTP</label>
                <input
                  type="text"
                  name="otp"
                  value={verificationForm.otp}
                  onChange={handleVerificationInputChange}
                  required
                  maxLength={6}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-center text-2xl tracking-widest"
                  placeholder="000000"
                />
              </div>

              <button
                type="submit"
                disabled={verifyingOtp}
                className="w-full px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                {verifyingOtp ? (
                  <div className="flex items-center justify-center">
                    <Loader className="w-5 h-5 animate-spin mr-2" />
                    Verifying...
                  </div>
                ) : (
                  'Verify OTP'
                )}
              </button>

              <button
                type="button"
                onClick={() => setOtpSent(false)}
                className="w-full px-4 py-2 text-blue-600 hover:text-blue-700 transition-colors text-sm"
              >
                Resend OTP
              </button>
            </form>
          )}
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader className="w-10 h-10 animate-spin text-blue-600" />
      </div>
    )
  }

  // Show verification loading
  if (verificationLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Checking verification status...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Exam Results</h1>
        <p className="text-gray-600 mt-1">Track your performance and view detailed exam results</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <div key={index} className="bg-white rounded-xl p-6 card-shadow hover:card-shadow-lg transition-all duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                  <p className="text-sm text-green-600 mt-1">{stat.change}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Performance Charts - COMMENTED OUT */}
      {/*
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 card-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Performance Trends</h3>
          {results.length === 0 ? (
            <div className="h-64 flex items-center justify-center">
              <div className="text-center">
                <Trophy className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No exam data available</p>
                <p className="text-sm text-gray-400 mt-1">Complete exams to see your performance trends</p>
              </div>
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={performanceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="date" 
                    tick={{ fontSize: 12 }}
                    angle={-45}
                    textAnchor="end"
                    height={60}
                  />
                  <YAxis 
                    domain={[0, 100]}
                    tick={{ fontSize: 12 }}
                    label={{ value: 'Score (%)', angle: -90, position: 'insideLeft' }}
                  />
                  <Tooltip 
                    formatter={(value) => `${value.toFixed(1)}%`}
                    labelStyle={{ color: '#000' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="score" 
                    stroke="#3B82F6" 
                    strokeWidth={3} 
                    name="Your Score"
                    dot={{ fill: '#3B82F6', r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="average" 
                    stroke="#10B981" 
                    strokeWidth={2} 
                    strokeDasharray="5 5" 
                    name="Average"
                    dot={{ fill: '#10B981', r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl p-6 card-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Subject Performance</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectPerformance}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="subject" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="average" fill="#3B82F6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      */}

      {/* Filters */}
      <div className="bg-white rounded-xl p-6 card-shadow">
        <div className="flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0">
          <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search results..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none w-64"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Results Table */}
      <div className="bg-white rounded-xl card-shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Exam Results</h2>
        </div>

        {results.length === 0 ? (
          <div className="p-12 text-center">
            <Trophy className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Results Yet</h3>
            <p className="text-gray-600">Your exam results will appear here once published by the instructor.</p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Exam</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Score</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Grade</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rank</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {paginatedResults.map((result) => {
                    const grade = getGrade(result.percentage || 0);
                    return (
                      <tr key={result._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div>
                            <div className="font-medium text-gray-900">{result.examTitle}</div>
                            <div className="text-sm text-gray-500">{result.status}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-semibold text-blue-600">
                            {result.score}/{result.totalMarks}
                          </div>
                          <div className="text-xs text-gray-500">{result.percentage.toFixed(1)}%</div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getGradeColor(grade)}`}>
                            {grade}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-medium text-gray-900">
                            {result.rank ? `#${result.rank}` : '-'}
                          </div>
                          {result.totalParticipants > 0 && (
                            <div className="text-xs text-gray-500">of {result.totalParticipants}</div>
                          )}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {new Date(result.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-col space-y-2">
                            <button
                              onClick={() => { setSelectedResult(result); setShowModal(true) }}
                              className="px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-xs font-medium flex items-center justify-center space-x-1"
                            >
                              <Eye className="w-3 h-3" />
                              <span>View Details</span>
                            </button>

                            <button
                              onClick={() => downloadCertificate(result)}
                              className="px-3 py-1.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-xs font-medium flex items-center justify-center space-x-1"
                            >
                              <Download className="w-3 h-3" />
                              <span>Download Certificate</span>
                            </button>

                            {answerKeys[result.examId] && (
                              <>
                                {answerKeys[result.examId].notYetPublished ? (
                                  <div className="px-3 py-1.5 bg-gray-100 text-gray-400 rounded-lg text-xs font-medium text-center">
                                    Available Later
                                  </div>
                                ) : answerKeys[result.examId].data ? (
                                  <button
                                    onClick={() => {
                                      setSelectedAnswerKey({ examId: result.examId, examTitle: result.examTitle })
                                      setShowAnswerKeyModal(true)
                                    }}
                                    className="px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-xs font-medium flex items-center justify-center space-x-1"
                                  >
                                    <FileText className="w-3 h-3" />
                                    <span>View Answer Key</span>
                                  </button>
                                ) : null}
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-gray-200">
              {paginatedResults.map((result) => {
                const grade = getGrade(result.percentage || 0);
                return (
                  <div key={result._id} className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900">{result.examTitle}</h3>
                        <p className="text-sm text-gray-600 mb-2">{result.status}</p>
                        <div className="flex items-center space-x-2 mb-2">
                          <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getGradeColor(grade)}`}>
                            {grade}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-sm mb-3">
                      <div>
                        <p className="text-gray-500">Score</p>
                        <p className="font-semibold text-blue-600">{result.score}/{result.totalMarks}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Percentage</p>
                        <p className="font-semibold text-gray-900">{result.percentage.toFixed(1)}%</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Date</p>
                        <p className="font-medium text-gray-900">{new Date(result.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>

                    <div className="flex flex-col space-y-2">
                      <button
                        onClick={() => { setSelectedResult(result); setShowModal(true) }}
                        className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium flex items-center justify-center space-x-2"
                      >
                        <Eye className="w-4 h-4" />
                        <span>View Details</span>
                      </button>

                      <button
                        onClick={() => downloadCertificate(result)}
                        className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium flex items-center justify-center space-x-2"
                      >
                        <Download className="w-4 h-4" />
                        <span>Download Certificate</span>
                      </button>

                      {answerKeys[result.examId] && (
                        <>
                          {answerKeys[result.examId].notYetPublished ? (
                            <div className="w-full px-4 py-2 bg-gray-100 text-gray-400 rounded-lg text-sm font-medium text-center">
                              Answer Key Available Later
                            </div>
                          ) : answerKeys[result.examId].data ? (
                            <button
                              onClick={() => {
                                setSelectedAnswerKey({ examId: result.examId, examTitle: result.examTitle })
                                setShowAnswerKeyModal(true)
                              }}
                              className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium flex items-center justify-center space-x-2"
                            >
                              <FileText className="w-4 h-4" />
                              <span>View Answer Key</span>
                            </button>
                          ) : null}
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="px-6 py-4 border-t border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-600">
                    Showing {startIndex + 1}-{Math.min(endIndex, filteredResults.length)} of {filteredResults.length} results
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                      className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Previous</span>
                    </button>
                    <span className="text-sm text-gray-600">
                      Page {currentPage} of {totalPages}
                    </span>
                    <button
                      onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                      disabled={currentPage === totalPages}
                      className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {showModal && <ResultModal result={selectedResult} onClose={() => setShowModal(false)} />}

      {/* Answer Key Modal */}
      {showAnswerKeyModal && selectedAnswerKey && (
        <AnswerKeyViewer
          examId={selectedAnswerKey.examId}
          examTitle={selectedAnswerKey.examTitle}
          onClose={() => {
            setShowAnswerKeyModal(false)
            setSelectedAnswerKey(null)
          }}
        />
      )}
    </div>
  )
}

export default MyResults