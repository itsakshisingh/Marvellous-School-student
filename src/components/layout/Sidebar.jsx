import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Bookmark,
  Calendar,
  CreditCard,
  FileText,
  Flag,
  GraduationCap,
  History,
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  Megaphone,
  MessageSquare,
  Plus,
  Settings,
  TrendingUp,
  Upload,  User,
  UserCheck,
  UserCog,
  UserPlus,
  Users,
  X
} from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { cn } from '../../utils/cn'

const Sidebar = ({ isOpen, setIsOpen }) => {
  const location = useLocation()
  const { user, logout } = useAuth()

  const getSidebarItems = () => {
    if (user?.role === 'super_admin') {
      return [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
        { icon: UserCog, label: 'Manage Admins', path: '/admins' },
        { icon: Users, label: 'Manage Teachers', path: '/teachers' },
        { icon: UserCheck, label: 'Manage Users', path: '/users' },
        { icon: UserPlus, label: 'Manage Parents', path: '/parents' },
        { icon: BookOpen, label: 'Categories', path: '/categories' },
        { icon: Plus, label: 'Create Category', path: '/create-category' },
        { icon: Layers, label: 'Sub Categories', path: '/sub-categories' },
        { icon: GraduationCap, label: 'Create Subject', path: '/create-subject' },
        { icon: FileText, label: 'Subjects', path: '/subjects' },
        { icon: FileText, label: 'Exam Types', path: '/exam-types' },
        { icon: CreditCard, label: 'Pricing', path: '/pricing' },
        { icon: Award, label: 'Rewards', path: '/rewards' },
        { icon: CreditCard, label: 'Payments', path: '/payments' },
        { icon: BarChart3, label: 'Analytics', path: '/analytics' },
        { icon: Settings, label: 'Settings', path: '/settings' }
      ]
    } else if (user?.role === 'admin') {
      return [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
        { icon: Users, label: 'Teachers', path: '/teachers' },
        { icon: Plus, label: 'Create Category', path: '/create-category' },
        { icon: Layers, label: 'Sub Categories', path: '/sub-categories' },
        { icon: GraduationCap, label: 'Create Subject', path: '/create-subject' },
        { icon: FileText, label: 'Quiz Approvals', path: '/quiz-approvals' },
        { icon: BookOpen, label: 'Question Bank', path: '/question-bank' },
        { icon: Users, label: 'User Activity', path: '/user-activity' },
        { icon: Award, label: 'Results', path: '/results' },
        { icon: BarChart3, label: 'Leaderboard', path: '/leaderboard' },
        { icon: Settings, label: 'Settings', path: '/settings' }
      ]
    } else if (user?.role === 'teacher') {
      return [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
        // { icon: FileText, label: 'Create Quiz', path: '/create-quiz' },
        { icon: BookOpen, label: 'My Quizzes', path: '/my-quizzes' },
        { icon: Layers, label: 'Categories & Subjects', path: '/categories-subjects' },
        { icon: GraduationCap, label: 'Classes, Batches & Levels', path: '/classes-batches-levels' },
        { icon: FileText, label: 'Questions', path: '/questions' },
        { icon: Upload, label: 'Answer Keys', path: '/answer-keys' },
        { icon: Award, label: 'Exam Results', path: '/exam-results' },
        // { icon: GraduationCap, label: 'Manage Courses', path: '/manage-courses' },
        { icon: FileText, label: 'Manage Instructions', path: '/manage-instructions' },
        { icon: BookOpen, label: 'Learning Resources', path: '/teacher-learning-resources' },
        { icon: Bell, label: 'Notifications', path: '/notifications' },
        { icon: Megaphone, label: 'Announcements', path: '/announcements' },
        { icon: Mail, label: 'Messages', path: '/messages' },
        // { icon: BarChart3, label: 'Analytics', path: '/analytics' },
        // { icon: Clock, label: 'Schedule Exams', path: '/schedule-exams' },
        // { icon: Settings, label: 'Settings', path: '/settings' }
      ]
    } else if (user?.role === 'manager') {
      return [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/manager-dashboard' },
        { icon: Layers, label: 'My School / Institution', path: '/my-institution' },
        { icon: BookOpen, label: 'School Exams', path: '/manager-exams' },
        { icon: GraduationCap, label: 'Students', path: '/manager-students' },
        { icon: Award, label: 'Results', path: '/manager-results' },
        { icon: Bell, label: 'Notifications', path: '/notifications' },
        { icon: Megaphone, label: 'Announcements', path: '/announcements' },
        { icon: Mail, label: 'Messages', path: '/messages' },
        { icon: User, label: 'Profile', path: '/profile' },
      ]
    } else if (user?.role === 'student' || user?.role === 'user') {
      return [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
        // { icon: Layers, label: 'My Preferences', path: '/student-categories' },
        { icon: BookOpen, label: 'Browse Quizzes', path: '/browse-quizzes' },
        { icon: BarChart3, label: 'My Exam Analysis', path: '/exam-analysis' },
        { icon: Award, label: 'My Results', path: '/my-results' },
        { icon: FileText, label: 'Learning Resources', path: '/student-learning-resources' },
        // { icon: History, label: 'Exam History', path: '/exam-history' },
        // { icon: Bookmark, label: 'Bookmarks', path: '/bookmarks' },
        // { icon: BarChart3, label: 'Leaderboard', path: '/leaderboard' },
        { icon: CreditCard, label: 'Wallet & Transactions', path: '/reward-wallet' },
        { icon: Bell, label: 'Notifications', path: '/notifications' },
        { icon: Megaphone, label: 'Announcements', path: '/announcements' },
        { icon: Mail, label: 'Messages', path: '/messages' },
        { icon: MessageSquare, label: 'Feedback', path: '/feedback' },
        { icon: User, label: 'Profile', path: '/profile' },
        // { icon: Settings, label: 'Settings', path: '/settings' }
      ]
    } else if (user?.role === 'parent') {
      return [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
        { icon: Users, label: 'Children Profiles', path: '/children-profiles' },
        // { icon: BarChart3, label: 'Progress Reports', path: '/progress-reports' },
        { icon: Award, label: 'Achievements', path: '/achievements' },
        // { icon: FileText, label: 'Activity Log', path: '/activity-log' },
        { icon: CreditCard, label: 'Transaction History', path: '/parent-reward-wallet' },
        { icon: Bell, label: 'Notifications', path: '/notifications' },
        { icon: Megaphone, label: 'Announcements', path: '/announcements' },
        { icon: Mail, label: 'Messages', path: '/messages' },
        // { icon: Settings, label: 'Settings', path: '/settings' }
      ]
    }
    return []
  }

  const sidebarItems = getSidebarItems()

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={cn(
        "fixed left-0 top-0 h-full bg-gradient-to-b from-purple-600 via-purple-700 to-indigo-800 z-50 transition-transform duration-300 ease-in-out shadow-2xl",
        "w-64",
        isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between p-6 border-b border-white/10">
            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-10 h-10 shadow-lg bg-gradient-to-br from-pink-400 to-orange-400 rounded-xl">
                <span className="text-lg font-bold text-white">M</span>
              </div>
              <div>
                <span className="block text-xl font-bold text-white">Marvellous</span>
                <span className="text-xs text-purple-200">Education Platform</span>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 text-white rounded-md lg:hidden hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Main Menu Label */}
          <div className="px-6 pt-6 pb-3">
            <p className="text-xs font-semibold tracking-wider text-purple-200 uppercase">Main Menu</p>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 py-2 overflow-y-auto overflow-x-hidden scrollbar-hide sidebar-scroll">
            <ul className="space-y-1">
              {sidebarItems.map((item) => {
                const Icon = item.icon
                const isActive = location.pathname === item.path

                return (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      className={cn(
                        "flex items-center space-x-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200",
                        isActive
                          ? "bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-lg"
                          : "text-purple-100 hover:bg-white/10 hover:text-white"
                      )}
                      onClick={() => setIsOpen(false)}
                    >
                      <Icon className={cn("w-5 h-5", isActive ? "text-white" : "text-purple-200")} />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>

          {/* User info and logout */}
          <div className="p-4 border-t border-white/10 bg-black/10">
            <div className="flex items-center p-2 mb-3 space-x-3 rounded-lg bg-white/5">
              <div className="flex items-center justify-center w-10 h-10 rounded-full shadow-md bg-gradient-to-br from-pink-400 to-orange-400">
                <span className="text-sm font-bold text-white">
                  {user?.name?.charAt(0) || 'U'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
                <p className="text-xs text-purple-200 capitalize">
                  {user?.role === 'teacher' ? 'School Teacher' : user?.role?.replace('_', ' ')}
                </p>
              </div>
            </div>
            <button
              onClick={logout}
              className="flex items-center w-full px-4 py-2 space-x-2 text-sm text-white transition-colors border rounded-lg bg-red-500/20 hover:bg-red-500/30 border-red-400/30"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Out</span>
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

export default Sidebar