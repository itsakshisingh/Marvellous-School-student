import React from 'react'
import { Navigate, Route, BrowserRouter as Router, Routes } from 'react-router-dom'
import Layout from './components/layout/Layout'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import AdminDashboard from './pages/AdminDashboard'
import Analytics from './pages/Analytics'
import AnswerKeys from './pages/AnswerKeys'
import Categories from './pages/Categories'
import CreateCategory from './pages/CreateCategory'
import CreateQuiz from './pages/CreateQuiz'
import CreateSubject from './pages/CreateSubject'
import ExamHistory from './pages/ExamHistory'
import ExamResults from './pages/ExamResults'
import ExamSubmissions from './pages/ExamSubmissions'
import ExamTypes from './pages/ExamTypes'
import Leaderboard from './pages/Leaderboard'
import Login from './pages/Login'
import ManageAdmins from './pages/ManageAdmins'
import ManageParents from './pages/ManageParents'
import ManageUsers from './pages/ManageUsers'
import MyQuizzes from './pages/MyQuizzes'
import ParentsDashboard from './pages/ParentsDashboard'
import Payments from './pages/Payments'
import Pricing from './pages/Pricing'
import QuestionBank from './pages/QuestionBank'
import Questions from './pages/Questions'
import QuizApprovals from './pages/QuizApprovals'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import PreferencesSetup from './pages/PreferencesSetup'
import Results from './pages/Results'
import Rewards from './pages/Rewards'
import Settings from './pages/Settings'
import SubCategory from './pages/SubCategory'
import Subjects from './pages/Subjects'
import SuperAdminDashboard from './pages/SuperAdminDashboard'
import TeacherDashboard from './pages/TeacherDashboard'
import Teachers from './pages/Teachers'
import AddTeacher from './pages/AddTeacher'
import AllTeachers from './pages/AllTeachers'
import AllStudents from './pages/AllStudents'
import AllParents from './pages/AllParents'
import AllTransactions from './pages/AllTransactions'
import UserActivity from './pages/UserActivity'
import UserDashboard from './pages/UserDashboard'
// User Panel Pages
import BrowseQuizzes from './pages/BrowseQuizzes'
import MyResults from './pages/MyResults'
import ExamAnalysis from './pages/ExamAnalysis'
import StudentExamAnalysisList from './pages/StudentExamAnalysisList'
import RewardWallet from './pages/RewardWallet'
import TakeQuiz from './pages/TakeQuiz'
import UserProfile from './pages/UserProfile'
import AccountSettings from './pages/AccountSettings'
import AccountLogs from './pages/AccountLogs'
import Languages from './pages/Languages'
// Parents Panel Pages
import Achievements from './pages/Achievements'
import ActivityLog from './pages/ActivityLog'
import ChildrenProfiles from './pages/ChildrenProfiles'
import ParentNotifications from './pages/ParentNotifications'
import ParentRewardWallet from './pages/ParentRewardWallet'
import ParentSettings from './pages/ParentSettings'
import ProgressReports from './pages/ProgressReports'
// Student Pages
import StudentCategories from './pages/StudentCategories'
import StudentProfile from './pages/StudentProfile'
// Notifications Pages
import Announcements from './pages/Announcements'
import Messages from './pages/Messages'
import Notifications from './pages/Notifications'
import TeacherNotifications from './pages/TeacherNotifications'
// Enrollment Page
import Enrollment from './pages/Enrollment'
// Feedback Page
import Feedback from './pages/Feedback'
// Bookmarks and Reports Pages
import Bookmarks from './pages/Bookmarks'
import ReportedQuestions from './pages/ReportedQuestions'
// Batch, Level, Class, Course Management Pages
import ManageBatches from './pages/ManageBatches'
import ManageLevels from './pages/ManageLevels'
import ManageClasses from './pages/ManageClasses'
import TeacherCategoriesSubjects from './pages/TeacherCategoriesSubjects'
import TeacherClassesBatchesLevels from './pages/TeacherClassesBatchesLevels'
import MyInstitution from './pages/MyInstitution'
import ManagerStudents from './pages/ManagerStudents'
import ManagerResults from './pages/ManagerResults'
import ManagerDashboard from './pages/ManagerDashboard'
import ManagerExams from './pages/ManagerExams'
import ManageCourses from './pages/ManageCourses'
import TeacherLearningResources from './pages/TeacherLearningResources'
import StudentLearningResources from './pages/StudentLearningResources'
import ManageInstructions from './pages/ManageInstructions'
import { API_BASE_URL } from './config/api';

