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

const API_BASE_URL = 'https://marv.bhoomi.cloud/api';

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
  const [certificates, setCertificates] = useState({}) // Map of examId -> certificate data
  const [showReattemptModal, setShowReattemptModal] = useState(false)
  const [reattemptReason, setReattemptReason] = useState('')
  const [selectedAttemptForReattempt, setSelectedAttemptForReattempt] = useState(null)
  const [requestingReattempt, setRequestingReattempt] = useState(false)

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
          // API structure: { attemptId, exam: {_id, title, startTime}, summary: {score, totalMarks, accuracy, rank, ...}, answers: [...] }
          const transformedResults = attempts.map(attempt => {
            const summary = attempt.summary || {};
            const totalMarks = summary.totalMarks || 0;
            const score = summary.score || 0;
            const percentage = totalMarks > 0 ? (score / totalMarks) * 100 : 0;

            return {
              _id: attempt.attemptId,
              examId: attempt.exam?._id,
              examTitle: attempt.exam?.title || 'Exam',
              score: score,
              totalMarks: totalMarks,
              correctCount: summary.correctCount || 0,
              wrongCount: summary.wrongCount || 0,
              accuracy: summary.accuracy || 0,
              totalQuestions: summary.totalQuestions || 0,
              attemptedQuestions: summary.attemptedQuestions || 0,
              unattemptedQuestions: summary.unattemptedQuestions || 0,
              totalTimeTaken: summary.totalTimeTaken || 0,
              rank: summary.rank || 0,
              totalParticipants: summary.totalParticipants || 0,
              submittedAt: summary.submittedAt,
              percentage: percentage,
              status: 'submitted',
              createdAt: summary.submittedAt,
              startTime: attempt.exam?.startTime,
              answers: attempt.answers || []
            };
          });

          console.log('📊 Transformed results:', transformedResults);
          setResults(transformedResults);

          // Fetch answer keys for submitted exams
          fetchAnswerKeys(attempts);

          // Fetch certificates for the student
          fetchCertificates();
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

  // Fetch certificates from API
  const fetchCertificates = async () => {
    try {
      console.log('🔄 Fetching certificates...');
      const response = await fetch(`${API_BASE_URL}/certificates/my-certificates`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        console.log('📜 Certificates:', data);

        // Create a map of examAttempt -> certificate for quick lookup
        const certificatesMap = {};
        if (data.success && Array.isArray(data.certificates)) {
          data.certificates.forEach(cert => {
            if (cert.examAttempt) {
              certificatesMap[cert.examAttempt] = cert;
            }
          });
        }
        setCertificates(certificatesMap);
      } else {
        console.warn('⚠️ No certificates found or API error:', response.status);
      }
    } catch (error) {
      console.error('❌ Error fetching certificates:', error);
    }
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

  // Calculate subject-wise performance from actual results
  const subjectPerformance = results.length > 0
    ? Object.values(
      results.reduce((acc, result) => {
        const subject = result.examTitle || 'Unknown'
        if (!acc[subject]) {
          acc[subject] = { subject, total: 0, count: 0 }
        }
        acc[subject].total += result.percentage || 0
        acc[subject].count += 1
        return acc
      }, {})
    ).map(item => ({
      subject: item.subject.length > 15 ? item.subject.substring(0, 15) + '...' : item.subject,
      average: Math.round(item.total / item.count)
    })).slice(0, 6) // Show top 6 subjects
    : [];

  const getGrade = (percentage) => {
    if (percentage >= 90) return 'A+';
    if (percentage >= 85) return 'A';
    if (percentage >= 80) return 'A-';
    if (percentage >= 75) return 'B+';
    if (percentage >= 70) return 'B';
    if (percentage >= 65) return 'B-';
    if (percentage >= 60) return 'C+';
    if (percentage >= 55) return 'C';
    if (percentage >= 50) return 'C-';
    if (percentage >= 40) return 'D';
    return 'F';
  };

  // Request reattempt function
  const handleRequestReattempt = (result) => {
    setSelectedAttemptForReattempt(result);
    setReattemptReason('');
    setShowReattemptModal(true);
  };

  const submitReattemptRequest = async () => {
    if (!reattemptReason.trim()) {
      alert('Please provide a reason for requesting reattempt');
      return;
    }

    setRequestingReattempt(true);
    try {
      const response = await fetch(`${API_BASE_URL}/exam-attempts/request-reattempt`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          examId: selectedAttemptForReattempt.examId,
          attemptId: selectedAttemptForReattempt._id,
          reason: reattemptReason
        })
      });

      if (response.ok) {
        alert('✅ Reattempt request submitted successfully! The teacher will review your request.');
        setShowReattemptModal(false);
        setReattemptReason('');
        setSelectedAttemptForReattempt(null);
      } else {
        const errorData = await response.json();
        alert(`❌ Failed to submit request: ${errorData.message || 'Unknown error'}`);
      }
    } catch (err) {
      console.error('Failed to request reattempt:', err);
      alert('❌ Failed to submit reattempt request. Please try again.');
    } finally {
      setRequestingReattempt(false);
    }
  };

  const getGradeColor = (grade) => {
    if (grade.includes('A')) return 'text-green-600 bg-green-100'
    if (grade.includes('B')) return 'text-blue-600 bg-blue-100'
    if (grade.includes('C')) return 'text-yellow-600 bg-yellow-100'
    return 'text-red-600 bg-red-100'
  }

  // Download Certificate Function - Calls my-certificates API and generates certificate with text overlay
  const downloadCertificate = async (result) => {
    try {
      // Call the certificates API
      const response = await fetch(`${API_BASE_URL}/certificates/my-certificates`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch certificate');
      }

      const data = await response.json();

      if (!data.success || !data.certificates || data.certificates.length === 0) {
        alert('Certificate not available. Please contact admin.');
        return;
      }

      // Find the certificate for this exam attempt
      const attemptId = result._id;
      const certificate = data.certificates.find(cert => cert.examAttempt === attemptId);

      if (!certificate || !certificate.templatePdf) {
        alert('Certificate not found for this exam. Please contact admin.');
        return;
      }

      // Get template image URL and rendered HTML
      const baseUrl = API_BASE_URL.replace('/api', '');
      const templateUrl = `${baseUrl}/${certificate.templatePdf}`;
      const rawHtml = certificate.renderedHtml || '';

      // Parse HTML to extract text segments with bold styling
      // Also remove {{$...}} template placeholders
      const parseHtmlSegments = (html) => {
        const segments = [];
        let currentHtml = html;

        // Remove span wrapper and style attributes
        currentHtml = currentHtml.replace(/<span[^>]*>/gi, '');
        currentHtml = currentHtml.replace(/<\/span>/gi, '');
        // Replace ALL br tag variations with space: <br>, <br/>, <br />, </br>
        currentHtml = currentHtml.replace(/<\/?br\s*\/?>/gi, ' ');
        // Remove style attributes from bold tags
        currentHtml = currentHtml.replace(/<b[^>]*>/gi, '<b>');

        // Split by bold tags and identify bold vs normal text
        const parts = currentHtml.split(/(<b>.*?<\/b>)/gi);
        let boldIndex = 0;
        parts.forEach(part => {
          if (part.match(/<b>(.*?)<\/b>/i)) {
            let text = part.replace(/<\/?b>/gi, '');
            // Extract name from {{$name}} placeholders - keep the name part
            text = text.replace(/\{\{\$([^}]*)\}\}/g, '$1').trim();
            if (text) {
              boldIndex++;
              // Mark which bold item this is (1=student, 2=father, 3=course, etc.)
              segments.push({ text, bold: true, boldIndex });
            }
          } else {
            // Extract name from {{$name}} placeholders in normal text too
            let text = part.replace(/\{\{\$([^}]*)\}\}/g, '$1').trim();
            // Clean up extra whitespace
            text = text.replace(/\s+/g, ' ').trim();
            if (text) {
              segments.push({ text, bold: false, boldIndex: 0 });
            }
          }
        });
        return segments;
      };

      const segments = parseHtmlSegments(rawHtml);

      // Create canvas and load template image
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      // Load the template image
      const img = new Image();
      img.crossOrigin = 'anonymous';

      img.onload = () => {
        // Set canvas size to match image
        canvas.width = img.width;
        canvas.height = img.height;

        // Draw template image
        ctx.drawImage(img, 0, 0);

        // Draw text in the blank area of certificate - matching reference format
        const centerX = canvas.width / 2;
        let startY = canvas.height * 0.50; // Start position (adjusted to be slightly higher)

        // Font settings - larger fonts to fill blank space (5-6 lines)
        const fontFamily = '"Times New Roman", Times, serif';
        const normalFontSize = 78;
        const nameFontSize = 110; // Larger for student name
        const lineHeight = 98;
        const nameLineHeight = 125;
        const maxWidth = canvas.width * 0.52; // Narrower to force more lines

        ctx.textAlign = 'center';
        ctx.fillStyle = '#1a1a1a';

        // Find student name (first bold item) and separate it
        let studentName = '';
        let remainingSegments = [];
        let foundStudentName = false;

        segments.forEach(seg => {
          if (seg.boldIndex === 1 && !foundStudentName) {
            studentName = seg.text;
            foundStudentName = true;
          } else {
            remainingSegments.push(seg);
          }
        });

        // Line 1: "This is to certify that" (italic)
        ctx.font = `italic ${normalFontSize}px ${fontFamily}`;
        ctx.fillText('This is to certify that', centerX, startY);
        startY += nameLineHeight;

        // Line 2: Student Name (bold, larger)
        ctx.font = `bold italic ${nameFontSize}px ${fontFamily}`;
        ctx.fillText(studentName, centerX, startY);
        startY += nameLineHeight + 10;

        // Build remaining text lines with mixed styling
        let lines = [];
        let currentLine = [];
        let currentLineWidth = 0;

        remainingSegments.forEach(segment => {
          const words = segment.text.split(' ').filter(w => w);
          words.forEach(word => {
            ctx.font = segment.bold ? `bold italic ${normalFontSize}px ${fontFamily}` : `italic ${normalFontSize}px ${fontFamily}`;
            const wordWidth = ctx.measureText(word + ' ').width;

            if (currentLineWidth + wordWidth > maxWidth && currentLine.length > 0) {
              lines.push([...currentLine]);
              currentLine = [];
              currentLineWidth = 0;
            }

            currentLine.push({ text: word, bold: segment.bold });
            currentLineWidth += wordWidth;
          });
        });

        if (currentLine.length > 0) {
          lines.push(currentLine);
        }

        // Draw remaining lines with JUSTIFIED alignment for professional look
        lines.forEach((line, lineIdx) => {
          const isLastLine = lineIdx === lines.length - 1;

          // Calculate natural width of the line (without extra spacing)
          let naturalWidth = 0;
          line.forEach((word) => {
            ctx.font = word.bold ? `bold italic ${normalFontSize}px ${fontFamily}` : `italic ${normalFontSize}px ${fontFamily}`;
            naturalWidth += ctx.measureText(word.text).width;
          });

          // For justified text: calculate extra space to distribute between words
          let extraSpacePerGap = 0;
          const numGaps = line.length - 1;

          if (!isLastLine && numGaps > 0) {
            // Distribute remaining space evenly between words
            const remainingSpace = maxWidth - naturalWidth;
            extraSpacePerGap = remainingSpace / numGaps;
          }

          // Start position - justified starts from left edge of maxWidth area
          let x = centerX - maxWidth / 2;

          // For last line, center it instead of justifying
          if (isLastLine) {
            const normalSpaceWidth = ctx.measureText(' ').width;
            const totalWidthWithSpaces = naturalWidth + (numGaps * normalSpaceWidth);
            x = centerX - totalWidthWithSpaces / 2;
            extraSpacePerGap = normalSpaceWidth;
          }

          ctx.textAlign = 'left';

          line.forEach((word, idx) => {
            ctx.font = word.bold ? `bold italic ${normalFontSize}px ${fontFamily}` : `italic ${normalFontSize}px ${fontFamily}`;
            ctx.fillText(word.text, x, startY);
            x += ctx.measureText(word.text).width;
            if (idx < line.length - 1) {
              x += extraSpacePerGap;
            }
          });

          ctx.textAlign = 'center';
          startY += lineHeight;
        });

        // Convert canvas to image and download
        canvas.toBlob((blob) => {
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `Certificate_${result.examTitle.replace(/[^a-z0-9]/gi, '_')}.png`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
        }, 'image/png');
      };

      img.onerror = () => {
        alert('Failed to load certificate template. Please try again.');
      };

      img.src = templateUrl;

    } catch (err) {
      console.error('Error downloading certificate:', err);
      alert('Failed to download certificate. Please try again.');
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

  // Helper to format time in a readable way
  const formatTimeTaken = (seconds) => {
    if (!seconds || seconds === 0) return '0s';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (mins > 0) {
      return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
    }
    return `${secs}s`;
  };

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

  const ResultModal = ({ result, onClose }) => {
    if (!result) return null

    const grade = getGrade(result.percentage || 0);

    // Prepare data for performance breakdown chart (Correct vs Wrong vs Unattempted)
    const performanceBreakdownData = [
      {
        name: 'Correct',
        value: result.correctCount || 0,
        fill: '#10B981' // green
      },
      {
        name: 'Wrong',
        value: result.wrongCount || 0,
        fill: '#EF4444' // red
      },
      {
        name: 'Unattempted',
        value: result.unattemptedQuestions || 0,
        fill: '#9CA3AF' // gray
      }
    ];

    // Prepare data for time distribution per question (if answers available)
    const timeDistributionData = result.answers && result.answers.length > 0
      ? result.answers.map((answer, index) => ({
          question: `Q${index + 1}`,
          time: answer.timeTaken || 0,
          isCorrect: answer.isCorrect,
          fill: answer.isCorrect ? '#10B981' : '#EF4444'
        }))
      : [];

    // Prepare accuracy comparison data
    const accuracyComparisonData = [
      {
        metric: 'Your Accuracy',
        value: result.accuracy || 0,
        fill: '#3B82F6' // blue
      },
      {
        metric: 'Target (70%)',
        value: 70,
        fill: '#10B981' // green
      }
    ];

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b border-gray-200 sticky top-0 bg-white z-10">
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

            {/* Performance Graphs Section */}
            <div className="border-t border-gray-200 pt-6">
              <h5 className="font-semibold text-gray-900 mb-4 text-lg">Performance Analytics</h5>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                {/* Performance Breakdown Bar Chart */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h6 className="font-medium text-gray-700 mb-3 text-center">Answer Distribution</h6>
                  {performanceBreakdownData.some(d => d.value > 0) ? (
                    <ResponsiveContainer width="100%" height={250}>
                      <BarChart data={performanceBreakdownData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                        <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="#6b7280" />
                        <YAxis tick={{ fontSize: 12 }} stroke="#6b7280" />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'white',
                            border: '1px solid #e5e7eb',
                            borderRadius: '8px',
                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                          }}
                        />
                        <Bar dataKey="value" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-64 flex items-center justify-center text-gray-400">
                      No data available
                    </div>
                  )}
                </div>

                {/* Accuracy Comparison Bar Chart */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h6 className="font-medium text-gray-700 mb-3 text-center">Accuracy Comparison</h6>
                  {result.accuracy > 0 ? (
                    <ResponsiveContainer width="100%" height={250}>
                      <BarChart data={accuracyComparisonData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                        <XAxis dataKey="metric" tick={{ fontSize: 12 }} stroke="#6b7280" />
                        <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} stroke="#6b7280" />
                        <Tooltip
                          formatter={(value) => `${value}%`}
                          contentStyle={{
                            backgroundColor: 'white',
                            border: '1px solid #e5e7eb',
                            borderRadius: '8px',
                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                          }}
                        />
                        <Bar dataKey="value" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-64 flex items-center justify-center text-gray-400">
                      No data available
                    </div>
                  )}
                </div>
              </div>

              {/* Time Distribution Chart (if answers available) */}
              {timeDistributionData.length > 0 && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <h6 className="font-medium text-gray-700 mb-3 text-center">Time Spent Per Question</h6>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={timeDistributionData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis 
                        dataKey="question" 
                        tick={{ fontSize: 10 }} 
                        angle={-45}
                        textAnchor="end"
                        height={60}
                        stroke="#6b7280"
                      />
                      <YAxis 
                        tick={{ fontSize: 12 }} 
                        label={{ value: 'Time (seconds)', angle: -90, position: 'insideLeft' }}
                        stroke="#6b7280"
                      />
                      <Tooltip
                        formatter={(value) => `${value}s`}
                        contentStyle={{
                          backgroundColor: 'white',
                          border: '1px solid #e5e7eb',
                          borderRadius: '8px',
                          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                        }}
                      />
                      <Bar dataKey="time" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                  <p className="text-xs text-gray-500 text-center mt-2">
                    Green bars = Correct answers, Red bars = Wrong answers
                  </p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm border-t border-gray-200 pt-6">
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
                <label className="font-medium text-gray-700">Total Time Taken:</label>
                <p className="text-gray-900 font-semibold text-orange-600">{formatTimeTaken(result.totalTimeTaken)}</p>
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

            {/* Question-wise Details with Time Taken */}
            {result.answers && result.answers.length > 0 && (
              <div className="border-t border-gray-200 pt-4">
                <h5 className="font-semibold text-gray-900 mb-3 flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-orange-500" />
                  <span>Question-wise Details</span>
                </h5>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {result.answers.map((answer, index) => (
                    <div
                      key={answer.questionId || index}
                      className={`p-3 rounded-lg border ${answer.isCorrect ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900 mb-1">
                            Q{index + 1}: {answer.questionText}
                          </p>
                          <div className="flex flex-wrap gap-2 text-xs">
                            <span className="text-gray-600">
                              Your Answer: <span className={`font-medium ${answer.isCorrect ? 'text-green-700' : 'text-red-700'}`}>{answer.studentAnswer || 'Not answered'}</span>
                            </span>
                            <span className="text-gray-600">
                              Marks: <span className="font-medium">{answer.marksObtained}</span>
                            </span>
                          </div>
                        </div>
                        <div className="ml-3 flex flex-col items-end">
                          <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${answer.isCorrect ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                            {answer.isCorrect ? '✓ Correct' : '✗ Wrong'}
                          </span>
                          <span className="mt-1 inline-flex items-center px-2 py-1 rounded bg-orange-100 text-orange-700 text-xs font-medium">
                            <Clock className="w-3 h-3 mr-1" />
                            {formatTimeTaken(answer.timeTaken)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-3 pt-4">
              {certificates[result._id] && (
                <button
                  onClick={() => downloadCertificate(result)}
                  className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors flex items-center justify-center space-x-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Certificate</span>
                </button>
              )}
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

      {/* Performance Charts */}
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
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 12 }}
                    angle={-45}
                    textAnchor="end"
                    height={60}
                    stroke="#9ca3af"
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fontSize: 12 }}
                    label={{ value: 'Score (%)', angle: -90, position: 'insideLeft' }}
                    stroke="#9ca3af"
                  />
                  <Tooltip
                    formatter={(value) => `${value.toFixed(1)}%`}
                    labelStyle={{ color: '#000' }}
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="#3B82F6"
                    strokeWidth={3}
                    name="Your Score"
                    dot={{ fill: '#3B82F6', r: 5 }}
                    activeDot={{ r: 7 }}
                    animationDuration={1500}
                    animationEasing="ease-in-out"
                  />
                  <Line
                    type="monotone"
                    dataKey="average"
                    stroke="#10B981"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    name="Average"
                    dot={{ fill: '#10B981', r: 4 }}
                    activeDot={{ r: 6 }}
                    animationDuration={1500}
                    animationEasing="ease-in-out"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="flex items-center justify-center space-x-6 mt-4">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-blue-500"></div>
              <span className="text-xs text-gray-600">Your Score</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span className="text-xs text-gray-600">Average</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 card-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Subject Performance</h3>
          {subjectPerformance.length === 0 ? (
            <div className="h-64 flex items-center justify-center">
              <div className="text-center">
                <Target className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No subject data available</p>
                <p className="text-sm text-gray-400 mt-1">Complete exams to see subject-wise performance</p>
              </div>
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={subjectPerformance}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis
                    dataKey="subject"
                    tick={{ fontSize: 11 }}
                    angle={-45}
                    textAnchor="end"
                    height={80}
                    stroke="#9ca3af"
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fontSize: 12 }}
                    label={{ value: 'Average (%)', angle: -90, position: 'insideLeft' }}
                    stroke="#9ca3af"
                  />
                  <Tooltip
                    formatter={(value) => `${value}%`}
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }}
                  />
                  <Bar
                    dataKey="average"
                    fill="#8b5cf6"
                    radius={[8, 8, 0, 0]}
                    animationDuration={1500}
                    animationEasing="ease-in-out"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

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

                            {certificates[result._id] && (
                              <button
                                onClick={() => downloadCertificate(result)}
                                className="px-3 py-1.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-xs font-medium flex items-center justify-center space-x-1"
                              >
                                <Download className="w-3 h-3" />
                                <span>Download Certificate</span>
                              </button>
                            )}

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

                      {certificates[result._id] && (
                        <button
                          onClick={() => downloadCertificate(result)}
                          className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm font-medium flex items-center justify-center space-x-2"
                        >
                          <Download className="w-4 h-4" />
                          <span>Download Certificate</span>
                        </button>
                      )}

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

      {/* Reattempt Request Modal */}
      {showReattemptModal && selectedAttemptForReattempt && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 transform animate-scale-in">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Trophy className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Request Reattempt</h3>
              <p className="text-gray-600">
                {selectedAttemptForReattempt?.examTitle}
              </p>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reason for Reattempt <span className="text-red-500">*</span>
              </label>
              <textarea
                value={reattemptReason}
                onChange={(e) => setReattemptReason(e.target.value)}
                placeholder="E.g., My laptop battery died and it got auto-submitted..."
                rows={4}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none text-gray-800 placeholder-gray-400"
              />
              <p className="text-xs text-gray-500 mt-2">
                Your request will be reviewed by the teacher.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowReattemptModal(false);
                  setReattemptReason('');
                  setSelectedAttemptForReattempt(null);
                }}
                disabled={requestingReattempt}
                className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition font-semibold disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={submitReattemptRequest}
                disabled={!reattemptReason.trim() || requestingReattempt}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 shadow-lg transition font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                {requestingReattempt ? (
                  <>
                    <Loader className="w-4 h-4 animate-spin mr-2" />
                    Submitting...
                  </>
                ) : (
                  'Submit Request'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default MyResults

