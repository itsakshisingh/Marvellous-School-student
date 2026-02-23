// src/pages/TakeQuiz.jsx
import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Clock, Send, AlertCircle, Loader, ArrowLeft, 
  CheckCircle2, Menu, X, ChevronLeft, ChevronRight,
  AlertTriangle, FileText, Calculator as CalcIcon,
  Bookmark, Flag
} from 'lucide-react';
import Calculator from '../components/Calculator';
import AgoraRTC from "agora-rtc-sdk-ng";

const API_BASE_URL = 'https://marv.bhoomi.cloud/api';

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

  // Bookmark and Report states
  const [bookmarkedQuestions, setBookmarkedQuestions] = useState(new Set());
  const [reportedQuestions, setReportedQuestions] = useState(new Set());
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportingQuestion, setReportingQuestion] = useState(null);
  const [showBookmarksModal, setShowBookmarksModal] = useState(false);
  const [examBookmarks, setExamBookmarks] = useState([]);
  const [loadingBookmarks, setLoadingBookmarks] = useState(false);

  // Agora proctoring states
  const [agoraClient, setAgoraClient] = useState(null);
  const [localTracks, setLocalTracks] = useState([]);
  const [joined, setJoined] = useState(false);
  const [isCameraOn, setIsCameraOn] = useState(true);

  // Level-related states
  const [currentLevel, setCurrentLevel] = useState(1)
  const [showLevelCompleteModal, setShowLevelCompleteModal] = useState(false)
  const [questionsPerLevel, setQuestionsPerLevel] = useState(0)
  const [attemptData, setAttemptData] = useState(null)
  const [isMicOn, setIsMicOn] = useState(true);
  
  // Draggable video position - Start in right side blank area
  const [videoPosition, setVideoPosition] = useState({ x: window.innerWidth - 270, y: 100 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isVideoHidden, setIsVideoHidden] = useState(false);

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
                attemptData = existingAttempt;
                isResume = true;
              } else {
                // All attempts are submitted
                alert('❌ You have already submitted this exam. Maximum attempts reached.');
                navigate('/my-results');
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
        }
        
        // Store attempt data and set current level from API
        setAttemptData(attemptData)
        if (attemptData.currentLevel) {
          setCurrentLevel(attemptData.currentLevel)
          console.log('📍 Current Level from API:', attemptData.currentLevel)
        }
        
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
        setQuestions(questionsList);

        // Get exam details
        const examRes = await fetch(`${API_BASE_URL}/exams/details/${examId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (examRes.ok) {
          const examDetails = await examRes.json();
          setExamData(examDetails);
          
          // Calculate questions per level if levels are enabled
          console.log('🔍 Exam Details:', {
            levelsEnabled: examDetails.levelsEnabled,
            totalLevels: examDetails.totalLevels,
            totalQuestions: questionsList.length
          })
          
          // ALWAYS calculate questionsPerLevel if totalLevels exists
          if (examDetails.totalLevels && examDetails.totalLevels > 1) {
            const perLevel = Math.ceil(questionsList.length / examDetails.totalLevels)
            setQuestionsPerLevel(perLevel)
            console.log(`✅ Questions per level calculated: ${perLevel} (Total: ${questionsList.length}, Levels: ${examDetails.totalLevels})`)
          } else {
            console.log('❌ Levels NOT enabled or totalLevels <= 1', {
              levelsEnabled: examDetails.levelsEnabled,
              totalLevels: examDetails.totalLevels
            })
          }
          
          // Calculate time left from endTime
          if (attemptData.endTime) {
            const endTime = new Date(attemptData.endTime).getTime();
            const now = Date.now();
            const remainingSeconds = Math.floor((endTime - now) / 1000);
            const timeToSet = Math.max(0, remainingSeconds);
            
            setTimeLeft(timeToSet);
            setTimerInitialized(true);
          } else {
            const timeToSet = (examDetails.duration || 30) * 60;
            setTimeLeft(timeToSet);
            setTimerInitialized(true);
          }
        } else {
          setTimeLeft(1800); // 30 minutes default
          setTimerInitialized(true);
        }

        // Auto-start Agora proctoring when exam starts
        startAgoraProctoring();

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    initializeExam();

    // Cleanup function to prevent duplicate initialization
    return () => {
      console.log("🧹 Cleaning up exam initialization...");
    };
  }, [examId, token, navigate]);

  // Load existing bookmarks when exam starts
  useEffect(() => {
    const loadExistingBookmarks = async () => {
      if (!examId || !token) return;
      
      try {
        const response = await fetch(`${API_BASE_URL}/exam-attempts/bookmarks/${examId}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          // Handle new API structure: { examId, count, questions: [...] }
          let bookmarks = [];
          if (data.questions && Array.isArray(data.questions)) {
            bookmarks = data.questions;
          } else if (Array.isArray(data)) {
            bookmarks = data;
          }
          
          // Extract question IDs from bookmarks and add to state
          const bookmarkedIds = bookmarks.map(b => b.questionId || b.question?._id).filter(Boolean);
          setBookmarkedQuestions(new Set(bookmarkedIds));
        }
      } catch (err) {
        console.error('Failed to load existing bookmarks:', err);
      }
    };

    loadExistingBookmarks();
  }, [examId, token]);

  // Countdown timer - starts once when timer is initialized
  useEffect(() => {
    if (!timerInitialized || timeLeft === null || timeLeft <= 0) {
      return;
    }
    const timerId = setInterval(() => {
      setTimeLeft(prev => {
        if (prev === null || prev <= 0) {
          clearInterval(timerId);
          return 0;
        }
        const newTime = prev - 1;
        if (newTime % 10 === 0) {
        }
        return newTime;
      });
    }, 1000);

    // Cleanup only on unmount
    return () => {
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
  const saveAnswerToBackend = async (questionId, answer, includeReport = false, reportReasonText = '') => {
    setSaving(true);
    try {
      // Calculate time taken for this question (in seconds)
      const timeTaken = Math.floor((Date.now() - questionStartTime) / 1000);

      const payload = {
        examId,
        questionId,
        answer,
        timeTaken,
        // Don't send isBookmarked - use separate bookmark API
        // isBookmarked: bookmarkedQuestions.has(questionId),
        isReported: includeReport || reportedQuestions.has(questionId)
      };

      // Add report reason if reporting
      if (includeReport && reportReasonText) {
        payload.reportReason = reportReasonText;
      }

      const response = await fetch(`${API_BASE_URL}/exam-attempts/save-answer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        // Check if response is JSON or HTML
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          const errorData = await response.json();
          console.error('Failed to save answer:', errorData);
        } else {
          // HTML error page returned
          const errorText = await response.text();
          console.error('Failed to save answer (HTML error):', response.status, errorText.substring(0, 200));
        }
      } else {
        console.log('Answer saved successfully');
      }
    } catch (err) {
      console.error('Failed to save answer:', err);
    } finally {
      setSaving(false);
    }
  };

  // Toggle bookmark for current question
  const handleToggleBookmark = async (questionId) => {
    const isCurrentlyBookmarked = bookmarkedQuestions.has(questionId);
    
    try {
      if (!isCurrentlyBookmarked) {
        // Add bookmark using POST /bookmarks/add API
        setBookmarkedQuestions(prev => new Set([...prev, questionId]));
        
        const response = await fetch(`${API_BASE_URL}/bookmarks/add`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            questionId,
            examId
          })
        });

        if (!response.ok) {
          const errorData = await response.json();
          
          // If already bookmarked, call remove API instead
          if (errorData.message === 'Exam already bookmarked' || errorData.message?.includes('already bookmarked')) {
            console.log('Already bookmarked, removing...');
            // Call remove API
            const removeResponse = await fetch(`${API_BASE_URL}/bookmarks/remove`, {
              method: 'DELETE',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
              },
              body: JSON.stringify({
                examId,
                questionId
              })
            });

            if (removeResponse.ok) {
              // Successfully removed, update state to unbookmarked
              setBookmarkedQuestions(prev => {
                const newSet = new Set(prev);
                newSet.delete(questionId);
                return newSet;
              });
            } else {
              // Failed to remove, revert
              setBookmarkedQuestions(prev => {
                const newSet = new Set(prev);
                newSet.delete(questionId);
                return newSet;
              });
            }
          } else {
            // Other error, revert
            setBookmarkedQuestions(prev => {
              const newSet = new Set(prev);
              newSet.delete(questionId);
              return newSet;
            });
            console.error('Failed to add bookmark:', errorData);
          }
        }
      } else {
        // Remove bookmark using DELETE /bookmarks/remove API
        setBookmarkedQuestions(prev => {
          const newSet = new Set(prev);
          newSet.delete(questionId);
          return newSet;
        });
        
        const response = await fetch(`${API_BASE_URL}/bookmarks/remove`, {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            examId,
            questionId
          })
        });

        if (!response.ok) {
          // Revert if failed
          setBookmarkedQuestions(prev => new Set([...prev, questionId]));
          console.error('Failed to remove bookmark');
        }
      }
    } catch (err) {
      console.error('Failed to toggle bookmark:', err);
      // Revert on error
      if (!isCurrentlyBookmarked) {
        setBookmarkedQuestions(prev => {
          const newSet = new Set(prev);
          newSet.delete(questionId);
          return newSet;
        });
      } else {
        setBookmarkedQuestions(prev => new Set([...prev, questionId]));
      }
    }
  };

  // Fetch bookmarks for current exam
  const handleViewBookmarks = async () => {
    setLoadingBookmarks(true);
    setShowBookmarksModal(true);
    
    try {
      const response = await fetch(`${API_BASE_URL}/exam-attempts/bookmarks/${examId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        // Handle new API response structure: { examId, count, questions: [...] }
        if (data.questions && Array.isArray(data.questions)) {
          setExamBookmarks(data.questions);
        } else if (Array.isArray(data)) {
          setExamBookmarks(data);
        } else {
          setExamBookmarks([]);
        }
      } else {
        console.error('Failed to fetch bookmarks');
        setExamBookmarks([]);
      }
    } catch (err) {
      console.error('Failed to fetch bookmarks:', err);
      setExamBookmarks([]);
    } finally {
      setLoadingBookmarks(false);
    }
  };

  // Jump to bookmarked question
  const handleJumpToBookmark = (questionId) => {
    const questionIndex = questions.findIndex(q => q._id === questionId);
    if (questionIndex !== -1) {
      setCurrentIndex(questionIndex);
      setShowBookmarksModal(false);
    }
  };

  // Open report modal
  const handleOpenReportModal = (questionId) => {
    setReportingQuestion(questionId);
    setReportReason('');
    setShowReportModal(true);
  };

  // Submit report
  const handleSubmitReport = async () => {
    if (!reportReason.trim()) {
      alert('Please provide a reason for reporting');
      return;
    }

    try {
      const currentAnswer = answers[reportingQuestion];

      // Save answer with report using the save-answer API
      await saveAnswerToBackend(reportingQuestion, currentAnswer || '', true, reportReason);

      setReportedQuestions(prev => new Set([...prev, reportingQuestion]));
      setShowReportModal(false);
      setReportReason('');
      alert('✅ Question reported successfully! The teacher will review your report.');
    } catch (err) {
      console.error('Failed to report question:', err);
      alert('❌ Failed to report question');
    }
  };

  // Start Agora proctoring
  const startAgoraProctoring = async () => {
    try {
      // Prevent duplicate initialization
      if (joined || agoraClient) {
        console.log("⚠️ Agora already initialized, skipping...");
        return;
      }

      // Check if Agora App ID is configured
      const agoraAppId = import.meta.env.VITE_AGORA_APP_ID;
      console.log("🔍 Agora App ID:", agoraAppId ? "Configured" : "Missing");
      
      if (!agoraAppId || agoraAppId === 'your_actual_agora_app_id') {
        console.warn("⚠️ Agora App ID not configured. Skipping proctoring.");
        return; // Skip proctoring silently if not configured
      }

      const channelName = `exam_${examId}`;
      console.log("📺 Channel Name:", channelName);
      
      // 1️⃣ START SESSION - Register student for live monitoring
      try {
        console.log("📡 Calling /proctor/start...");
        const startSessionRes = await fetch(`${API_BASE_URL}/proctor/start`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            examId,
            channelName,
          }),
        });
        
        if (startSessionRes.ok) {
          console.log("✅ Proctoring session started");
        } else {
          console.warn("⚠️ Failed to start proctoring session");
        }
      } catch (err) {
        console.error("Failed to start proctoring session:", err);
      }
      
      // Get token from your backend
      console.log("📡 Calling /proctor/agora-token...");
      const res = await fetch(`${API_BASE_URL}/proctor/agora-token`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          channelName,
          uid: 0,
        }),
      });
      
      if (!res.ok) {
        const errorText = await res.text();
        console.error("❌ Failed to get Agora token:", errorText);
        throw new Error("Failed to get Agora token from backend");
      }
      
      const data = await res.json();
      console.log("✅ Got Agora token:", data);
      
      const client = AgoraRTC.createClient({
        mode: "rtc",
        codec: "vp8",
      });
      console.log("✅ Agora client created");
      
      console.log("🔌 Joining Agora channel...");
      await client.join(
        agoraAppId,
        data.channelName,
        data.token,
        null
      );
      console.log("✅ Joined Agora channel");
      
      console.log("🎤 Creating microphone track...");
      const microphoneTrack = await AgoraRTC.createMicrophoneAudioTrack({
        encoderConfig: "music_standard",
      });
      console.log("✅ Microphone track created");
      
      console.log("📹 Creating camera track...");
      const cameraTrack = await AgoraRTC.createCameraVideoTrack({
        encoderConfig: "720p_3",
      });
      console.log("✅ Camera track created");
      
      console.log("📤 Publishing tracks...");
      await client.publish([microphoneTrack, cameraTrack]);
      console.log("✅ Tracks published");
      
      // Set state first so the video container renders
      setAgoraClient(client);
      setLocalTracks([microphoneTrack, cameraTrack]);
      setJoined(true);
      
      // Wait for DOM to update, then play video
      console.log("🎬 Waiting for video container to render...");
      setTimeout(() => {
        console.log("🎬 Playing video in local-video div...");
        const videoElement = document.getElementById("local-video");
        if (videoElement) {
          console.log("✅ Found local-video element");
          // Clear any existing video content first
          videoElement.innerHTML = '';
          cameraTrack.play("local-video");
          console.log("✅ Video playing");
        } else {
          console.error("❌ local-video element not found!");
        }
      }, 500); // Wait 500ms for React to render the component
      
      console.log("✅✅✅ Agora proctoring started successfully!");
     } catch (error) {
      console.error("❌❌❌ Agora start error:", error);
      console.error("Error name:", error.name);
      console.error("Error code:", error.code);
      console.error("Error message:", error.message);
      
      // Better error messages
      if (error.name === 'NotAllowedError' || error.code === 'PERMISSION_DENIED') {
        alert("⚠️ Camera/Mic permission denied!\n\n" +
              "Please:\n" +
              "1. Click the camera icon 🎥 in address bar\n" +
              "2. Select 'Allow'\n" +
              "3. Refresh the page");
      } else if (error.name === 'NotFoundError') {
        alert("⚠️ Camera/Mic not found!\n\nPlease check if your camera and microphone are connected.");
      } else if (error.message.includes("token") || error.message.includes("GATEWAY")) {
        console.warn("⚠️ Agora configuration error. Check App ID and backend token.");
      } else {
        alert("⚠️ Camera/Mic start failed!\n\nError: " + error.message + "\n\nCheck browser console for details.");
      }
    }
  };

  // Stop Agora proctoring
  const stopAgora = async () => {
    // 2️⃣ END SESSION - Stop proctoring session on backend
    try {
      const endSessionRes = await fetch(`${API_BASE_URL}/proctor/end`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          examId,
        }),
      });
      
      if (endSessionRes.ok) {
        console.log("✅ Proctoring session ended");
      } else {
        console.warn("⚠️ Failed to end proctoring session");
      }
    } catch (err) {
      console.error("Failed to end proctoring session:", err);
    }
    
    // Stop and close local tracks
    localTracks.forEach(track => track.stop());
    localTracks.forEach(track => track.close());
    
    // Leave Agora channel
    if (agoraClient) {
      await agoraClient.leave();
    }
  };

  // Toggle camera on/off
  const toggleCamera = async () => {
    if (localTracks.length > 0) {
      const cameraTrack = localTracks.find(track => track.trackMediaType === 'video');
      if (cameraTrack) {
        if (isCameraOn) {
          await cameraTrack.setEnabled(false);
          setIsCameraOn(false);
          console.log("📹 Camera turned OFF");
        } else {
          await cameraTrack.setEnabled(true);
          setIsCameraOn(true);
          console.log("📹 Camera turned ON");
        }
      }
    }
  };

  // Toggle microphone on/off
  const toggleMic = async () => {
    if (localTracks.length > 0) {
      const micTrack = localTracks.find(track => track.trackMediaType === 'audio');
      if (micTrack) {
        if (isMicOn) {
          await micTrack.setEnabled(false);
          setIsMicOn(false);
          console.log("🎤 Microphone turned OFF");
        } else {
          await micTrack.setEnabled(true);
          setIsMicOn(true);
          console.log("🎤 Microphone turned ON");
        }
      }
    }
  };

  // Drag functionality for video window
  const handleMouseDown = (e) => {
    setIsDragging(true);
    const rect = e.currentTarget.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    });
  };

  const handleMouseMove = (e) => {
    if (isDragging) {
      const newX = e.clientX - dragOffset.x;
      const newY = e.clientY - dragOffset.y;
      
      // Better screen bounds - avoid overlapping with UI elements
      const videoWidth = 250;
      const videoHeight = 220;
      const maxX = window.innerWidth - videoWidth - 10;
      const maxY = window.innerHeight - videoHeight - 10;
      
      setVideoPosition({
        x: Math.max(10, Math.min(newX, maxX)),
        y: Math.max(10, Math.min(newY, maxY))
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Add global mouse event listeners
  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, dragOffset]);

  // Toggle video visibility
  const toggleVideoVisibility = () => {
    setIsVideoHidden(!isVideoHidden);
    
    // If showing video again, re-play the camera track
    if (isVideoHidden && localTracks.length > 0) {
      setTimeout(() => {
        const cameraTrack = localTracks.find(track => track.trackMediaType === 'video');
        if (cameraTrack) {
          console.log("🎬 Re-playing video after unhide...");
          const videoElement = document.getElementById("local-video");
          if (videoElement) {
            videoElement.innerHTML = ''; // Clear any existing content
            cameraTrack.play("local-video");
            console.log("✅ Video re-played successfully");
          }
        }
      }, 100); // Small delay to ensure DOM is updated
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
      // Stop Agora proctoring before submitting
      await stopAgora();

      const res = await fetch(`${API_BASE_URL}/exam-attempts/submit/${examId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      const result = await res.json();

      if (!res.ok) throw new Error(result.message || "Submission failed");
      
      console.log('📊 Submit Response:', result)
      
      // Get the attempt ID from the result
      const attemptId = result.attemptId || result._id || result.data?._id || result.data?.attemptId;
      
      console.log('🎯 Attempt ID for redirect:', attemptId)
      
      // Show success message
      alert('✅ Exam submitted successfully!');

      // ALWAYS redirect to analysis page - it will fetch the latest attempt
      console.log('✅ Redirecting to exam analysis')
      if (attemptId) {
        navigate(`/exam-analysis/${attemptId}`);
      } else {
        // Even without attemptId, go to analysis page - it will find the latest attempt
        navigate(`/exam-analysis/latest`);
      }

    } catch (err) {
      alert("❌ Error: " + err.message);
      setSubmitting(false);
    }
  }, [submitting, examId, token, navigate, examData, localTracks, agoraClient]);

  // Auto-submit when time runs out
  useEffect(() => {
    if (timeLeft === 0 && !submitting) {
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
      const nextIndex = currentIndex + 1
      
      // Check if moving to next level
      if (examData?.levelsEnabled && examData?.totalLevels > 1 && questionsPerLevel > 0) {
        const currentQuestionLevel = Math.floor(currentIndex / questionsPerLevel) + 1
        const nextQuestionLevel = Math.floor(nextIndex / questionsPerLevel) + 1
        
        // If moving to next level
        if (nextQuestionLevel > currentQuestionLevel) {
          const currentLevelStart = (currentQuestionLevel - 1) * questionsPerLevel
          const currentLevelEnd = currentQuestionLevel * questionsPerLevel
          const currentLevelQuestions = questions.slice(currentLevelStart, currentLevelEnd)
          
          // Check if all questions in current level are answered
          const allAnswered = currentLevelQuestions.every(q => answers[q._id])
          
          if (!allAnswered) {
            alert(`⚠️ Please complete all questions in Level ${currentQuestionLevel} before moving to Level ${nextQuestionLevel}`)
            return
          }
          
          // Update current level on backend
          updateCurrentLevelOnBackend(nextQuestionLevel)
          
          // Level completed, show modal
          setCurrentLevel(nextQuestionLevel)
          setShowLevelCompleteModal(true)
          // Move to next question after modal closes
          setTimeout(() => {
            setCurrentIndex(nextIndex)
            setShowLevelCompleteModal(false)
          }, 3000)
          return
        }
      }
      
      setCurrentIndex(nextIndex);
    }
  };
  
  // Update current level on backend
  const updateCurrentLevelOnBackend = async (newLevel) => {
    try {
      const response = await fetch(`${API_BASE_URL}/exam-attempts/update-level`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          examId,
          currentLevel: newLevel
        })
      })
      
      if (response.ok) {
        console.log(`✅ Level updated to ${newLevel} on backend`)
      } else {
        console.error('Failed to update level on backend')
      }
    } catch (err) {
      console.error('Error updating level:', err)
    }
  }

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
                <div className="flex items-center gap-3 mt-1">
                  <p className="text-sm text-gray-600 font-medium">
                    📚 {examData?.subject?.name || examData?.category?.name || 'Exam'}
                  </p>
                  {examData?.levelsEnabled && examData?.totalLevels > 1 && (
                    <span className="px-3 py-1 bg-gradient-to-r from-purple-500 to-indigo-500 text-white text-xs font-bold rounded-full shadow-md">
                      Level {currentLevel} of {examData.totalLevels}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* View Bookmarks Button */}
              <button
                onClick={handleViewBookmarks}
                className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all shadow-sm bg-yellow-100 text-yellow-700 border-2 border-yellow-400 hover:bg-yellow-200 hover:shadow-md"
                title="View Bookmarked Questions"
              >
                <Bookmark className="w-5 h-5 fill-yellow-600" />
                <span className="hidden sm:inline text-sm font-semibold">
                  Bookmarks ({bookmarkedQuestions.size})
                </span>
                <span className="sm:hidden text-sm font-semibold">
                  {bookmarkedQuestions.size}
                </span>
              </button>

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
              
              <div className="space-y-4 max-h-[60vh] overflow-y-auto mb-4 p-1">
                {console.log('🎯 Sidebar Render Check:', { 
                  levelsEnabled: examData?.levelsEnabled, 
                  totalLevels: examData?.totalLevels,
                  questionsPerLevel,
                  currentLevel,
                  condition: examData?.levelsEnabled && examData?.totalLevels > 1
                })}
                {examData?.levelsEnabled && examData?.totalLevels > 1 ? (
                  // Level-wise grouping
                  <>
                    {console.log('✅ Showing levels:', { levelsEnabled: examData.levelsEnabled, totalLevels: examData.totalLevels, questionsPerLevel, currentLevel })}
                    {Array.from({ length: examData.totalLevels }, (_, levelIdx) => {
                      const levelNum = levelIdx + 1
                      const startIdx = levelIdx * questionsPerLevel
                      const endIdx = Math.min(startIdx + questionsPerLevel, questions.length)
                      const levelQuestions = questions.slice(startIdx, endIdx)
                      
                      // Check if this level is unlocked (based on currentLevel from API)
                      const isLevelUnlocked = levelNum <= currentLevel
                      
                      return (
                        <div key={levelNum} className="mb-4">
                          <div className={`text-xs font-bold mb-2 px-2 py-1 rounded flex items-center justify-between ${
                            isLevelUnlocked 
                              ? levelNum === currentLevel
                                ? 'bg-gradient-to-r from-purple-500 to-indigo-500 text-white'
                                : 'bg-purple-100 text-purple-700'
                              : 'bg-gray-100 text-gray-400'
                          }`}>
                            <span>Level {levelNum}</span>
                            {!isLevelUnlocked && (
                              <span className="text-xs">🔒</span>
                            )}
                            {levelNum === currentLevel && (
                              <span className="text-xs animate-pulse">● Active</span>
                            )}
                          </div>
                          <div className="grid grid-cols-5 gap-2">
                            {levelQuestions.map((q, idx) => {
                              const globalIdx = startIdx + idx
                              const isAnswered = answers[q._id]
                              const isCurrent = globalIdx === currentIndex
                              const isDisabled = !isLevelUnlocked
                              
                              return (
                                <button
                                  key={q._id}
                                  onClick={() => !isDisabled && setCurrentIndex(globalIdx)}
                                  disabled={isDisabled}
                                  className={`w-10 h-10 rounded-lg font-bold text-sm transition-all transform hover:scale-110 shadow-sm ${
                                    isDisabled
                                      ? 'bg-gray-200 text-gray-400 cursor-not-allowed opacity-50'
                                      : isCurrent 
                                      ? 'ring-2 ring-blue-500 ring-offset-2 bg-blue-600 text-white' 
                                      : isAnswered 
                                      ? 'bg-gradient-to-br from-green-500 to-green-600 text-white shadow-md hover:shadow-lg' 
                                      : 'bg-white text-gray-900 hover:bg-gray-50 border-2 border-gray-400'
                                  }`}
                                >
                                  {globalIdx + 1}
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      )
                    })}
                  </>
                ) : (
                  // No levels - show all questions
                  <>
                    {console.log('❌ No levels - showing all questions:', { 
                      levelsEnabled: examData?.levelsEnabled, 
                      totalLevels: examData?.totalLevels,
                      questionsPerLevel,
                      reason: !examData?.levelsEnabled ? 'levelsEnabled is false' : 'questionsPerLevel is 0'
                    })}
                    <div className="grid grid-cols-5 gap-2">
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
                                : isAnswered 
                                ? 'bg-gradient-to-br from-green-500 to-green-600 text-white shadow-md hover:shadow-lg' 
                                : 'bg-white text-gray-900 hover:bg-gray-50 border-2 border-gray-400'
                            }`}
                          >
                            {idx + 1}
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}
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
              {/* Question Metadata - Type, Difficulty, Time, Marks */}
              <div className="flex flex-wrap items-center gap-3 mb-6">
                {/* Question Type Badge */}
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                  currentQuestion?.type === 'descriptive' 
                    ? 'bg-purple-100 text-purple-700' 
                    : currentQuestion?.type === 'numerical'
                    ? 'bg-green-100 text-green-700'
                    : currentQuestion?.type === 'fill_blank'
                    ? 'bg-yellow-100 text-yellow-700'
                    : currentQuestion?.type === 'true_false'
                    ? 'bg-pink-100 text-pink-700'
                    : 'bg-blue-100 text-blue-700'
                }`}>
                  {currentQuestion?.type === 'descriptive' && '📝 Short Answer'}
                  {currentQuestion?.type === 'numerical' && '🔢 Numerical'}
                  {currentQuestion?.type === 'fill_blank' && '📋 Fill in the Blank'}
                  {currentQuestion?.type === 'true_false' && '✓✗ True/False'}
                  {currentQuestion?.type === 'mcq_single' && '⚪ Single Choice'}
                  {currentQuestion?.type === 'mcq_multi' && '☑ Multiple Choice'}
                </span>

                {/* Difficulty Badge */}
                {currentQuestion?.difficulty && (
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                    currentQuestion.difficulty === 'easy' 
                      ? 'bg-green-100 text-green-700' 
                      : currentQuestion.difficulty === 'medium'
                      ? 'bg-yellow-100 text-yellow-700'
                      : currentQuestion.difficulty === 'hard'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-gray-100 text-gray-700'
                  }`}>
                    {currentQuestion.difficulty === 'easy' && '🟢 Easy'}
                    {currentQuestion.difficulty === 'medium' && '🟡 Medium'}
                    {currentQuestion.difficulty === 'hard' && '🔴 Hard'}
                    {!['easy', 'medium', 'hard'].includes(currentQuestion.difficulty) && `📊 ${currentQuestion.difficulty}`}
                  </span>
                )}

                {/* Time Limit Badge */}
                {currentQuestion?.timeLimit && (
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">
                    ⏱️ {currentQuestion.timeLimit}s
                  </span>
                )}

                {/* Marks Badge */}
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700 ml-auto">
                  ⭐ {currentQuestion?.marks || 1} {currentQuestion?.marks === 1 ? 'Mark' : 'Marks'}
                </span>
              </div>

              <div className="mb-6">
                <h2 className="text-2xl font-semibold text-gray-800 leading-relaxed">
                  {currentQuestion?.questionText || currentQuestion?.text || currentQuestion?.question}
                </h2>
              </div>

              {/* Bookmark and Report Buttons */}
              <div className="flex items-center gap-3 mb-8 pb-6 border-b border-gray-200">
                <button
                  onClick={() => handleToggleBookmark(currentQuestion._id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                    bookmarkedQuestions.has(currentQuestion._id)
                      ? 'bg-yellow-100 text-yellow-700 border-2 border-yellow-400 shadow-md'
                      : 'bg-gray-100 text-gray-600 border-2 border-gray-300 hover:bg-yellow-50 hover:border-yellow-300'
                  }`}
                  title={bookmarkedQuestions.has(currentQuestion._id) ? 'Remove Bookmark' : 'Bookmark Question'}
                >
                  <Bookmark 
                    className={`w-5 h-5 ${bookmarkedQuestions.has(currentQuestion._id) ? 'fill-yellow-600' : ''}`} 
                  />
                  <span className="text-sm font-semibold">
                    {bookmarkedQuestions.has(currentQuestion._id) ? 'Bookmarked' : 'Bookmark'}
                  </span>
                </button>

                <button
                  onClick={() => handleOpenReportModal(currentQuestion._id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                    reportedQuestions.has(currentQuestion._id)
                      ? 'bg-red-100 text-red-700 border-2 border-red-400 shadow-md cursor-not-allowed'
                      : 'bg-gray-100 text-gray-600 border-2 border-gray-300 hover:bg-red-50 hover:border-red-300'
                  }`}
                  disabled={reportedQuestions.has(currentQuestion._id)}
                  title={reportedQuestions.has(currentQuestion._id) ? 'Already Reported' : 'Report Issue'}
                >
                  <Flag 
                    className={`w-5 h-5 ${reportedQuestions.has(currentQuestion._id) ? 'fill-red-600' : ''}`} 
                  />
                  <span className="text-sm font-semibold">
                    {reportedQuestions.has(currentQuestion._id) ? 'Reported' : 'Report Issue'}
                  </span>
                </button>
              </div>

              {/* MCQ Single/Multi Options */}
              {(currentQuestion?.type === 'mcq_single' || currentQuestion?.type === 'mcq_multi') && currentQuestion?.options && currentQuestion.options.length > 0 && (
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

              {/* True/False Options */}
              {currentQuestion?.type === 'true_false' && (
                <div className="space-y-3">
                  {(currentQuestion?.options && currentQuestion.options.length > 0 ? currentQuestion.options : [{ text: 'True' }, { text: 'False' }]).map((option, idx) => {
                    const optionText = option.text || option;
                    const isSelected = selectedAnswer === optionText;
                    
                    return (
                      <button
                        key={idx}
                        onClick={() => handleSelectAnswer(currentQuestion._id, optionText)}
                        className={`w-full text-left p-5 rounded-xl border-2 transition-all transform hover:scale-[1.02] ${
                          isSelected
                            ? 'border-green-500 bg-gradient-to-r from-green-50 to-emerald-50 shadow-lg'
                            : 'border-gray-200 hover:border-green-200 hover:bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold transition-all ${
                            isSelected 
                              ? 'bg-gradient-to-br from-green-600 to-emerald-600 text-white shadow-md' 
                              : 'bg-gray-100 text-gray-600 border-2 border-gray-300'
                          }`}>
                            {optionText === 'True' || optionText === 'true' ? '✓' : '✗'}
                          </div>
                          <span className={`flex-1 text-lg ${isSelected ? 'font-medium text-green-900' : 'text-gray-700'}`}>
                            {optionText}
                          </span>
                          {isSelected && (
                            <CheckCircle2 className="w-6 h-6 text-green-600" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Fill in the Blank with Options */}
              {currentQuestion?.type === 'fill_blank' && currentQuestion?.options && currentQuestion.options.length > 0 && (
                <div className="space-y-4">
                  <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-4">
                    <p className="text-sm text-yellow-800 font-medium mb-3">
                      💡 Select the correct option to fill in the blank
                    </p>
                  </div>
                  <div className="space-y-3">
                    {currentQuestion.options.map((option, idx) => {
                      const optionText = option.text || option;
                      const isSelected = selectedAnswer === optionText;
                      
                      return (
                        <button
                          key={idx}
                          onClick={() => handleSelectAnswer(currentQuestion._id, optionText)}
                          className={`w-full text-left p-5 rounded-xl border-2 transition-all transform hover:scale-[1.02] ${
                            isSelected
                              ? 'border-yellow-500 bg-gradient-to-r from-yellow-50 to-amber-50 shadow-lg'
                              : 'border-gray-200 hover:border-yellow-200 hover:bg-gray-50'
                          }`}
                        >
                          <div className="flex items-center gap-4">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                              isSelected 
                                ? 'bg-gradient-to-br from-yellow-600 to-amber-600 text-white shadow-md' 
                                : 'bg-gray-100 text-gray-600 border-2 border-gray-300'
                            }`}>
                              {String.fromCharCode(65 + idx)}
                            </div>
                            <span className={`flex-1 text-lg ${isSelected ? 'font-medium text-yellow-900' : 'text-gray-700'}`}>
                              {optionText}
                            </span>
                            {isSelected && (
                              <CheckCircle2 className="w-6 h-6 text-yellow-600" />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Descriptive (Short Answer) */}
              {currentQuestion?.type === 'descriptive' && (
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

              {/* Numerical Answer */}
              {currentQuestion?.type === 'numerical' && (
                <div className="space-y-4">
                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Your Answer:
                    </label>
                    <input
                      type="number"
                      value={selectedAnswer || ''}
                      onChange={(e) => handleSelectAnswer(currentQuestion._id, e.target.value)}
                      placeholder="Enter numerical answer..."
                      className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 text-gray-800 placeholder-gray-400 text-lg font-mono"
                    />
                    {selectedAnswer && (
                      <div className="flex items-center gap-2 mt-2 text-sm text-green-600 font-medium">
                        <CheckCircle2 className="w-4 h-4" />
                        Answer saved
                      </div>
                    )}
                  </div>
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <p className="text-sm text-blue-800">
                      💡 <strong>Tip:</strong> Enter only the numerical value. Do not include units unless specified.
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

      {/* Level Complete Modal */}
      {showLevelCompleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl shadow-2xl max-w-md w-full p-8 transform animate-bounce border-4 border-green-500">
            <div className="text-center">
              <div className="mb-6">
                <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <CheckCircle2 className="w-12 h-12 text-white" />
                </div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">
                  Level {currentLevel - 1} Completed! 🎉
                </h2>
                <p className="text-gray-600 text-lg">
                  Great job! Moving to Level {currentLevel}
                </p>
              </div>
              <div className="bg-white rounded-lg p-4 shadow-inner">
                <div className="flex items-center justify-center space-x-2">
                  <Loader className="w-5 h-5 animate-spin text-green-600" />
                  <span className="text-gray-700 font-medium">Loading next level...</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Report Question Modal */}
      {showReportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 transform animate-scale-in">
            <div className="text-center mb-6">
              <Flag className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Report Question Issue</h3>
              <p className="text-gray-600">
                Help us improve by reporting any issues with this question.
              </p>
            </div>
            
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                What's wrong with this question? <span className="text-red-500">*</span>
              </label>
              <textarea
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                placeholder="E.g., The mathematical formula has a typo, unclear wording, wrong options..."
                rows={4}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 resize-none text-gray-800 placeholder-gray-400"
              />
              <p className="text-xs text-gray-500 mt-2">
                Your report will be reviewed by the teacher/admin.
              </p>
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowReportModal(false);
                  setReportReason('');
                }}
                className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitReport}
                disabled={!reportReason.trim()}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-lg hover:from-red-700 hover:to-red-800 shadow-lg transition font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Submit Report
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bookmarks Modal */}
      {showBookmarksModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[80vh] overflow-hidden transform animate-scale-in">
            <div className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Bookmark className="w-6 h-6 fill-white" />
                <h3 className="text-xl font-bold">Bookmarked Questions</h3>
              </div>
              <button
                onClick={() => setShowBookmarksModal(false)}
                className="p-1 hover:bg-white/20 rounded-lg transition"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto max-h-[calc(80vh-80px)]">
              {loadingBookmarks ? (
                <div className="text-center py-12">
                  <Loader className="w-12 h-12 animate-spin text-yellow-600 mx-auto mb-4" />
                  <p className="text-gray-600 font-medium">Loading bookmarks...</p>
                </div>
              ) : examBookmarks.length === 0 ? (
                <div className="text-center py-12">
                  <Bookmark className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h4 className="text-xl font-semibold text-gray-800 mb-2">No Bookmarks Yet</h4>
                  <p className="text-gray-600">
                    Bookmark questions during the exam to review them later
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {examBookmarks.map((bookmark, index) => {
                    // Safety check for bookmark structure
                    // New API structure: { questionId, questionText, type, options, timeLimit, savedAnswer }
                    if (!bookmark) {
                      return null;
                    }
                    
                    const questionId = bookmark.questionId;
                    const questionIndex = questions.findIndex(q => q._id === questionId);
                    const isAnswered = answers[questionId];
                    
                    return (
                      <div
                        key={questionId || index}
                        className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-5 border-2 border-yellow-200 hover:shadow-lg transition-shadow"
                      >
                        <div className="flex items-start justify-between gap-4 mb-3">
                          <div className="flex items-center gap-3">
                            <span className="px-3 py-1 bg-yellow-500 text-white rounded-full text-sm font-bold">
                              Q{questionIndex !== -1 ? questionIndex + 1 : '?'}
                            </span>
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              isAnswered 
                                ? 'bg-green-100 text-green-700'
                                : 'bg-red-100 text-red-700'
                            }`}>
                              {isAnswered ? '✓ Answered' : '✗ Not Answered'}
                            </span>
                          </div>
                          <button
                            onClick={() => handleJumpToBookmark(questionId)}
                            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold text-sm"
                          >
                            <ArrowLeft className="w-4 h-4 rotate-180" />
                            Go to Question
                          </button>
                        </div>

                        <h4 className="text-lg font-semibold text-gray-800 mb-3">
                          {bookmark.questionText || 'Question text not available'}
                        </h4>

                        {/* Show options for MCQ questions */}
                        {(bookmark.type === 'mcq_single' || bookmark.type === 'mcq_multi' || bookmark.type === 'true_false') && 
                         bookmark.options && bookmark.options.length > 0 && (
                          <div className="space-y-2">
                            {bookmark.options.map((option, idx) => {
                              const optionText = option.text || option;
                              const isSelected = answers[questionId] === optionText;
                              
                              return (
                                <div
                                  key={idx}
                                  className={`flex items-center gap-3 p-3 rounded-lg border-2 ${
                                    isSelected
                                      ? 'bg-blue-100 border-blue-400'
                                      : 'bg-white border-gray-200'
                                  }`}
                                >
                                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-sm font-semibold ${
                                    isSelected
                                      ? 'bg-blue-600 text-white'
                                      : 'bg-gray-200 text-gray-700'
                                  }`}>
                                    {String.fromCharCode(65 + idx)}
                                  </span>
                                  <span className={`text-gray-700 ${isSelected ? 'font-semibold' : ''}`}>
                                    {optionText}
                                  </span>
                                  {isSelected && (
                                    <CheckCircle2 className="w-5 h-5 text-blue-600 ml-auto" />
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {/* Show answer for other question types */}
                        {bookmark.type !== 'mcq_single' && bookmark.type !== 'mcq_multi' && bookmark.type !== 'true_false' && isAnswered && (
                          <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                            <p className="text-sm font-semibold text-gray-700 mb-1">Your Answer:</p>
                            <p className="text-gray-800">{answers[questionId]}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex justify-end">
              <button
                onClick={() => setShowBookmarksModal(false)}
                className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition font-semibold"
              >
                Close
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

      {/* Camera & Microphone Monitor - Agora Live Video */}
      {joined && (
        <div className="fixed bottom-4 right-4 z-50">
          {!isVideoHidden ? (
            // Full Video Window
            <div className="bg-white rounded-xl shadow-2xl border-2 border-blue-500 overflow-hidden">
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-3 py-2 flex items-center justify-between">
                <span className="text-xs font-semibold">Live Monitoring</span>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                  <button
                    onClick={toggleVideoVisibility}
                    className="text-white hover:text-gray-200 text-lg font-bold px-1"
                    title="Hide Video"
                  >
                    ➖
                  </button>
                </div>
              </div>
            <div id="local-video" className="w-48 h-36 bg-gray-900 relative"></div>
            
            {/* Camera and Mic Toggle Buttons - Always Visible */}
            <div className="bg-gray-900 px-4 py-3 flex items-center justify-center gap-4 border-t-2 border-blue-500">
              <button
                onClick={toggleCamera}
                className={`p-2 rounded-lg transition-all shadow-md ${
                  isCameraOn 
                    ? 'bg-blue-500 hover:bg-blue-600 text-white' 
                    : 'bg-red-500 hover:bg-red-600 text-white'
                }`}
                title={isCameraOn ? 'Turn Camera OFF' : 'Turn Camera ON'}
              >
                {isCameraOn ? (
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M2 6a2 2 0 012-2h6a2 2 0 012 2v8a2 2 0 01-2 2H4a2 2 0 01-2-2V6zM14.553 7.106A1 1 0 0014 8v4a1 1 0 00.553.894l2 1A1 1 0 0018 13V7a1 1 0 00-1.447-.894l-2 1z" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A2 2 0 0018 13V7a1 1 0 00-1.447-.894l-2 1A1 1 0 0014 8v.586l-2-2V6a2 2 0 00-2-2H7.414l-3.707-3.707zM2 6a2 2 0 012-2h.586l8 8H4a2 2 0 01-2-2V6z" clipRule="evenodd" />
                  </svg>
                )}
              </button>
              
              <button
                onClick={toggleMic}
                className={`p-2 rounded-lg transition-all shadow-md ${
                  isMicOn 
                    ? 'bg-blue-500 hover:bg-blue-600 text-white' 
                    : 'bg-red-500 hover:bg-red-600 text-white'
                }`}
                title={isMicOn ? 'Turn Mic OFF' : 'Turn Mic ON'}
              >
                {isMicOn ? (
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A5.98 5.98 0 0017 13V8a1 1 0 00-2 0v5a4 4 0 01-1.17 2.83l-1.42-1.42A3 3 0 0013 11V4a3 3 0 00-6 0v.586L5.293 2.879a1 1 0 00-1.414 1.414l1.414 1.414A3 3 0 007 8v3a3 3 0 003 3h.586l-3.293 3.293a1 1 0 101.414 1.414l3-3A3 3 0 0013 11V8a1 1 0 00-2 0v3a1 1 0 01-1 1H9a1 1 0 01-1-1V8a1 1 0 012 0v3a1 1 0 001 1h1a1 1 0 001-1V4a1 1 0 00-1-1H9a1 1 0 00-1 1v.586L3.707 2.293z" clipRule="evenodd" />
                  </svg>
                )}
              </button>
              
              <div className="flex items-center gap-1 text-white text-xs font-semibold">
                <span>{isCameraOn ? '📹' : '📹❌'}</span>
                <span>{isMicOn ? '🎤' : '🎤❌'}</span>
              </div>
            </div>
          </div>
          ) : (
            // Minimized Show Button Only
            <div className="bg-blue-600 rounded-lg shadow-2xl border-2 border-blue-500 p-3">
              <button
                onClick={toggleVideoVisibility}
                className="text-white hover:text-gray-200 font-bold text-sm flex items-center gap-2"
                title="Show Video"
              >
                📹 Show
                <span className="text-lg">➕</span>
              </button>
            </div>
          )}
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