// Protected Route Component
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return user ? children : <Navigate to="/login" />
}

// Dashboard Route Component
function DashboardRoute() {
  const { user } = useAuth()

  if (user?.role === 'super_admin') {
    return <SuperAdminDashboard />
  } else if (user?.role === 'admin') {
    return <AdminDashboard />
  } else if (user?.role === 'teacher') {
    return <TeacherDashboard />
  } else if (user?.role === 'manager') {
    return <TeacherDashboard />
  } else if (user?.role === 'student' || user?.role === 'user') {
    return <UserDashboard />
  } else if (user?.role === 'parent') {
    return <ParentsDashboard />
  } else {
    return <Navigate to="/login" />
  }
}

// Enrollment Protected Route - Redirects non-enrolled students to enrollment page
// TEMPORARILY DISABLED FOR PRODUCTION - Direct access without enrollment check
function EnrollmentProtectedRoute({ children }) {
  const { user } = useAuth()

  // ENROLLMENT CHECK DISABLED - Always allow access
  // Students can directly access dashboard without enrollment verification
  return children

  /* ORIGINAL ENROLLMENT CHECK LOGIC - COMMENTED OUT FOR PRODUCTION
  const [checking, setChecking] = React.useState(true)
  const [isEnrolled, setIsEnrolled] = React.useState(false)

  React.useEffect(() => {
    const checkEnrollment = async () => {
      // Only check for students
      if (user?.role !== 'student' && user?.role !== 'user') {
        setIsEnrolled(true)
        setChecking(false)
        return
      }

      // Always verify from API for students - don't trust localStorage
      try {
        const token = localStorage.getItem('accessToken')
        const response = await fetch(`${API_BASE_URL}/enrollment-plans`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })

        if (response.ok) {
          const data = await response.json()
          const plans = data.plans || []
          const userId = user?.id || user?._id

          console.log('🔍 Checking enrollment for userId:', userId)
          console.log('📋 Plans:', plans)

          // purchasedBy is array of objects: [{ user: "userId" }, ...]
          const enrolled = plans.some(plan => {
            if (!plan.purchasedBy) return false
            return plan.purchasedBy.some(p => {
              const purchasedUserId = p.user?._id || p.user
              console.log('Comparing:', purchasedUserId, 'with', userId)
              return purchasedUserId === userId || purchasedUserId?.toString() === userId
            })
          })

          console.log('✅ Is enrolled:', enrolled)

          if (enrolled) {
            localStorage.setItem('isEnrolled', 'true')
          } else {
            localStorage.removeItem('isEnrolled')
          }
          setIsEnrolled(enrolled)
        } else {
          // API failed - redirect to enrollment for safety
          console.log('❌ API failed, redirecting to enrollment')
          localStorage.removeItem('isEnrolled')
          setIsEnrolled(false)
        }
      } catch (err) {
        console.error('Enrollment check error:', err)
        localStorage.removeItem('isEnrolled')
        setIsEnrolled(false)
      } finally {
        setChecking(false)
      }
    }

    if (user) {
      checkEnrollment()
    } else {
      setChecking(false)
    }
  }, [user])

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  // Non-enrolled students go to enrollment page
  if (!isEnrolled && (user?.role === 'student' || user?.role === 'user')) {
    return <Navigate to="/enrollment" replace />
  }

  return children
  */
}

