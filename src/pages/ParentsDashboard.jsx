import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Users,
  Trophy,
  BookOpen,
  Target,
  TrendingUp,
  Calendar,
  Award,
  Clock,
  Star,
  Eye,
  Download,
  Bell,
  User,
  BarChart3,
  CheckCircle,
  AlertCircle,
  ChevronRight,
  MessageSquare
} from 'lucide-react'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

const API_BASE_URL = 'https://marv.bhoomi.cloud/api';

const ParentsDashboard = () => {
  const navigate = useNavigate()
  const [selectedChild, setSelectedChild] = useState(null)
  const [children, setChildren] = useState([])
  const [analyticsData, setAnalyticsData] = useState(null)
  const [studentWiseData, setStudentWiseData] = useState(null)
  const [subjectsData, setSubjectsData] = useState([])
  const [subjectProgressData, setSubjectProgressData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const currentChild = children.find(child => child.id === selectedChild)

  useEffect(() => {
    const fetchChildren = async () => {
      const storedUser = localStorage.getItem('user');

      if (!storedUser) {
        console.error("No user found in local storage.");
        return;
      }

      let token;
      try {
        const userData = JSON.parse(storedUser);
        token = userData.token || userData.accessToken || userData.jwt;
      } catch (e) {
        console.error("Invalid user data in local storage.");
        return;
      }

      if (!token) {
        console.error("No authentication token found.");
        return;
      }

      try {
        const response = await fetch(`${API_BASE_URL}/parents/children`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          console.error(`Failed to fetch children: ${response.status}`);
          return;
        }

        const data = await response.json();

        if (!data.success || !Array.isArray(data.children)) {
          console.error("Unexpected response format");
          return;
        }

        // Map API response to UI-expected shape
        const transformed = data.children.map((child) => {
          // Build school info string from multiple fields (excluding className to avoid duplication)
          const schoolInfo = [
            child.schoolName,
            child.competitionLevel
          ].filter(Boolean).join(' • ') || 'Not specified';

          return {
            id: child._id,
            name: child.name || 'Unnamed Child',
            email: child.email || '—',
            role: child.role || 'student',
            phone: child.phone || '—',
            dob: child.dob ? new Date(child.dob).toLocaleDateString() : '—',
            isActive: child.isActive,
            grade: child.className || '—',
            school: schoolInfo,
            photo: child.photo ? `${API_BASE_URL}/${child.photo.replace(/^src\//, '')}` : null,
            avatar:
              child.name
                ?.split(' ')
                .map((n) => n[0].toUpperCase())
                .join('')
                .slice(0, 2) || '??',
            totalQuizzes: 0,
            averageScore: 0,
            rank: '—',
            rewardPoints: 0,
            lastActivity: child.createdAt ? new Date(child.createdAt).toLocaleDateString() : '—',
            weeklyProgress: 0,
          };
        });

        setChildren(transformed);
        // Set first child as selected by default
        if (transformed.length > 0) {
          setSelectedChild(transformed[0].id);
        }
      } catch (err) {
        console.error("Fetch children failed:", err);
      }
    };

    fetchChildren();
  }, []);

  useEffect(() => {
    const fetchAnalytics = async () => {
      const storedUser = localStorage.getItem('user');

      if (!storedUser) {
        setError("No user found. Please log in.");
        setLoading(false);
        return;
      }

      let token;
      try {
        const userData = JSON.parse(storedUser);
        token = userData.token || userData.accessToken || userData.jwt;
      } catch (e) {
        setError("Invalid user data.");
        setLoading(false);
        return;
      }

      if (!token) {
        setError("No authentication token found.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const response = await fetch(`${API_BASE_URL}/parents/dashboard/analytics`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          if (response.status === 401) {
            setError("Session expired. Please log in again.");
          } else {
            setError(`Server error: ${response.status}`);
          }
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        setAnalyticsData(data);
      } catch (err) {
        console.error("Fetch analytics failed:", err);
        setError(err.message || "Could not load analytics");
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  useEffect(() => {
    const fetchStudentWiseSummary = async () => {
      const storedUser = localStorage.getItem('user');

      if (!storedUser) {
        console.error("No user found.");
        return;
      }

      let token;
      try {
        const userData = JSON.parse(storedUser);
        token = userData.token || userData.accessToken || userData.jwt;
      } catch (e) {
        console.error("Invalid user data.");
        return;
      }

      if (!token) {
        console.error("No authentication token found.");
        return;
      }

      try {
        const response = await fetch(`${API_BASE_URL}/parents/dashboard/summary/student-wise`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          console.error(`Failed to fetch student-wise summary: ${response.status}`);
          return;
        }

        const data = await response.json();
        console.log("Student-wise summary response:", data);

        if (data.students && Array.isArray(data.students)) {
          setStudentWiseData(data.students);
          console.log("Student-wise data set:", data.students);

          // Update children with their individual statistics
          setChildren(prevChildren =>
            prevChildren.map(child => {
              const studentData = data.students.find(s => s.studentId === child.id);
              if (studentData && studentData.userStats) {
                console.log(`Updating child ${child.name} with stats:`, studentData.userStats);
                return {
                  ...child,
                  totalQuizzes: studentData.userStats.totalAttempts || 0,
                  averageScore: studentData.userStats.averageScore || 0,
                  completedExams: studentData.userStats.completedExams || 0,
                  successRate: studentData.userStats.successRate || 0,
                  rewardPoints: studentData.userStats.totalAttempts || 0,
                };
              }
              return child;
            })
          );
        } else {
          console.error("Invalid student-wise data structure:", data);
        }
      } catch (err) {
        console.error("Fetch student-wise summary failed:", err);
      }
    };

    // Only fetch after children are loaded
    if (children.length > 0) {
      fetchStudentWiseSummary();
    }
  }, [children.length]);

  useEffect(() => {
    const fetchSubjects = async () => {
      const storedUser = localStorage.getItem('user');

      if (!storedUser) {
        console.error("No user found.");
        return;
      }

      let token;
      try {
        const userData = JSON.parse(storedUser);
        token = userData.token || userData.accessToken || userData.jwt;
      } catch (e) {
        console.error("Invalid user data.");
        return;
      }

      if (!token) {
        console.error("No authentication token found.");
        return;
      }

      try {
        const response = await fetch(`${API_BASE_URL}/parents/subjects/allowed-children`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          console.error(`Failed to fetch subjects: ${response.status}`);
          return;
        }

        const data = await response.json();
        console.log("Subjects response:", data);

        if (data.success && Array.isArray(data.data)) {
          setSubjectsData(data.data);
        } else {
          console.error("Invalid subjects data structure:", data);
        }
      } catch (err) {
        console.error("Fetch subjects failed:", err);
      }
    };

    fetchSubjects();
  }, []);

  useEffect(() => {
    const fetchSubjectProgress = async () => {
      const storedUser = localStorage.getItem('user');

      if (!storedUser) {
        console.error("No user found.");
        return;
      }

      let token;
      try {
        const userData = JSON.parse(storedUser);
        token = userData.token || userData.accessToken || userData.jwt;
      } catch (e) {
        console.error("Invalid user data.");
        return;
      }

      if (!token) {
        console.error("No authentication token found.");
        return;
      }

      try {
        const response = await fetch(`${API_BASE_URL}/parents/subjects/performance`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          console.error(`Failed to fetch subject progress: ${response.status}`);
          return;
        }

        const data = await response.json();
        console.log("Subject progress response:", data);

        if (data.success && Array.isArray(data.data)) {
          setSubjectProgressData(data.data);
        } else {
          console.error("Invalid subject progress data structure:", data);
        }
      } catch (err) {
        console.error("Fetch subject progress failed:", err);
      }
    };

    fetchSubjectProgress();
  }, []);

  const overviewStats = [
    {
      title: 'Children Monitored',
      value: analyticsData ? analyticsData.students.count.toString() : '0',
      change: analyticsData ? `${analyticsData.students.names.length} profiles` : 'Loading...',
      color: 'bg-blue-500',
      icon: Users
    },
    {
      title: 'Total Attempts',
      value: analyticsData ? analyticsData.summary.totalAttempts.toString() : '0',
      change: analyticsData ? `${analyticsData.summary.completedAttempts} completed` : 'Loading...',
      color: 'bg-green-500',
      icon: BookOpen
    },
    {
      title: 'Accuracy Rate',
      value: analyticsData ? `${analyticsData.accuracy}%` : '0%',
      change: analyticsData ? `${analyticsData.summary.totalExams} total exams` : 'Loading...',
      color: 'bg-purple-500',
      icon: Target
    },
    {
      title: 'Total Score',
      value: analyticsData ? analyticsData.summary.totalScore.toString() : '0',
      change: analyticsData ? `Across all attempts` : 'Loading...',
      color: 'bg-orange-500',
      icon: Trophy
    }
  ]

  // Create dynamic performance data for the chart
  const childPerformance = useMemo(() => {
    if (children.length === 0) {
      return [
        { month: 'Sep', value: 0 },
        { month: 'Oct', value: 0 },
        { month: 'Nov', value: 0 },
        { month: 'Dec', value: 0 },
        { month: 'Jan', value: 0 }
      ];
    }

    // Generate sample monthly data based on current scores
    // In a real scenario, you'd get this from a historical API endpoint
    const months = ['Sep', 'Oct', 'Nov', 'Dec', 'Jan'];
    return months.map((month, index) => {
      const dataPoint = { month };

      children.forEach((child) => {
        // Create slight variations around the average score for demo purposes
        const baseScore = child.averageScore || 0;
        const variation = (Math.random() - 0.5) * 10; // Random variation of ±5%
        dataPoint[child.id] = Math.max(0, Math.min(100, baseScore + variation));
      });

      return dataPoint;
    });
  }, [children]);

  // Generate colors for chart lines
  const chartColors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

  // Get subjects for the currently selected child
  const currentChildSubjects = useMemo(() => {
    console.log("Computing currentChildSubjects...");
    console.log("Selected Child ID:", selectedChild);
    console.log("Subject Progress Data:", subjectProgressData);
    console.log("Subjects Data:", subjectsData);

    if (!selectedChild) {
      console.log("No selected child");
      return [];
    }

    // Transform subjects to the format needed for the UI
    const colors = ['#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#EF4444', '#EC4899'];

    // Try to get progress data first
    const progressData = subjectProgressData.find(student => student.studentId === selectedChild);
    console.log("Progress data for selected child:", progressData);

    if (progressData && progressData.subjects && progressData.subjects.length > 0) {
      // Use progress data if available
      const childSubjectsInfo = subjectsData.find(student => student.studentId === selectedChild);
      console.log("Child subjects info:", childSubjectsInfo);

      const result = progressData.subjects.map((subject, index) => {
        const subjectInfo = childSubjectsInfo?.subjects?.find(s => s._id === subject.subjectId);

        return {
          subject: subject.subjectName,
          progress: subject.progress || 0,
          color: colors[index % colors.length],
          trend: subject.trend || '0',
          category: subjectInfo?.category?.name || 'N/A',
          subCategory: subjectInfo?.subCategory?.name || 'N/A',
          totalQuizzes: subject.totalQuizzes || 0,
          completedQuizzes: subject.completedQuizzes || 0,
          averageScore: subject.averageScore || 0
        };
      });

      console.log("Final subjects to display (from progress):", result);
      return result;
    }

    // Fallback: Use basic subjects data if progress data not available
    const childSubjectsInfo = subjectsData.find(student => student.studentId === selectedChild);
    console.log("Fallback - Child subjects info:", childSubjectsInfo);

    if (!childSubjectsInfo || !childSubjectsInfo.subjects || childSubjectsInfo.subjects.length === 0) {
      console.log("No subjects found for this child");
      return [];
    }

    const fallbackResult = childSubjectsInfo.subjects.map((subject, index) => ({
      subject: subject.name || subject.subjectName || 'Unknown Subject',
      progress: 0,
      color: colors[index % colors.length],
      trend: '0',
      category: subject.category?.name || 'N/A',
      subCategory: subject.subCategory?.name || 'N/A',
      totalQuizzes: 0,
      completedQuizzes: 0,
      averageScore: 0
    }));

    console.log("Final subjects to display (fallback):", fallbackResult);
    return fallbackResult;
  }, [selectedChild, subjectProgressData, subjectsData]);

  const recentActivities = [
    {
      childName: 'John Smith',
      activity: 'Completed Advanced Mathematics Quiz',
      score: 92,
      time: '2 hours ago',
      type: 'quiz_completed',
      subject: 'Mathematics'
    },
    {
      childName: 'Sarah Smith',
      activity: 'Achieved new high score in Physics',
      score: 98,
      time: '1 hour ago',
      type: 'achievement',
      subject: 'Physics'
    },
    {
      childName: 'John Smith',
      activity: 'Started English Literature Quiz',
      score: null,
      time: '30 minutes ago',
      type: 'quiz_started',
      subject: 'English'
    },
    {
      childName: 'Sarah Smith',
      activity: 'Earned 120 reward points',
      score: null,
      time: '45 minutes ago',
      type: 'points_earned',
      subject: null
    }
  ]

  const weeklySchedule = [
    { day: 'Mon', quizzes: 2, subjects: ['Math', 'Science'] },
    { day: 'Tue', quizzes: 1, subjects: ['English'] },
    { day: 'Wed', quizzes: 3, subjects: ['History', 'Math', 'Physics'] },
    { day: 'Thu', quizzes: 2, subjects: ['Chemistry', 'English'] },
    { day: 'Fri', quizzes: 1, subjects: ['Biology'] },
    { day: 'Sat', quizzes: 0, subjects: [] },
    { day: 'Sun', quizzes: 2, subjects: ['Review', 'Practice'] }
  ]

  const getActivityIcon = (type) => {
    switch (type) {
      case 'quiz_completed': return <CheckCircle className="w-5 h-5 text-green-600" />
      case 'achievement': return <Trophy className="w-5 h-5 text-yellow-600" />
      case 'quiz_started': return <Clock className="w-5 h-5 text-blue-600" />
      case 'points_earned': return <Award className="w-5 h-5 text-purple-600" />
      default: return <AlertCircle className="w-5 h-5 text-gray-600" />
    }
  }

  const getTrendColor = (trend) => {
    if (trend.startsWith('+')) return 'text-green-600'
    if (trend.startsWith('-')) return 'text-red-600'
    return 'text-gray-600'
  }

  return (
    <div className="space-y-6">
      {/* Loading State */}
      {loading && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-center space-x-2">
          <div className="animate-spin h-5 w-5 border-2 border-blue-500 border-t-transparent rounded-full"></div>
          <span className="text-blue-700">Loading analytics data...</span>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center space-x-2">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {/* Welcome Header */}
      <div className="bg-white rounded-xl p-6 text-black">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Parent Dashboard</h1>
            <p className="text-black mt-1">Monitor your children's learning progress and achievements</p>
          </div>

        </div>
      </div>

      {/* Children Selection */}
      <div className="bg-white rounded-xl p-6 card-shadow">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Your Children</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {children.map((child) => (
            <div
              key={child.id}
              className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${selectedChild === child.id
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-gray-300'
                }`}
              onClick={() => setSelectedChild(child.id)}
            >
              <div className="flex items-center space-x-3">
                {child.photo ? (
                  <img
                    src={child.photo}
                    alt={child.name}
                    className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-md"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextElementSibling.style.display = 'flex';
                    }}
                  />
                ) : null}
                <div
                  className={`w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center ${child.photo ? 'hidden' : ''
                    }`}
                >
                  <span className="text-white font-bold">{child.avatar}</span>
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-gray-900">{child.name}</h3>
                  <p className="text-sm text-gray-600">{child.grade} • {child.school}</p>
                  <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                    <span>{child.totalQuizzes} quizzes</span>
                    <span>{child.averageScore}% avg</span>
                    <span>#{child.rank} rank</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-green-600">{child.rewardPoints} pts</div>
                  <div className="text-xs text-gray-500">{child.lastActivity}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {overviewStats.map((stat, index) => {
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

      {/* Selected Child Details */}
      {currentChild && (
        <div className="bg-white rounded-xl p-6 card-shadow">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              {currentChild.photo ? (
                <img
                  src={currentChild.photo}
                  alt={currentChild.name}
                  className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-md"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextElementSibling.style.display = 'flex';
                  }}
                />
              ) : null}
              <div
                className={`w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center ${currentChild.photo ? 'hidden' : ''
                  }`}
              >
                <span className="text-white font-bold text-xl">{currentChild.avatar}</span>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">{currentChild.name}</h2>
                <p className="text-gray-600">{currentChild.grade} • {currentChild.school}</p>
              </div>
            </div>
            <button
              onClick={() => navigate('/child-profile')}
              className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <User className="w-4 h-4" />
              <span>View Profile</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <BookOpen className="w-8 h-8 text-blue-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-blue-600">{currentChild.totalQuizzes}</div>
              <div className="text-sm text-gray-600">Total Quizzes</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <Target className="w-8 h-8 text-green-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-green-600">{currentChild.averageScore}%</div>
              <div className="text-sm text-gray-600">Average Score</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <Trophy className="w-8 h-8 text-purple-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-purple-600">#{currentChild.rank}</div>
              <div className="text-sm text-gray-600">Class Rank</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <Award className="w-8 h-8 text-orange-600 mx-auto mb-2" />
              <div className="text-2xl font-bold text-orange-600">{currentChild.rewardPoints}</div>
              <div className="text-sm text-gray-600">Reward Points</div>
            </div>
          </div>
        </div>
      )}

      {/* Charts Section */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Performance Comparison */}
        <div className="bg-white rounded-xl p-6 card-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Children Performance Comparison</h3>
          {children.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={childPerformance}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  {children.map((child, index) => (
                    <Line
                      key={child.id}
                      type="monotone"
                      dataKey={child.id}
                      stroke={chartColors[index % chartColors.length]}
                      strokeWidth={2}
                      name={child.name}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-500">
              <p>No children data available</p>
            </div>
          )}
        </div>

        {/* Subject Progress */}
        <div className="bg-white rounded-xl p-6 card-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Subject Progress ({currentChild?.name})</h3>
          {currentChildSubjects.length > 0 ? (
            <div className="space-y-4">
              {currentChildSubjects.map((subject, index) => (
                <div key={index}>
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-gray-700">{subject.subject}</span>
                      {/* <span className="text-xs text-gray-500">
                        {subject.category !== 'N/A' && `${subject.category} • `}{subject.subCategory}
                      </span> */}
                      <span className="text-xs text-gray-400 mt-0.5">
                        {subject.completedQuizzes}/{subject.totalQuizzes} quizzes • Avg: {subject.averageScore}%
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-semibold" style={{ color: subject.color }}>
                        {subject.progress}%
                      </span>
                      <span className={`text-xs ${getTrendColor(subject.trend)}`}>
                        {subject.trend}
                      </span>
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="h-2 rounded-full transition-all duration-500"
                      style={{
                        width: `${subject.progress}%`,
                        backgroundColor: subject.color
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No subjects assigned to this student yet</p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Activities and Weekly Schedule */}
      {/* <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
    
        <div className="bg-white rounded-xl p-6 card-shadow">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Recent Activities</h3>
            <button 
              onClick={() => navigate('/activity-log')}
              className="text-blue-600 hover:text-blue-700 flex items-center space-x-1"
            >
              <span>View All</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-4">
            {recentActivities.map((activity, index) => (
              <div key={index} className="flex items-start space-x-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                <div className="flex-shrink-0">
                  {getActivityIcon(activity.type)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-900">{activity.childName}</span>
                    <span className="text-xs text-gray-500">{activity.time}</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{activity.activity}</p>
                  {activity.score && (
                    <div className="flex items-center space-x-2 mt-1">
                      <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                        Score: {activity.score}%
                      </span>
                      {activity.subject && (
                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                          {activity.subject}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

    
        <div className="bg-white rounded-xl p-6 card-shadow">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">This Week's Schedule</h3>
          <div className="space-y-3">
            {weeklySchedule.map((day, index) => (
              <div key={index} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-sm font-medium text-blue-600">{day.day}</span>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-gray-900">
                      {day.quizzes} {day.quizzes === 1 ? 'Quiz' : 'Quizzes'}
                    </div>
                    <div className="text-xs text-gray-600">
                      {day.subjects.length > 0 ? day.subjects.join(', ') : 'No activities'}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  {day.quizzes > 0 && (
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs text-white ${
                      day.quizzes > 2 ? 'bg-red-500' : day.quizzes > 1 ? 'bg-yellow-500' : 'bg-green-500'
                    }`}>
                      {day.quizzes}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div> */}

      {/* Quick Actions */}
      {/* <div className="bg-white rounded-xl p-6 card-shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button 
            onClick={() => navigate('/child-reports')}
            className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors"
          >
            <BarChart3 className="w-8 h-8 text-blue-600 mb-2" />
            <span className="text-sm font-medium text-gray-700">View Reports</span>
          </button>
          <button 
            onClick={() => navigate('/schedule-quiz')}
            className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-green-300 hover:bg-green-50 transition-colors"
          >
            <Calendar className="w-8 h-8 text-green-600 mb-2" />
            <span className="text-sm font-medium text-gray-700">Schedule Quiz</span>
          </button>
          <button 
            onClick={() => navigate('/message-teacher')}
            className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-purple-300 hover:bg-purple-50 transition-colors"
          >
            <MessageSquare className="w-8 h-8 text-purple-600 mb-2" />
            <span className="text-sm font-medium text-gray-700">Message Teacher</span>
          </button>
          <button 
            onClick={() => navigate('/reward-wallet')}
            className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-orange-300 hover:bg-orange-50 transition-colors"
          >
            <Award className="w-8 h-8 text-orange-600 mb-2" />
            <span className="text-sm font-medium text-gray-700">Reward Wallet</span>
          </button>
        </div>
      </div> */}
    </div>
  )
}

export default ParentsDashboard