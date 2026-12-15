import {
  AlertCircle,
  Award,
  BookOpen,
  CheckCircle,
  Clock,
  CreditCard,
  Eye,
  Loader,
  Play,
  RefreshCw,
  Search,
  Star,
  Users,
  Wallet,
  X
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { API_BASE_URL } from '../config/api';


const BrowseQuizzes = () => {
  const { user, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [difficultyFilter, setDifficultyFilter] = useState('all')
  const [sortBy, setSortBy] = useState('newest')

  const [selectedQuiz, setSelectedQuiz] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [showStartModal, setShowStartModal] = useState(false)
  const [agreedToTerms, setAgreedToTerms] = useState(false)
  const [cameraPermission, setCameraPermission] = useState(null)
  const [micPermission, setMicPermission] = useState(null)
  const [permissionStep, setPermissionStep] = useState('agreement') // 'agreement', 'permissions', 'starting'

  // Exam details state
  const [examDetails, setExamDetails] = useState(null)
  const [loadingExamDetails, setLoadingExamDetails] = useState(false)

  const [quizzes, setQuizzes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [attemptingQuiz, setAttemptingQuiz] = useState(null)
  const [userAttempts, setUserAttempts] = useState({}) // examId → boolean (has attempted)
  const [examAttemptCounts, setExamAttemptCounts] = useState({}) // examId → number of attempts
  const [examHistory, setExamHistory] = useState([]) // Store full exam history
  const [purchasedExams, setPurchasedExams] = useState([]) // Store purchased exam IDs
  const [showPurchasedOnly, setShowPurchasedOnly] = useState(false) // Filter toggle
  const [examTab, setExamTab] = useState('all') // 'all' | 'live' | 'attempted' | 'past'
  const [currentPage, setCurrentPage] = useState(1)
  const EXAMS_PER_PAGE = 9

  // Questions state for modal
  const [filteredQuestions, setFilteredQuestions] = useState([])
  const [loadingQuestions, setLoadingQuestions] = useState(false)
  const [showQuestionsModal, setShowQuestionsModal] = useState(false)

  // Wallet & Payment states
  const [walletBalance, setWalletBalance] = useState(0)
  const [useWallet, setUseWallet] = useState(false)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [paymentQuiz, setPaymentQuiz] = useState(null)
  const [paymentLoading, setPaymentLoading] = useState(false)

  // Reattempt request states
  const [showReattemptModal, setShowReattemptModal] = useState(false)
  const [reattemptQuiz, setReattemptQuiz] = useState(null)
  const [reattemptReason, setReattemptReason] = useState('')
  const [requestingReattempt, setRequestingReattempt] = useState(false)


  // Fetch purchased exams
  const fetchPurchasedExams = async () => {
    try {
      const token = localStorage.getItem('accessToken')
      if (!token) return

      const response = await fetch(`${API_BASE_URL}/exam-purchase/my`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.ok) {
        const data = await response.json()
        console.log('📦 Purchased exams:', data)

        // Extract exam IDs from purchases/transactions
        const examIds = (data.transactions || data.purchases || []).map(purchase => purchase.exam?._id || purchase.exam)
        setPurchasedExams(examIds)
        console.log('✅ Purchased exam IDs:', examIds)
      }
    } catch (err) {
      console.error('Error fetching purchased exams:', err)
    }
  }

  // Check if exam is already purchased
  const isExamPurchased = (examId) => {
    return purchasedExams.includes(examId)
  }

  // Fetch wallet balance
  const fetchWalletBalance = async () => {
    try {
      const token = localStorage.getItem('accessToken')
      if (!token) return

      const response = await fetch(`${API_BASE_URL}/wallet/balance`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (response.ok) {
        const data = await response.json()
        setWalletBalance(data.balance || 0)
        console.log('💰 Wallet balance:', data.balance)
      }
    } catch (err) {
      console.error('Error fetching wallet balance:', err)
    }
  }

  // Fetch exam attempt history to get attempt counts
  const fetchExamAttemptHistory = async () => {
    try {
      const token = localStorage.getItem('accessToken')
      if (!token) return

      const response = await fetch(`${API_BASE_URL}/exam-attempts/history`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.ok) {
        const raw = await response.json()
        const attempts = Array.isArray(raw) ? raw : (raw.attempts || raw.data || [])
        console.log('📊 Exam attempt history:', attempts)
        setExamHistory(attempts)

        // Count attempts per exam
        const attemptCounts = {}
        const hasAttempted = {}
        attempts.forEach(attempt => {
          const examId = attempt.exam?._id || attempt.examId || attempt.exam
          if (examId) {
            const key = String(examId)
            attemptCounts[key] = (attemptCounts[key] || 0) + 1
            hasAttempted[key] = true
          }
        })
        console.log('📈 Attempt counts per exam:', attemptCounts)
        setExamAttemptCounts(attemptCounts)
        setUserAttempts(hasAttempted)
      }
    } catch (err) {
      console.error('Error fetching exam attempt history:', err)
    }
  }

  // Fetch purchased exams on mount
  useEffect(() => {
    fetchPurchasedExams()
    fetchExamAttemptHistory()
  }, [])



  // Fetch quizzes based on user's selected category/subcategory/subject
  useEffect(() => {
    const loadStudentExams = async () => {
      try {
        setLoading(true)
        const token = localStorage.getItem('accessToken')

        if (!token) {
          setError('Please login to view quizzes')
          setLoading(false)
          return
        }

        let allExams = []
        const fetchUrl = `${API_BASE_URL}/exams/list?t=${Date.now()}`
        const response = await fetch(fetchUrl, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        })

        if (!response.ok) {
          if (response.status === 401) {
            localStorage.clear()
            setError('Session expired. Please login again.')
            setTimeout(() => window.location.href = '/login', 2000)
            return
          }
          throw new Error(`Failed to fetch exams: ${response.status}`)
        }

        const examData = await response.json()
        allExams = Array.isArray(examData) ? examData : examData.exams || []

        console.log('✅ Final exams to display:', allExams.length)
        const exams = allExams

        if (exams.length === 0) {
          setQuizzes([])
          if (commonExams) {
            setError('No common exams are currently available.')
          } else if (filters) {
            setError('No exams match your selected filters. Try different criteria.')
          } else {
            setError('No quizzes available for your selected subjects. Please update your preferences in Categories.')
          }
          setLoading(false)
          return
        }

        // Transform API response to UI format
        const now = new Date()
        const transformed = exams
          .filter(exam => exam.status === 'published' || exam.isPublished)
          .map(exam => {
            const startTime = exam.startTime ? new Date(exam.startTime) : null
            const endTime = exam.endTime ? new Date(exam.endTime) : null

            let status = 'available'
            if (startTime && startTime > now) status = 'upcoming'
            else if (endTime && endTime < now) status = 'completed'
            else if (startTime && endTime && startTime <= now && now <= endTime) status = 'ongoing'

            return {
              id: exam._id,
              title: exam.title || 'Untitled Exam',
              subject: exam.subject?.name || 'General',
              subjectId: exam.subject?._id,
              difficulty: 'Medium',
              questions: exam.questions?.length || 0,
              duration: exam.duration || 30,
              totalMarks: exam.totalMarks || 0,
              participants: 0,
              description: exam.description || `Test your knowledge in ${exam.subject?.name || 'this subject'}`,
              instructor: 'Teacher',
              createdById: exam.createdBy,
              category: exam.category?.name || 'General',
              categoryId: exam.category?._id,
              subCategory: exam.subCategory?.name || 'General',
              subCategoryId: exam.subCategory?._id,
              tags: exam.subject?.name ? [exam.subject.name] : ['General'],
              status,
              dbStatus: exam.status,
              isPublished: true,
              fee: exam.fee || 0,
              negativeMarking: exam.negativeMarking || 0,
              maxAttempts: exam.maxAttempts || 1,
              showInstantResult: exam.showInstantResult || false,
              fullscreenRequired: exam.fullscreenRequired || false,
              tabSwitchLimit: exam.tabSwitchLimit || 0,
              cameraRequired: exam.cameraRequired || false,
              microphoneRequired: exam.microphoneRequired || false,
              levelsEnabled: exam.levelsEnabled || false,
              totalLevels: exam.totalLevels || 1,
              isMock: exam.isMock || false,
              startTime: exam.startTime,
              endTime: exam.endTime,
              createdAt: exam.createdAt,
              updatedAt: exam.updatedAt,
              hasAttempted: false,
              isCommonExam: exam.isCommonExam || false,
              classes: Array.isArray(exam.allowedClasses)
                ? exam.allowedClasses.map(c => c?.name || c).filter(Boolean)
                : [],
              batches: Array.isArray(exam.batches)
                ? exam.batches.map(b => b?.name || b).filter(Boolean)
                : [],
              levelName: exam.level?.name || (typeof exam.level === 'string' ? exam.level : ''),
            }
          })

        console.log('✅ Transformed quizzes:', transformed.length)
        setQuizzes(transformed)
        setError(null)
      } catch (err) {
        console.error('Error loading quizzes:', err)
        setError('Failed to load quizzes. Please try again.')
        setQuizzes([])
      } finally {
        setLoading(false)
      }
    }

    loadStudentExams()
    fetchWalletBalance()
  }, [location.key, location.state])

  // Function to fetch filtered exams
  const fetchFilteredExams = async (categoryId, subCategoryId, subjectId) => {
    console.log('fetchFilteredExams called with:', { categoryId, subCategoryId, subjectId })

    if (!categoryId || !subCategoryId || !subjectId) {
      alert('Please select category, subcategory, and subject to filter exams')
      return
    }

    try {
      setLoading(true)
      const token = localStorage.getItem('accessToken')

      if (!token) {
        alert('Please login to view filtered exams')
        return
      }

      const apiUrl = `${API_BASE_URL}/exams/filter?category=${categoryId}&subCategory=${subCategoryId}&subject=${subjectId}`
      console.log('Making API call to:', apiUrl)

      const response = await fetch(apiUrl, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error(`Failed to fetch filtered exams: ${response.status}`)
      }

      const data = await response.json()

      // Transform filtered exams data (similar to fetchExamsAndAttempts)
      const now = new Date()
      const transformed = (Array.isArray(data) ? data : data.exams || [])
        .filter(exam => exam.isPublished === true || exam.status === 'published')
        .map(exam => {
          const startTime = exam.startTime ? new Date(exam.startTime) : null
          const endTime = exam.endTime ? new Date(exam.endTime) : null

          let status = 'available'
          if (startTime && startTime > now) status = 'upcoming'
          else if (endTime && endTime < now) status = 'completed'
          else if (startTime && endTime && startTime <= now && now <= endTime) status = 'ongoing'

          return {
            id: exam._id,
            title: exam.title || 'Untitled Exam',
            subject: exam.subject?.name || 'General',
            subjectId: exam.subject?._id,
            difficulty: 'Medium',
            questions: exam.questions?.length || 0,
            duration: exam.duration || 30,
            totalMarks: exam.totalMarks || 0,
            participants: 0,
            description: exam.description || `Test your knowledge in ${exam.subject?.name || 'this subject'}`,
            instructor: 'Teacher',
            createdById: exam.createdBy,
            category: exam.category?.name || 'General',
            categoryId: exam.category?._id,
            tags: exam.subject?.name ? [exam.subject.name] : ['General'],
            status,
            dbStatus: exam.status,
            isPublished: exam.isPublished,
            fee: exam.fee || 0,
            negativeMarking: exam.negativeMarking || 0,
            maxAttempts: exam.maxAttempts || 1,
            showInstantResult: exam.showInstantResult || false,
            fullscreenRequired: exam.fullscreenRequired || false,
            tabSwitchLimit: exam.tabSwitchLimit || 0,
            cameraRequired: exam.cameraRequired || false,
            microphoneRequired: exam.microphoneRequired || false,
            levelsEnabled: exam.levelsEnabled || false,
            totalLevels: exam.totalLevels || 1,
            isMock: exam.isMock || false,
            startTime: exam.startTime,
            scheduledDate: exam.scheduledDate,
            endTime: exam.endTime,
            createdAt: exam.createdAt,
            hasAttempted: false // Will be updated if needed
          }
        })

      setQuizzes(transformed)
      console.log('Filtered exams loaded:', transformed)
    } catch (error) {
      console.error('Error fetching filtered exams:', error)
      alert('Failed to fetch filtered exams. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Function to fetch filtered questions
  const fetchFilteredQuestions = async (categoryId, subCategoryId, subjectId) => {
    if (!categoryId || !subCategoryId || !subjectId) {
      alert('Please select category, subcategory, and subject to filter questions')
      return
    }

    try {
      setLoadingQuestions(true)
      const token = localStorage.getItem('accessToken')

      if (!token) {
        alert('Please login to view questions')
        return
      }

      const response = await fetch(
        `${API_BASE_URL}/questions/filter?category=${categoryId}&subCategory=${subCategoryId}&subject=${subjectId}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      )

      if (!response.ok) {
        throw new Error(`Failed to fetch questions: ${response.status}`)
      }

      const data = await response.json()
      setFilteredQuestions(Array.isArray(data) ? data : data.questions || [])
      setShowQuestionsModal(true)

      console.log('Filtered questions:', data)
    } catch (error) {
      console.error('Error fetching filtered questions:', error)
      alert('Failed to fetch questions. Please try again.')
    } finally {
      setLoadingQuestions(false)
    }
  }

  // Handle filter exams button click
  const handleFilterExams = () => {
    console.log('Filter Exams button clicked!')
    console.log('Selected values:', { selectedCategory, selectedSubCategory, selectedSubject })

    if (!selectedCategory || !selectedSubCategory || !selectedSubject) {
      alert('Please select category, subcategory, and subject')
      return
    }
    fetchFilteredExams(selectedCategory, selectedSubCategory, selectedSubject)
  }
  // Function to request camera and microphone permissions
  // COMMENTED OUT - Direct quiz start without permission check
  /*
  const requestPermissions = async () => {
    try {
      setPermissionStep('permissions')

      // Request camera and microphone permissions
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      })

      setCameraPermission('granted')
      setMicPermission('granted')

      // Stop the stream immediately as we only needed to check permissions
      stream.getTracks().forEach(track => track.stop())

      return true
    } catch (error) {
      console.error('Permission error:', error)

      if (error.name === 'NotAllowedError') {
        setCameraPermission('denied')
        setMicPermission('denied')
        alert('Camera and microphone access is required for quiz monitoring. Please allow permissions and try again.')
      } else if (error.name === 'NotFoundError') {
        alert('Camera or microphone not found. Please check your hardware.')
      } else {
        alert('Failed to access camera and microphone. Please check your permissions.')
      }

      return false
    }
  }
  */

  // Fetch exam details including description and instructions
  const fetchExamDetails = async (examId) => {
    try {
      setLoadingExamDetails(true)
      const token = localStorage.getItem('accessToken')

      const response = await fetch(`${API_BASE_URL}/exams/details/${examId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.ok) {
        const data = await response.json()
        console.log('Exam details:', data)
        setExamDetails(data)
      } else {
        console.error('Failed to fetch exam details')
        setExamDetails(null)
      }
    } catch (err) {
      console.error('Error fetching exam details:', err)
      setExamDetails(null)
    } finally {
      setLoadingExamDetails(false)
    }
  }

  // Handle quiz start button click - check payment first
  const handleQuizStartClick = async (quiz) => {
    // Fetch exam details first
    await fetchExamDetails(quiz.id)

    // Check if quiz is paid and not already purchased
    if (quiz.fee && quiz.fee > 0 && !isExamPurchased(quiz.id)) {
      console.log('💰 Paid quiz detected, showing payment modal...');
      setPaymentQuiz(quiz);
      setUseWallet(false);
      setShowPaymentModal(true);
      await fetchWalletBalance(); // Refresh wallet balance
      return;
    }

    // Free quiz or already purchased - show agreement modal
    setSelectedQuiz(quiz)
    setShowStartModal(true)
    setPermissionStep('agreement')
    setAgreedToTerms(false)
  }

  // Start quiz after agreement (for free quizzes or after payment)
  const proceedToQuiz = async () => {
    // Only check agreement
    if (!selectedQuiz || !agreedToTerms) {
      return;
    }

    setPermissionStep('starting')

    try {
      const success = await handleStartExam(selectedQuiz.id)
      if (success) {
        setShowStartModal(false)
      }
    } catch (error) {
      console.error('Quiz start error:', error)
      setPermissionStep('agreement')
    }
  }

  // Handle Razorpay Payment with wallet option
  const handlePayment = async (quiz, useWalletOption = false) => {
    try {
      setPaymentLoading(true);
      const token = localStorage.getItem('accessToken');

      // Calculate wallet amount to use
      const examFee = quiz.fee || 0;
      const walletAmountToUse = useWalletOption ? Math.min(walletBalance, examFee) : 0;
      const remainingAmount = examFee - walletAmountToUse;

      console.log('💰 Payment breakdown:', {
        examFee,
        walletBalance,
        useWallet: useWalletOption,
        walletAmountToUse,
        remainingAmount
      });

      // Create order on backend
      console.log('📤 Creating payment order for exam:', quiz.id);
      const orderRes = await fetch(`${API_BASE_URL}/exam-purchase/create-order`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          examId: quiz.id,
          useWallet: useWalletOption
        })
      });

      const orderData = await orderRes.json();

      // Handle already purchased case
      if (!orderRes.ok) {
        if (orderData.message === 'Exam already purchased') {
          console.log('✅ Exam already purchased, skipping payment');
          // Refresh purchased list and show agreement modal
          await fetchPurchasedExams();
          setShowPaymentModal(false);
          setSelectedQuiz(quiz);
          setShowStartModal(true);
          setPermissionStep('agreement');
          setAgreedToTerms(false);
          return;
        }
        throw new Error(orderData.message || 'Failed to create payment order');
      }

      console.log('✅ Order created:', orderData);

      // If fully paid by wallet, no Razorpay needed
      if (orderData.fullWalletPayment || remainingAmount <= 0) {
        console.log('✅ Fully paid by wallet!');
        alert('✅ Payment successful! Exam purchased using wallet balance.');
        await fetchPurchasedExams();
        await fetchWalletBalance();
        setShowPaymentModal(false);
        setSelectedQuiz(quiz);
        setShowStartModal(true);
        setPermissionStep('agreement');
        setAgreedToTerms(false);
        return;
      }

      console.log('📋 Order details:', {
        orderId: orderData.order?.id,
        amount: orderData.order?.amount,
        currency: orderData.order?.currency,
        key: orderData.key,
        walletUsed: orderData.walletUsed || walletAmountToUse
      });

      // Validate order data
      if (!orderData.order || !orderData.order.id) {
        throw new Error('Order ID not received from backend');
      }

      // Close payment modal before opening Razorpay
      setShowPaymentModal(false);

      // Initialize Razorpay
      const options = {
        key: orderData.key || 'rzp_live_RSrilgOcH9i3IQ', // Use key from backend
        amount: orderData.order.amount, // Amount in paise from backend
        currency: orderData.order.currency || 'INR',
        name: 'Marvellous',
        description: quiz.title,
        order_id: orderData.order.id,
        handler: async function (response) {
          console.log('✅ Payment successful:', response);
          console.log('📦 Razorpay response keys:', Object.keys(response));
          console.log('🔑 Order ID:', response.razorpay_order_id);
          console.log('💳 Payment ID:', response.razorpay_payment_id);
          console.log('🔐 Signature:', response.razorpay_signature);

          // Verify payment on backend
          try {
            const verifyPayload = {
              examId: quiz.id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              walletUsed: orderData.walletUsed || walletAmountToUse
            };

            console.log('📤 Sending verification payload:', verifyPayload);

            const verifyRes = await fetch(`${API_BASE_URL}/exam-purchase/verify`, {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
              },
              body: JSON.stringify(verifyPayload)
            });

            const verifyData = await verifyRes.json();
            console.log('📥 Verification response:', verifyData);

            if (verifyRes.ok) {
              console.log('✅ Payment verified:', verifyData);
              alert('✅ Payment successful!');

              // Refresh purchased exams list and wallet balance
              await fetchPurchasedExams();
              await fetchWalletBalance();

              // After payment success, show agreement modal
              setSelectedQuiz(quiz);
              setShowStartModal(true);
              setPermissionStep('agreement');
              setAgreedToTerms(false);
            } else {
              console.error('❌ Verification failed:', verifyData);
              alert('❌ Payment verification failed: ' + (verifyData.message || 'Please contact support.'));
            }
          } catch (err) {
            console.error('Payment verification error:', err);
            alert('❌ Payment verification failed. Please contact support.');
          }
        },
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
          contact: user?.phone || ''
        },
        theme: {
          color: '#3B82F6'
        },
        modal: {
          ondismiss: function () {
            console.log('❌ Payment cancelled');
            setPaymentLoading(false);
          }
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();

    } catch (error) {
      console.error('💥 Payment error:', error);
      alert('❌ Payment failed: ' + error.message);
    } finally {
      setPaymentLoading(false);
    }
  }

  const handleStartExam = async (examId) => {
    try {
      console.log('Starting exam with ID:', examId); // Debug log

      if (!examId) {
        alert('❌ Invalid exam ID');
        return;
      }

      setAttemptingQuiz(examId)
      const token = localStorage.getItem('accessToken')

      if (!token) {
        alert('Please login to attempt the quiz')
        navigate('/login')
        return
      }

      console.log('Making API call to:', `${API_BASE_URL}/exam-attempts/start/${examId}`); // Debug log

      const res = await fetch(`${API_BASE_URL}/exam-attempts/start/${examId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      // Check if response is JSON or HTML
      const contentType = res.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Backend server is not responding properly. Please ensure the server is running on port 5000.');
      }

      const data = await res.json()
      console.log('API Response:', data); // Debug log

      if (!res.ok) {
        if (data.examEnded) {
          alert('❌ This exam has already ended.')
        } else if (data.examNotStarted) {
          alert('⏰ This exam has not started yet.')
        } else if (data.alreadyAttempted) {
          alert('You have already attempted this exam.')
        } else if (data.message === 'Maximum attempts reached') {
          alert('❌ Maximum attempts reached. You have used all your attempts for this quiz.')
        } else {
          alert(data.message || 'Cannot start exam right now.')
        }
        return
      }

      // Success → navigate
      console.log('Navigating to take-quiz with ID:', examId); // Debug log
      navigate(`/take-quiz/${examId}`)
      return true // Return success

    } catch (err) {
      console.error('Start exam error:', err)
      alert('Something went wrong. Please check if backend server is running.')
      return false // Return failure
    } finally {
      setAttemptingQuiz(null)
    }
  }

  // Handle request reattempt button click
  const handleRequestReattempt = (quiz) => {
    // Find the attempt for this quiz from exam history
    const attempt = examHistory.find(a => (a.exam?._id || a.exam) === quiz.id);

    if (!attempt) {
      alert('No previous attempt found for this quiz. Please attempt the quiz first.');
      return;
    }

    setReattemptQuiz({ ...quiz, attemptId: attempt.attemptId || attempt._id });
    setReattemptReason('');
    setShowReattemptModal(true);
  };

  // Submit reattempt request
  const submitReattemptRequest = async () => {
    if (!reattemptReason.trim()) {
      alert('Please provide a reason for requesting reattempt');
      return;
    }

    setRequestingReattempt(true);
    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch(`${API_BASE_URL}/exam-attempts/request-reattempt`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          examId: reattemptQuiz.id,
          attemptId: reattemptQuiz.attemptId,
          reason: reattemptReason
        })
      });

      if (response.ok) {
        alert('✅ Reattempt request submitted successfully! The teacher will review your request.');
        setShowReattemptModal(false);
        setReattemptReason('');
        setReattemptQuiz(null);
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
  }

  const categories = ['Academic', 'Science', 'Language', 'Social Studies', 'Technology', 'Arts']

  const getDifficultyColor = (diff) => {
    const colors = {
      'Easy': 'bg-green-100 text-green-800',
      'Medium': 'bg-yellow-100 text-yellow-800',
      'Hard': 'bg-red-100 text-red-800'
    }
    return colors[diff] || 'bg-gray-100 text-gray-800'
  }

  const getRatingStars = (rating) =>
    Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${i < Math.floor(rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
      />
    ))

  const isQuizAttempted = (quiz) => Boolean(userAttempts[String(quiz.id)]) || Boolean(quiz.hasAttempted)
  const isQuizEnded = (quiz) => quiz.status === 'completed' || (quiz.endTime && new Date(quiz.endTime) < new Date())

  const tabCounts = {
    all: quizzes.length,
    live: quizzes.filter(q => !isQuizEnded(q)).length,
    attempted: quizzes.filter(q => isQuizAttempted(q)).length,
    past: quizzes.filter(q => isQuizEnded(q) && !isQuizAttempted(q)).length,
  }

  const filteredAndSortedQuizzes = quizzes
    .filter(quiz => {
      const search = searchTerm.toLowerCase()
      const matchesSearch =
        quiz.title.toLowerCase().includes(search) ||
        quiz.subject.toLowerCase().includes(search) ||
        quiz.instructor.toLowerCase().includes(search)

      const matchesCategory = categoryFilter === 'all' || quiz.category.toLowerCase() === categoryFilter.toLowerCase()
      const matchesDifficulty = difficultyFilter === 'all' || quiz.difficulty.toLowerCase() === difficultyFilter.toLowerCase()

      // Filter by purchased status if showPurchasedOnly is true
      const matchesPurchased = !showPurchasedOnly || isExamPurchased(quiz.id)

      // Filter by Live / Attempted / Past tab
      const attempted = isQuizAttempted(quiz)
      const ended = isQuizEnded(quiz)
      const matchesTab =
        examTab === 'all' ? true :
        examTab === 'live' ? !ended :
        examTab === 'attempted' ? attempted :
        examTab === 'past' ? (ended && !attempted) : true

      return matchesSearch && matchesCategory && matchesDifficulty && matchesPurchased && matchesTab
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'newest': return new Date(b.createdAt) - new Date(a.createdAt)
        case 'popular': return b.participants - a.participants
        case 'rating': return b.rating - a.rating
        case 'difficulty':
          const order = { 'Easy': 1, 'Medium': 2, 'Hard': 3 }
          return (order[a.difficulty] || 2) - (order[b.difficulty] || 2)
        default: return 0
      }
    })

  const totalPages = Math.ceil(filteredAndSortedQuizzes.length / EXAMS_PER_PAGE)
  const safePage = totalPages > 0 ? Math.min(currentPage, totalPages) : 1
  const paginatedQuizzes = filteredAndSortedQuizzes.slice(
    (safePage - 1) * EXAMS_PER_PAGE,
    safePage * EXAMS_PER_PAGE
  )

  // ────────────────────────────────────────────────
  //                 QUIZ CARD COMPONENT
  // ────────────────────────────────────────────────
  const QuizCard = ({ quiz }) => {
    const canAttempt =
      (quiz.status === 'ongoing' || quiz.status === 'available') &&
      !quiz.hasAttempted

    let buttonText = 'Start'
    let buttonClass = 'bg-blue-600 hover:bg-blue-700 text-white'
    let disabled = false
    let icon = <Play className="w-4 h-4" />

    if (quiz.hasAttempted) {
      buttonText = 'Already Attempted'
      buttonClass = 'bg-gray-400 text-white cursor-not-allowed'
      disabled = true
      icon = <CheckCircle className="w-4 h-4" />
    } else if (quiz.status === 'upcoming') {
      buttonText = 'Upcoming'
      buttonClass = 'bg-amber-100 text-amber-700 cursor-not-allowed'
      disabled = true
      icon = <Clock className="w-4 h-4" />
    } else if (quiz.status === 'completed') {
      buttonText = 'Exam Ended'
      buttonClass = 'bg-gray-400 text-white cursor-not-allowed'
      disabled = true
      icon = <AlertCircle className="w-4 h-4" />
    }

    return (
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-lg hover:border-blue-100 transition-all duration-200 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2 mb-3">
            <div className="min-w-0">
              <h3 className="font-bold text-gray-900 text-base leading-snug truncate" title={quiz.title}>
                {quiz.title}
              </h3>
              <p className="text-xs font-medium text-blue-600 mt-0.5">{quiz.subject}</p>
            </div>
            <div className="flex flex-col items-end gap-1 shrink-0">
              {quiz.isCommonExam && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-700 border border-emerald-200">
                  Common Exam
                </span>
              )}
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${quiz.dbStatus === 'published' ? 'bg-green-100 text-green-800' :
                quiz.dbStatus === 'scheduled' ? 'bg-blue-100 text-blue-800' :
                  quiz.dbStatus === 'draft' ? 'bg-gray-100 text-gray-800' :
                    'bg-yellow-100 text-yellow-800'
                }`}>
                {quiz.dbStatus === 'published' ? 'Live' :
                  quiz.dbStatus === 'scheduled' ? 'Scheduled' :
                    quiz.dbStatus === 'draft' ? 'Draft' :
                      quiz.dbStatus}
              </span>
            </div>
          </div>

          <p className="text-xs text-gray-600 mb-3 line-clamp-2">{quiz.description}</p>

          {/* Class, Batch & Level Badges */}
          <div className="mb-3 p-2.5 bg-gradient-to-r from-slate-50 to-indigo-50/60 rounded-xl border border-slate-200/80 space-y-1.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-gray-500 font-medium">Class:</span>
              <span className="px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-700 font-semibold truncate max-w-[180px]">
                {quiz.classes?.length > 0 ? quiz.classes.join(', ') : (quiz.isCommonExam ? 'All Classes' : '—')}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-gray-500 font-medium">Batch:</span>
              <span className="px-2 py-0.5 rounded-md bg-sky-100 text-sky-700 font-semibold truncate max-w-[180px]">
                {quiz.batches?.length > 0 ? quiz.batches.join(', ') : (quiz.isCommonExam ? 'All Batches' : '—')}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-gray-500 font-medium">Level:</span>
              <span className="px-2 py-0.5 rounded-md bg-purple-100 text-purple-700 font-semibold truncate max-w-[180px]">
                {quiz.levelName ? quiz.levelName : (quiz.isCommonExam ? 'All Levels' : '—')}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-xs text-gray-600 mb-3 bg-gray-50 rounded-lg p-2">
            <div className="flex items-center justify-center space-x-1">
              <BookOpen className="w-3.5 h-3.5 text-blue-500" />
              <span className="font-medium">{quiz.questions} Qs</span>
            </div>
            <div className="flex items-center justify-center space-x-1">
              <Clock className="w-3.5 h-3.5 text-amber-500" />
              <span className="font-medium">{quiz.duration}m</span>
            </div>
            <div className="flex items-center justify-center space-x-1">
              <Award className="w-3.5 h-3.5 text-purple-500" />
              <span className="font-medium">{quiz.totalMarks} marks</span>
            </div>
          </div>

          {/* Fee + Negative Marking */}
          <div className="grid grid-cols-2 gap-2 text-xs mb-3 p-2.5 bg-blue-50/70 rounded-xl border border-blue-100">
            <div>
              <span className="text-gray-500">Fee:</span>
              <p className="font-bold text-blue-700">{quiz.fee > 0 ? `₹${quiz.fee}` : 'Free'}</p>
            </div>
            <div>
              <span className="text-gray-500">Negative:</span>
              <p className="font-bold text-blue-700">{quiz.negativeMarking}x</p>
            </div>
          </div>

          {/* Exam Settings */}
          <div className="text-xs mb-3 p-2.5 bg-gray-50 rounded-xl border border-gray-200/80">
            <div className="flex flex-wrap gap-1.5">
            {quiz.fullscreenRequired && (
              <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full">Fullscreen</span>
            )}
            {quiz.cameraRequired && (
              <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full">Camera</span>
            )}
            {quiz.microphoneRequired && (
              <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded-full">Microphone</span>
            )}
            {quiz.tabSwitchLimit > 0 && (
              <span className="px-2 py-1 bg-orange-100 text-orange-700 rounded-full">
                {quiz.tabSwitchLimit} tab switches
              </span>
            )}
            {(() => {
              // Check if payment model is active (freeAttempts or attemptFee set)
              const hasPaymentModel = (quiz.freeAttempts > 0 || quiz.attemptFee > 0)
              
              if (hasPaymentModel) {
                // Payment model active
                if (quiz.freeAttempts > 0 && quiz.attemptFee > 0) {
                  // Free attempts + paid attempts
                  return (
                    <>
                      <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full font-medium">
                        {quiz.freeAttempts} free attempt{quiz.freeAttempts > 1 ? 's' : ''}
                      </span>
                      <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full font-medium">
                        ₹{quiz.attemptFee}/attempt after
                      </span>
                    </>
                  )
                } else if (quiz.freeAttempts > 0 && !quiz.attemptFee) {
                  // Only free attempts, no more allowed
                  return (
                    <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full font-medium">
                      {quiz.freeAttempts} free attempt{quiz.freeAttempts > 1 ? 's' : ''} only
                    </span>
                  )
                } else if (quiz.attemptFee > 0) {
                  // All attempts are paid
                  return (
                    <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full font-medium">
                      ₹{quiz.attemptFee} per attempt
                    </span>
                  )
                }
              }
              
              // If it's a mock exam or maxAttempts is 999+, show unlimited
              if (quiz.isMock || quiz.maxAttempts >= 999) {
                return (
                  <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full font-medium">
                    Unlimited attempts
                  </span>
                )
              }
              
              // For regular exams with limited attempts, show attempt count
              const usedAttempts = examAttemptCounts[quiz.id] || 0
              const remainingAttempts = quiz.maxAttempts - usedAttempts
              return (
                <>
                  <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full">
                    Max: {quiz.maxAttempts} attempt{quiz.maxAttempts > 1 ? 's' : ''}
                  </span>
                  {usedAttempts > 0 && remainingAttempts > 0 && (
                    <span className="px-2 py-1 bg-amber-100 text-amber-700 rounded-full font-medium">
                      only {remainingAttempts} attempt{remainingAttempts > 1 ? 's' : ''} left
                    </span>
                  )}
                  {remainingAttempts <= 0 && usedAttempts > 0 && (
                    <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full font-medium">
                      No attempts left
                    </span>
                  )}
                </>
              )
            })()}
          </div>
        </div>

        {/* Schedule - Show prominently if scheduled */}
        {(quiz.startTime || quiz.scheduledDate) && (
          <div className="mb-4 p-3 bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg border-2 border-amber-200">
            <div className="flex items-center space-x-2 mb-1">
              <Clock className="w-4 h-4 text-amber-600" />
              <p className="text-xs font-bold text-amber-900">SCHEDULED START TIME</p>
            </div>
            <p className="text-amber-700 font-bold text-sm">
              📅 {new Date(quiz.startTime || quiz.scheduledDate).toLocaleDateString([], {
                weekday: 'short',
                day: '2-digit',
                month: 'short',
                year: 'numeric'
              })}
            </p>
            <p className="text-amber-800 font-bold text-base">
              🕐 {new Date(quiz.startTime || quiz.scheduledDate).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
              })}
            </p>
            {quiz.endTime && (
              <>
                <div className="flex items-center space-x-2 mt-3 mb-1">
                  <Clock className="w-4 h-4 text-red-600" />
                  <p className="text-xs font-bold text-red-900">SCHEDULED END TIME</p>
                </div>
                <p className="text-red-700 font-bold text-sm">
                  📅 {new Date(quiz.endTime).toLocaleDateString([], {
                    weekday: 'short',
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric'
                  })}
                </p>
                <p className="text-red-800 font-bold text-base">
                  🕐 {new Date(quiz.endTime).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: true
                  })}
                </p>
              </>
            )}
          </div>
        )}

        <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 bg-gray-100 rounded-full font-medium">{quiz.category}</span>
          </div>
        </div>
        </div>

        <div>
        <div className="flex space-x-2">
          <button
            onClick={() => { setSelectedQuiz(quiz); setShowModal(true) }}
            className="flex-1 flex items-center justify-center px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
          >
            <Eye className="w-4 h-4 mr-1" />
            Preview
          </button>

          <button
            onClick={() => handleQuizStartClick(quiz)}
            disabled={disabled || attemptingQuiz === quiz.id}
            className={`flex-1 flex items-center justify-center px-3 py-2 rounded-lg transition-colors ${buttonClass} disabled:opacity-60`}
          >
            {attemptingQuiz === quiz.id ? (
              <>
                <Loader className="w-4 h-4 mr-1 animate-spin" />
                Starting...
              </>
            ) : (
              <>
                {icon}
                <span className="ml-1">{buttonText}</span>
              </>
            )}
          </button>
        </div>

        {/* Request Reattempt Button - Show only for attempted quizzes */}
        {userAttempts[quiz.id] && (
          <button
            onClick={() => handleRequestReattempt(quiz)}
            className="w-full mt-2 flex items-center justify-center px-3 py-2 bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-lg hover:from-orange-700 hover:to-red-700 transition-all duration-200 shadow-md hover:shadow-lg"
          >
            <RefreshCw className="w-4 h-4 mr-1" />
            Request Reattempt
          </button>
        )}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Browse Quizzes</h1>
          <p className="text-gray-600 mt-1">Discover and take quizzes from various subjects</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowPurchasedOnly(!showPurchasedOnly)}
            className={`group relative flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium transition-all duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 ${showPurchasedOnly
              ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700'
              : 'bg-white text-gray-700 hover:bg-gray-50 border-2 border-gray-200 hover:border-green-500'
              }`}
          >
            <CheckCircle className={`w-5 h-5 transition-transform duration-300 ${showPurchasedOnly ? 'rotate-0' : 'group-hover:scale-110'}`} />
            <span className="text-sm font-semibold whitespace-nowrap">
              {showPurchasedOnly ? 'Show All Courses' : 'My Purchased Courses'}
            </span>
            {showPurchasedOnly && (
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
              </span>
            )}
          </button>
          <button
            onClick={() => window.location.reload()}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-medium shadow-md hover:shadow-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 transform hover:-translate-y-0.5"
          >
            <RefreshCw className="w-5 h-5" />
            <span className="text-sm font-semibold">Refresh</span>
          </button>
        </div>
      </div>

      {/* 3 Status Filter Tabs: All, Live Exams, Attempted Exams, Past Exams */}
      <div className="flex flex-wrap items-center gap-2 bg-white p-2 rounded-2xl shadow-sm border border-gray-100">
        {[
          { key: 'all', label: 'All Exams', count: tabCounts.all, activeClass: 'bg-gray-900 text-white shadow-sm' },
          { key: 'live', label: 'Live Exams', count: tabCounts.live, activeClass: 'bg-emerald-600 text-white shadow-sm' },
          { key: 'attempted', label: 'Attempted Exams', count: tabCounts.attempted, activeClass: 'bg-blue-600 text-white shadow-sm' },
          { key: 'past', label: 'Past Exams', count: tabCounts.past, activeClass: 'bg-amber-600 text-white shadow-sm' },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => {
              setExamTab(tab.key)
              setCurrentPage(1)
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
              examTab === tab.key
                ? tab.activeClass
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <span>{tab.label}</span>
            <span className={`px-2 py-0.5 rounded-full text-xs ${
              examTab === tab.key ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-700'
            }`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Filters - COMMENTED OUT */}
      {/*
      <div className="bg-white rounded-xl p-6 shadow">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search quizzes..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          <select
            value={difficultyFilter}
            onChange={e => setDifficultyFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Difficulties</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>

          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          >
            <option value="newest">Newest</option>
            <option value="popular">Most Popular</option>
            <option value="rating">Highest Rated</option>
            <option value="difficulty">By Difficulty</option>
          </select>
        </div>

        <div className="mt-4 text-sm text-gray-600">
          Found {filteredAndSortedQuizzes.length} quiz{filteredAndSortedQuizzes.length !== 1 && 'es'}
        </div>
      </div>
      */}



      {/* Error message - Only show for critical errors like session expired */}
      {error && !error.includes('No quizzes available') && !error.includes('Failed to load quizzes') && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
          <div>
            <h3 className="font-semibold text-red-900">Error</h3>
            <p className="text-sm text-red-800 mt-1">{error}</p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader className="w-8 h-8 text-blue-600 animate-spin" />
          <span className="ml-3 text-gray-600">Loading quizzes...</span>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {paginatedQuizzes.map(quiz => (
              <QuizCard key={quiz.id} quiz={quiz} />
            ))}
          </div>

          {filteredAndSortedQuizzes.length > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-gray-200">
              <p className="text-sm text-gray-600">
                Showing <span className="font-semibold">{(safePage - 1) * EXAMS_PER_PAGE + 1}</span>–
                <span className="font-semibold">{Math.min(safePage * EXAMS_PER_PAGE, filteredAndSortedQuizzes.length)}</span> of{' '}
                <span className="font-semibold">{filteredAndSortedQuizzes.length}</span> exams
              </p>
              <div className="flex items-center gap-1.5 flex-wrap justify-center">
                <button
                  onClick={() => {
                    setCurrentPage(p => Math.max(1, p - 1))
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                  disabled={safePage === 1}
                  className="px-3 py-1.5 rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    onClick={() => {
                      setCurrentPage(page)
                      window.scrollTo({ top: 0, behavior: 'smooth' })
                    }}
                    className={`w-9 h-9 rounded-lg text-sm font-semibold transition-colors ${
                      safePage === page
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {page}
                  </button>
                ))}
                <button
                  onClick={() => {
                    setCurrentPage(p => Math.min(totalPages, p + 1))
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                  disabled={safePage === totalPages}
                  className="px-3 py-1.5 rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          )}

          {filteredAndSortedQuizzes.length === 0 && (
            <div className="text-center py-12">
              <BookOpen className="w-16 h-16 text-blue-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-800 mb-2">
                {showPurchasedOnly ? 'No Purchased Courses' : 'No Quiz Available for You'}
              </h3>
              <p className="text-gray-600 mb-6">
                {showPurchasedOnly
                  ? "You haven't purchased any courses yet. Browse available quizzes and purchase to get started."
                  : "We couldn't find any quizzes matching your preferences at the moment."
                }
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                {showPurchasedOnly ? (
                  <button
                    onClick={() => setShowPurchasedOnly(false)}
                    className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                  >
                    Browse All Quizzes
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => window.location.reload()}
                      className="bg-gray-100 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-200 transition-colors font-medium"
                    >
                      Refresh Page
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </>
      )}

      {/* Modal - Quiz Preview */}
      {showModal && selectedQuiz && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">{selectedQuiz.title}</h2>
                <button
                  onClick={() => { setShowModal(false); setSelectedQuiz(null) }}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Description</h3>
                  <p className="text-gray-600">{selectedQuiz.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">Subject</p>
                    <p className="font-semibold text-gray-900">{selectedQuiz.subject}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">Category</p>
                    <p className="font-semibold text-gray-900">{selectedQuiz.category}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">Questions</p>
                    <p className="font-semibold text-gray-900">{selectedQuiz.questions}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">Duration</p>
                    <p className="font-semibold text-gray-900">{selectedQuiz.duration} minutes</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">Total Marks</p>
                    <p className="font-semibold text-gray-900">{selectedQuiz.totalMarks}</p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">Fee</p>
                    <p className="font-semibold text-gray-900">{selectedQuiz.fee > 0 ? `₹${selectedQuiz.fee}` : 'Free'}</p>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Exam Settings</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedQuiz.fullscreenRequired && (
                      <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">Fullscreen Required</span>
                    )}
                    {selectedQuiz.cameraRequired && (
                      <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">Camera Required</span>
                    )}
                    {selectedQuiz.microphoneRequired && (
                      <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm">Microphone Required</span>
                    )}
                    {selectedQuiz.tabSwitchLimit > 0 && (
                      <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm">
                        Tab Switch Limit: {selectedQuiz.tabSwitchLimit}
                      </span>
                    )}
                    <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                      Max Attempts: {selectedQuiz.isMock ? 'Unlimited' : selectedQuiz.maxAttempts}
                    </span>
                    {selectedQuiz.negativeMarking > 0 && (
                      <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm">
                        Negative Marking: {selectedQuiz.negativeMarking}x
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    onClick={() => { setShowModal(false); setSelectedQuiz(null) }}
                    className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => {
                      setShowModal(false);
                      handleQuizStartClick(selectedQuiz);
                    }}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Start Quiz
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quiz Start Modal with Permission Flow */}
      {showStartModal && selectedQuiz && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            {/* Gradient Header */}
            <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 px-6 py-5 text-white flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-white/20">
                    Start Exam
                  </span>
                  {(examDetails?.isCommonExam || selectedQuiz.isCommonExam) && (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-400/25 text-white">
                      Common Exam
                    </span>
                  )}
                  {(examDetails?.isMock || selectedQuiz.isMock) && (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-400/25 text-white">
                      Mock Test
                    </span>
                  )}
                </div>
                <h2 className="text-xl font-bold truncate">{examDetails?.title || selectedQuiz.title}</h2>
                <p className="text-xs text-white/85 mt-0.5">
                  {[
                    examDetails?.category?.name || selectedQuiz.category,
                    examDetails?.subCategory?.name,
                    examDetails?.subject?.name || selectedQuiz.subject,
                    examDetails?.level?.name || selectedQuiz.levelName
                  ].filter(Boolean).join(' • ') || 'General Exam'}
                </p>
              </div>
              <button
                onClick={() => setShowStartModal(false)}
                className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white transition-colors flex-shrink-0"
              >
                ✕
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5">
              {loadingExamDetails ? (
                <div className="flex items-center justify-center py-10 text-gray-500">
                  <Loader className="w-6 h-6 animate-spin text-indigo-600" />
                  <span className="ml-2.5 text-sm">Loading exam details &amp; instructions...</span>
                </div>
              ) : (
                <>
                  {/* Description */}
                  {(examDetails?.description || selectedQuiz.description) && (
                    <p className="text-sm text-gray-600 bg-gray-50 border border-gray-200 rounded-xl p-3.5 whitespace-pre-line">
                      {examDetails?.description || selectedQuiz.description}
                    </p>
                  )}

                  {/* Dynamic Exam Stats Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3 rounded-xl bg-blue-50/70 border border-blue-100">
                      <span className="text-[11px] font-semibold text-gray-500 uppercase">Questions</span>
                      <p className="text-base font-bold text-gray-900 mt-0.5">
                        {examDetails?.questions?.length ?? selectedQuiz.questions ?? 0}
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-100">
                      <span className="text-[11px] font-semibold text-gray-500 uppercase">Duration</span>
                      <p className="text-base font-bold text-gray-900 mt-0.5">
                        {examDetails?.duration ?? selectedQuiz.duration ?? 0} min
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-purple-50/70 border border-purple-100">
                      <span className="text-[11px] font-semibold text-gray-500 uppercase">Total Marks</span>
                      <p className="text-base font-bold text-gray-900 mt-0.5">
                        {examDetails?.totalMarks ?? selectedQuiz.totalMarks ?? 0}
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-100">
                      <span className="text-[11px] font-semibold text-gray-500 uppercase">Pass % / Fee</span>
                      <p className="text-base font-bold text-gray-900 mt-0.5">
                        {examDetails?.passPercentage ?? selectedQuiz.passPercentage ?? 40}% •{' '}
                        {(examDetails?.fee ?? selectedQuiz.fee ?? 0) > 0
                          ? `₹${examDetails?.fee ?? selectedQuiz.fee}`
                          : 'Free'}
                      </p>
                    </div>
                  </div>

                  {/* Dynamic Schedule, Eligibility & Proctoring Badges */}
                  <div className="flex flex-wrap gap-2 text-xs">
                    {Array.isArray(examDetails?.allowedClasses) && examDetails.allowedClasses.length > 0 && (
                      <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-medium">
                        Class: {examDetails.allowedClasses.map((c) => c?.name || c).join(', ')}
                      </span>
                    )}
                    {Array.isArray(examDetails?.batches) && examDetails.batches.length > 0 && (
                      <span className="px-2.5 py-1 rounded-lg bg-cyan-50 text-cyan-700 font-medium">
                        Batch: {examDetails.batches.map((b) => b?.name || b).join(', ')}
                      </span>
                    )}
                    {(examDetails?.fullscreenRequired ?? selectedQuiz.fullscreenRequired) && (
                      <span className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 font-medium">
                        🖥️ Fullscreen Required
                      </span>
                    )}
                    {(examDetails?.cameraRequired ?? selectedQuiz.cameraRequired) && (
                      <span className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 font-medium">
                        📷 Camera Required
                      </span>
                    )}
                    {(examDetails?.microphoneRequired ?? selectedQuiz.microphoneRequired) && (
                      <span className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 font-medium">
                        🎤 Mic Required
                      </span>
                    )}
                    {(examDetails?.negativeMarking ?? selectedQuiz.negativeMarking ?? 0) > 0 && (
                      <span className="px-2.5 py-1 rounded-lg bg-red-50 text-red-700 font-semibold">
                        Negative: -{examDetails?.negativeMarking ?? selectedQuiz.negativeMarking}x
                      </span>
                    )}
                    {(examDetails?.showInstantResult ?? selectedQuiz.showInstantResult) && (
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-medium">
                        ⚡ Instant Result
                      </span>
                    )}
                  </div>

                  {/* Step 1: Agreement */}
                  {permissionStep === 'agreement' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="font-bold text-sm text-gray-900 uppercase tracking-wider">
                          {examDetails?.instructionTemplate?.title || 'Quiz Instructions & Rules'}
                        </h3>
                        <span className="text-xs text-gray-500">
                          Attempts: {(examDetails?.isMock ?? selectedQuiz.isMock) ? 'Unlimited' : (examDetails?.maxAttempts ?? selectedQuiz.maxAttempts ?? 1)}
                        </span>
                      </div>

                      <div className="bg-blue-50/70 border border-blue-100 p-4 rounded-xl space-y-2.5 text-sm text-gray-700">
                        {examDetails?.instructionTemplate?.content ? (
                          <div
                            className="prose prose-sm max-w-none whitespace-pre-line"
                            dangerouslySetInnerHTML={{ __html: examDetails.instructionTemplate.content }}
                          />
                        ) : examDetails?.instructions ? (
                          <div className="whitespace-pre-line">{examDetails.instructions}</div>
                        ) : null}

                        <ul className="space-y-1.5 text-xs text-gray-700 pt-1 border-t border-blue-100/80">
                          <li>• You have <strong>{examDetails?.duration ?? selectedQuiz.duration ?? 0} minutes</strong> to complete this exam.</li>
                          <li>• Passing score required: <strong>{examDetails?.passPercentage ?? selectedQuiz.passPercentage ?? 40}%</strong>.</li>
                          <li>• Maximum attempts allowed: <strong>{(examDetails?.isMock ?? selectedQuiz.isMock) ? 'Unlimited' : (examDetails?.maxAttempts ?? selectedQuiz.maxAttempts ?? 1)}</strong>.</li>
                          {(examDetails?.tabSwitchLimit ?? selectedQuiz.tabSwitchLimit ?? 0) > 0 && (
                            <li>• Tab switching allowed up to <strong>{examDetails?.tabSwitchLimit ?? selectedQuiz.tabSwitchLimit}</strong> time(s).</li>
                          )}
                          {(examDetails?.fullscreenRequired ?? selectedQuiz.fullscreenRequired) && (
                            <li>• Exam must remain in fullscreen mode throughout.</li>
                          )}
                          {(examDetails?.negativeMarking ?? selectedQuiz.negativeMarking ?? 0) > 0 && (
                            <li className="text-red-600 font-medium">
                              • Negative marking applies: {examDetails?.negativeMarking ?? selectedQuiz.negativeMarking}x per wrong answer.
                            </li>
                          )}
                          {(examDetails?.startTime || examDetails?.endTime) && (
                            <li>
                              • Window: {examDetails?.startTime ? new Date(examDetails.startTime).toLocaleString('en-IN') : 'Open'}
                              {' → '}
                              {examDetails?.endTime ? new Date(examDetails.endTime).toLocaleString('en-IN') : 'No End Limit'}
                            </li>
                          )}
                        </ul>
                      </div>

                      <label className="flex items-center gap-3 p-3 rounded-xl border border-gray-200 bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors">
                        <input
                          type="checkbox"
                          checked={agreedToTerms}
                          onChange={(e) => setAgreedToTerms(e.target.checked)}
                          className="w-4 h-4 accent-indigo-600"
                        />
                        <span className="text-xs sm:text-sm font-medium text-gray-800">
                          I have read and agree to all the exam rules and instructions
                        </span>
                      </label>

                      <div className="flex gap-3 pt-1">
                        <button
                          onClick={() => setShowStartModal(false)}
                          className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 text-sm font-semibold rounded-xl hover:bg-gray-50 transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={proceedToQuiz}
                          disabled={!agreedToTerms}
                          className="flex-1 px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-blue-600 text-white text-sm font-semibold rounded-xl hover:from-indigo-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition-all"
                        >
                          I Agree &amp; Start Quiz
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Step 2: Camera/Mic Permissions - COMMENTED OUT */}
              {/* 
              {permissionStep === 'permissions' && (
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg">Camera & Microphone Access</h3>
                  <p className="text-gray-600 text-sm">
                    For quiz monitoring and security purposes, we need access to your camera and microphone.
                  </p>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                          📹
                        </div>
                        <span>Camera Access</span>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-sm ${cameraPermission === 'granted' ? 'bg-green-100 text-green-700' :
                        cameraPermission === 'denied' ? 'bg-red-100 text-red-700' :
                          'bg-gray-100 text-gray-600'
                        }`}>
                        {cameraPermission === 'granted' ? 'Allowed' :
                          cameraPermission === 'denied' ? 'Denied' : 'Pending'}
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                          🎤
                        </div>
                        <span>Microphone Access</span>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-sm ${micPermission === 'granted' ? 'bg-green-100 text-green-700' :
                        micPermission === 'denied' ? 'bg-red-100 text-red-700' :
                          'bg-gray-100 text-gray-600'
                        }`}>
                        {micPermission === 'granted' ? 'Allowed' :
                          micPermission === 'denied' ? 'Denied' : 'Pending'}
                      </div>
                    </div>
                  </div>

                  <div className="flex space-x-3 pt-4">
                    <button
                      onClick={() => setShowStartModal(false)}
                      className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    {cameraPermission === 'granted' && micPermission === 'granted' ? (
                      <button
                        onClick={proceedToQuiz}
                        className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center justify-center"
                      >
                        <Play className="w-4 h-4 mr-2" />
                        Start Quiz
                      </button>
                    ) : (
                      <button
                        onClick={requestPermissions}
                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                      >
                        Grant Permissions
                      </button>
                    )}
                  </div>
                </div>
              )}
              */}

              {/* Step 3: Starting Quiz */}
              {permissionStep === 'starting' && (
                <div className="space-y-4 text-center">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                    <Loader className="w-8 h-8 text-blue-600 animate-spin" />
                  </div>
                  <h3 className="font-semibold text-lg">Starting Quiz...</h3>
                  <p className="text-gray-600">Please wait while we prepare your quiz environment.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Filtered Questions Modal */}
      {showQuestionsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Filtered Questions</h2>
                <p className="text-sm text-gray-600 mt-1">
                  Found {filteredQuestions.length} questions for the selected category, subcategory, and subject
                </p>
              </div>
              <button
                onClick={() => setShowQuestionsModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1">
              {filteredQuestions.length === 0 ? (
                <div className="text-center py-12">
                  <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Questions Found</h3>
                  <p className="text-gray-600">No questions match your filter criteria</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredQuestions.map((question, index) => (
                    <div key={question._id || index} className="bg-gray-50 p-4 rounded-lg border">
                      <div className="flex justify-between items-start mb-3">
                        <h3 className="font-medium text-gray-900">Question {index + 1}</h3>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 text-xs rounded-full ${question.difficulty === 'easy' ? 'bg-green-100 text-green-700' :
                            question.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                              'bg-red-100 text-red-700'
                            }`}>
                            {question.difficulty || 'Medium'}
                          </span>
                          <span className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded-full">
                            {question.type || 'MCQ'}
                          </span>
                        </div>
                      </div>

                      <p className="text-gray-800 mb-3">{question.question || question.text}</p>

                      {question.options && question.options.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-sm font-medium text-gray-700">Options:</p>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {question.options.map((option, optIndex) => (
                              <div
                                key={optIndex}
                                className={`p-2 rounded border text-sm ${option.isCorrect ? 'bg-green-50 border-green-200 text-green-800' :
                                  'bg-white border-gray-200 text-gray-700'
                                  }`}
                              >
                                <span className="font-medium">{String.fromCharCode(65 + optIndex)}.</span> {option.text}
                                {option.isCorrect && <span className="ml-2 text-green-600">✓</span>}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {question.explanation && (
                        <div className="mt-3 p-3 bg-blue-50 rounded border border-blue-200">
                          <p className="text-sm font-medium text-blue-900 mb-1">Explanation:</p>
                          <p className="text-sm text-blue-800">{question.explanation}</p>
                        </div>
                      )}

                      <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
                        <span>Points: {question.points || 1}</span>
                        <span>Category: {question.category?.name || 'N/A'}</span>
                        <span>Subject: {question.subject?.name || 'N/A'}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="p-6 border-t border-gray-200 flex justify-end">
              <button
                onClick={() => setShowQuestionsModal(false)}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Modal with Wallet Option */}
      {showPaymentModal && paymentQuiz && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-white/20 rounded-lg">
                    <CreditCard className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">Purchase Exam</h2>
                    <p className="text-blue-100 text-sm">Complete your payment</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowPaymentModal(false)}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-6 space-y-5">
              {/* Exam Details */}
              <div className="bg-gray-50 rounded-xl p-4">
                <h3 className="font-semibold text-gray-900 mb-2">{paymentQuiz.title}</h3>
                <div className="flex items-center justify-between text-sm text-gray-600">
                  <span>{paymentQuiz.duration} mins • {paymentQuiz.questions} questions</span>
                  <span className="text-lg font-bold text-green-600">₹{paymentQuiz.fee}</span>
                </div>
              </div>

              {/* Wallet Balance */}
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <Wallet className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Wallet Balance</p>
                      <p className="text-xl font-bold text-green-600">₹{walletBalance}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Use Wallet Checkbox */}
              {walletBalance > 0 && (
                <label className="flex items-center space-x-3 p-4 bg-blue-50 border border-blue-200 rounded-xl cursor-pointer hover:bg-blue-100 transition-colors">
                  <input
                    type="checkbox"
                    checked={useWallet}
                    onChange={(e) => setUseWallet(e.target.checked)}
                    className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">Use Wallet Balance</p>
                    <p className="text-sm text-gray-600">
                      Deduct ₹{Math.min(walletBalance, paymentQuiz.fee)} from wallet
                    </p>
                  </div>
                  <CheckCircle className={`w-5 h-5 ${useWallet ? 'text-blue-600' : 'text-gray-300'}`} />
                </label>
              )}

              {/* Payment Breakdown */}
              <div className="border border-gray-200 rounded-xl p-4 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Exam Fee</span>
                  <span className="font-medium">₹{paymentQuiz.fee}</span>
                </div>
                {useWallet && walletBalance > 0 && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>Wallet Discount</span>
                    <span>- ₹{Math.min(walletBalance, paymentQuiz.fee)}</span>
                  </div>
                )}
                <div className="border-t pt-3 flex justify-between">
                  <span className="font-semibold text-gray-900">Amount to Pay</span>
                  <span className="text-xl font-bold text-blue-600">
                    ₹{useWallet ? Math.max(0, paymentQuiz.fee - walletBalance) : paymentQuiz.fee}
                  </span>
                </div>
              </div>

              {/* Pay Button */}
              <button
                onClick={() => handlePayment(paymentQuiz, useWallet)}
                disabled={paymentLoading}
                className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center space-x-2"
              >
                {paymentLoading ? (
                  <>
                    <Loader className="w-5 h-5 animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <CreditCard className="w-5 h-5" />
                    <span>
                      {useWallet && walletBalance >= paymentQuiz.fee
                        ? 'Pay with Wallet'
                        : `Proceed to Pay ₹${useWallet ? Math.max(0, paymentQuiz.fee - walletBalance) : paymentQuiz.fee}`
                      }
                    </span>
                  </>
                )}
              </button>

              <p className="text-xs text-gray-500 text-center">
                Secure payment powered by Razorpay
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Request Reattempt Modal */}
      {showReattemptModal && reattemptQuiz && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 transform animate-scale-in">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <RefreshCw className="w-8 h-8 text-orange-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Request Reattempt</h3>
              <p className="text-gray-600">{reattemptQuiz?.title}</p>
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
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 resize-none text-gray-800 placeholder-gray-400"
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
                  setReattemptQuiz(null);
                }}
                disabled={requestingReattempt}
                className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition font-semibold disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={submitReattemptRequest}
                disabled={!reattemptReason.trim() || requestingReattempt}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-lg hover:from-orange-700 hover:to-red-700 shadow-lg transition font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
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

export default BrowseQuizzes