// Notifications Route Component
function NotificationsRoute() {
  const { user } = useAuth()

  if (user?.role === 'teacher') {
    return <TeacherNotifications />
  } else if (user?.role === 'parent') {
    return <ParentNotifications />
  } else if (user?.role === 'student' || user?.role === 'user') {
    return <Notifications />
  } else {
    return <Notifications />
  }
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/preferences-setup" element={<Navigate to="/dashboard" replace />} />

            {/* Enrollment Route - Protected but no Layout */}
            <Route path="/enrollment" element={<ProtectedRoute><Enrollment /></ProtectedRoute>} />

            {/* Protected Routes - Enrollment check for students */}
            <Route path="/" element={<ProtectedRoute><EnrollmentProtectedRoute><Layout /></EnrollmentProtectedRoute></ProtectedRoute>}>
              <Route index element={<Navigate to="/dashboard" replace />} />
              <Route path="dashboard" element={<DashboardRoute />} />
              <Route path="create-quiz" element={<CreateQuiz />} />

              {/* Super Admin & Admin Routes */}
              <Route path="admins" element={<ManageAdmins />} />
              <Route path="teachers" element={<Teachers />} />
              <Route path="users" element={<ManageUsers />} />
              <Route path="parents" element={<ManageParents />} />
              <Route path="my-institution" element={<MyInstitution />} />
              <Route path="manager-dashboard" element={<ManagerDashboard />} />
              <Route path="manager-exams" element={<ManagerExams />} />
              <Route path="manager-students" element={<ManagerStudents />} />
              <Route path="manager-results" element={<ManagerResults />} />
              <Route path="categories-subjects" element={<TeacherCategoriesSubjects />} />
              <Route path="classes-batches-levels" element={<TeacherClassesBatchesLevels />} />
              <Route path="categories" element={<Categories />} />
              <Route path="create-category" element={<Navigate to="/categories-subjects" replace />} />
              <Route path="sub-categories" element={<Navigate to="/categories-subjects" replace />} />
              <Route path="create-subject" element={<Navigate to="/categories-subjects" replace />} />
              <Route path="subjects" element={<Subjects />} />
              <Route path="exam-types" element={<ExamTypes />} />

              {/* Batch, Level, Class, Course Management Routes */}
              <Route path="manage-batches" element={<Navigate to="/classes-batches-levels" replace />} />
              <Route path="manage-levels" element={<Navigate to="/classes-batches-levels" replace />} />
              <Route path="manage-classes" element={<Navigate to="/classes-batches-levels" replace />} />
              <Route path="manage-courses" element={<ManageCourses />} />
              <Route path="manage-instructions" element={<ManageInstructions />} />
              <Route path="teacher-learning-resources" element={<TeacherLearningResources />} />
              <Route path="student-learning-resources" element={<StudentLearningResources />} />
              <Route path="pricing" element={<Pricing />} />
              <Route path="rewards" element={<Rewards />} />
              <Route path="payments" element={<Payments />} />
              <Route path="analytics" element={<Analytics />} />
              <Route path="settings" element={<Settings />} />
              <Route path="quiz-approvals" element={<QuizApprovals />} />
              <Route path="question-bank" element={<QuestionBank />} />
              <Route path="user-activity" element={<UserActivity />} />
              <Route path="results" element={<Results />} />
              <Route path="leaderboard" element={<Leaderboard />} />

              {/* Teacher Routes */}
              <Route path="my-quizzes" element={<MyQuizzes />} />
              <Route path="questions" element={<Questions />} />
              <Route path="exam-results" element={<ExamResults />} />
              <Route path="exam-submissions/:examId" element={<ExamSubmissions />} />
              <Route path="answer-keys" element={<AnswerKeys />} />
              <Route path="all-teachers" element={<AllTeachers />} />
              <Route path="all-students" element={<AllStudents />} />
              <Route path="all-parents" element={<AllParents />} />
              <Route path="all-transactions" element={<AllTransactions />} />

              {/* Manager Routes */}
              <Route path="add-teacher" element={<AddTeacher />} />

              {/* User Panel Routes */}
              <Route path="student-categories" element={<Navigate to="/dashboard" replace />} />
              <Route path="student-profile" element={<StudentProfile />} />
              <Route path="browse-quizzes" element={<BrowseQuizzes />} />
              <Route path="take-quiz/:examId" element={<TakeQuiz />} />
              <Route path="my-results" element={<MyResults />} />
              <Route path="exam-analysis" element={<StudentExamAnalysisList />} />
              <Route path="exam-analysis/:attemptId" element={<ExamAnalysis />} />
              <Route path="reward-wallet" element={<RewardWallet />} />
              <Route path="profile" element={<UserProfile />} />
              <Route path="account-settings" element={<AccountSettings />} />
              <Route path="account-logs" element={<AccountLogs />} />
              <Route path="languages" element={<Languages />} />
              <Route path="exam-history" element={<ExamHistory />} />
              <Route path="feedback" element={<Feedback />} />
              <Route path="bookmarks" element={<Bookmarks />} />

              {/* Teacher/Admin Routes */}
              <Route path="reported-questions" element={<ReportedQuestions />} />

              {/* Parents Panel Routes */}
              <Route path="children-profiles" element={<ChildrenProfiles />} />
              <Route path="progress-reports" element={<ProgressReports />} />
              <Route path="achievements" element={<Achievements />} />
              <Route path="activity-log" element={<ActivityLog />} />
              <Route path="parent-reward-wallet" element={<ParentRewardWallet />} />
              <Route path="notifications" element={<NotificationsRoute />} />
              <Route path="announcements" element={<Announcements />} />
              <Route path="messages" element={<Messages />} />
              <Route path="parent-settings" element={<ParentSettings />} />
            </Route>

            {/* Catch all route */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  )
}

export default App
