import {
    Award,
    BarChart3,
    Bell,
    BookOpen,
    CreditCard,
    FileText,
    GraduationCap,
    History,
    Layers,
    LayoutDashboard,
    LogOut,
    Plus,
    Settings,
    Upload,
    User,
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
        { icon: FileText, label: 'Create Quiz', path: '/create-quiz' },
        { icon: BookOpen, label: 'My Quizzes', path: '/my-quizzes' },
        { icon: Plus, label: 'Create Category', path: '/create-category' },
        { icon: Layers, label: 'Sub Categories', path: '/sub-categories' },
        { icon: GraduationCap, label: 'Create Subject', path: '/create-subject' },
        { icon: FileText, label: 'Questions', path: '/questions' },
        { icon: Upload, label: 'Answer Keys', path: '/answer-keys' },
        { icon: Award, label: 'Exam Results', path: '/exam-results' },
        { icon: Bell, label: 'Notifications', path: '/notifications' },
        // { icon: BarChart3, label: 'Analytics', path: '/analytics' },
        // { icon: Clock, label: 'Schedule Exams', path: '/schedule-exams' },
        // { icon: Settings, label: 'Settings', path: '/settings' }
      ]
    } else if (user?.role === 'manager') {
      return [
        { icon: UserPlus, label: 'Add Teacher', path: '/add-teacher' },
        { icon: Users, label: 'Teachers', path: '/teachers' },
      ]
    } else if (user?.role === 'student' || user?.role === 'user') {
      return [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
        { icon: Layers, label: 'Categories', path: '/student-categories' },
        { icon: BookOpen, label: 'Browse Quizzes', path: '/browse-quizzes' },
        // { icon: History, label: 'Exam History', path: '/exam-history' },
        { icon: Award, label: 'My Results', path: '/my-results' },
        // { icon: BarChart3, label: 'Leaderboard', path: '/leaderboard' },
        { icon: CreditCard, label: 'Transaction History', path: '/reward-wallet' },
        { icon: Bell, label: 'Notifications', path: '/notifications' },
        { icon: User, label: 'Profile', path: '/profile' },
        // { icon: Settings, label: 'Settings', path: '/settings' }
      ]
    } else if (user?.role === 'parent') {
      return [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
        { icon: Users, label: 'Children Profiles', path: '/children-profiles' },
        { icon: BarChart3, label: 'Progress Reports', path: '/progress-reports' },
        { icon: Award, label: 'Achievements', path: '/achievements' },
        { icon: FileText, label: 'Activity Log', path: '/activity-log' },
        { icon: CreditCard, label: 'Transaction History', path: '/reward-wallet' },
        { icon: Bell, label: 'Notifications', path: '/notifications' },
        { icon: Settings, label: 'Settings', path: '/settings' }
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
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={cn(
        "fixed left-0 top-0 h-full bg-white border-r border-gray-200 z-50 transition-transform duration-300 ease-in-out",
        "w-64",
        isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}>
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">M</span>
              </div>
              <span className="text-xl font-bold text-gray-900">Marvellous</span>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="lg:hidden p-1 hover:bg-gray-100 rounded-md"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto py-4 px-3">
            <ul className="space-y-1">
              {sidebarItems.map((item) => {
                const Icon = item.icon
                const isActive = location.pathname === item.path

                return (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      className={cn(
                        "flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                        isActive
                          ? "bg-blue-50 text-blue-700 border-r-2 border-blue-700"
                          : "text-gray-700 hover:bg-gray-100"
                      )}
                      onClick={() => setIsOpen(false)}
                    >
                      <Icon className={cn("w-5 h-5", isActive ? "text-blue-700" : "text-gray-500")} />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>

          {/* User info and logout */}
          <div className="border-t border-gray-200 p-4">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                <span className="text-sm font-medium text-gray-700">
                  {user?.name?.charAt(0) || 'U'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{user?.name}</p>
                <p className="text-xs text-gray-500 capitalize">{user?.role?.replace('_', ' ')}</p>
              </div>
            </div>
            <button
              onClick={logout}
              className="flex items-center space-x-2 w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

export default Sidebar