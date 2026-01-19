import { useState } from 'react'
import { 
  User, 
  School, 
  Calendar, 
  Trophy, 
  Target,
  Book,
  Clock,
  TrendingUp,
  Plus,
  Edit,
  Eye,
  MoreVertical,
  Star,
  Award,
  Activity
} from 'lucide-react'

const ChildrenProfiles = () => {
  const [selectedChild, setSelectedChild] = useState(null)
  const [showModal, setShowModal] = useState(false)

  const children = [
    {
      id: 1,
      name: 'John Smith',
      grade: '10th Grade',
      school: 'Marvellous High School',
      age: 16,
      avatar: 'JS',
      totalQuizzes: 24,
      averageScore: 87.5,
      rank: 8,
      totalStudents: 156,
      points: 1850,
      lastActive: '2 hours ago',
      subjects: [
        { name: 'Mathematics', score: 92, progress: 85 },
        { name: 'Physics', score: 89, progress: 78 },
        { name: 'Chemistry', score: 91, progress: 82 },
        { name: 'English', score: 78, progress: 70 }
      ],
      recentActivity: [
        { type: 'quiz', title: 'Advanced Mathematics', score: 92, date: '2024-01-09' },
        { type: 'achievement', title: 'Speed Demon Badge', date: '2024-01-08' },
        { type: 'quiz', title: 'Physics Fundamentals', score: 89, date: '2024-01-07' }
      ],
      stats: {
        studyHours: 45,
        achievements: 12,
        streak: 7
      }
    },
    {
      id: 2,
      name: 'Sarah Smith',
      grade: '8th Grade',
      school: 'Marvellous Middle School',
      age: 14,
      avatar: 'SS',
      totalQuizzes: 18,
      averageScore: 92.3,
      rank: 3,
      totalStudents: 134,
      points: 2240,
      lastActive: '1 hour ago',
      subjects: [
        { name: 'Mathematics', score: 95, progress: 92 },
        { name: 'Science', score: 94, progress: 88 },
        { name: 'English', score: 89, progress: 85 },
        { name: 'History', score: 91, progress: 80 }
      ],
      recentActivity: [
        { type: 'quiz', title: 'Algebra Basics', score: 95, date: '2024-01-09' },
        { type: 'quiz', title: 'Science Fundamentals', score: 94, date: '2024-01-08' },
        { type: 'achievement', title: 'Perfect Score Badge', date: '2024-01-07' }
      ],
      stats: {
        studyHours: 38,
        achievements: 15,
        streak: 12
      }
    }
  ]

  const getGradeColor = (score) => {
    if (score >= 90) return 'text-green-600 bg-green-100'
    if (score >= 80) return 'text-blue-600 bg-blue-100'
    if (score >= 70) return 'text-yellow-600 bg-yellow-100'
    return 'text-red-600 bg-red-100'
  }

  const ChildModal = ({ child, onClose }) => {
    if (!child) return null

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-gray-900">Child Profile Details</h3>
              <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                <MoreVertical className="w-6 h-6" />
              </button>
            </div>
          </div>
          
          <div className="p-6 space-y-6">
            {/* Child Info */}
            <div className="flex items-center space-x-6">
              <div className="w-20 h-20 bg-blue-600 text-white rounded-full flex items-center justify-center text-2xl font-bold">
                {child.avatar}
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold text-gray-900">{child.name}</h2>
                <p className="text-gray-600">{child.grade} • {child.school}</p>
                <p className="text-sm text-gray-500">Age: {child.age} • Last active: {child.lastActive}</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{child.points}</div>
                <div className="text-sm text-gray-600">Total Points</div>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-4 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <Book className="w-6 h-6 text-blue-600 mx-auto mb-2" />
                <div className="text-lg font-bold text-gray-900">{child.totalQuizzes}</div>
                <div className="text-sm text-gray-600">Quizzes</div>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <Trophy className="w-6 h-6 text-green-600 mx-auto mb-2" />
                <div className="text-lg font-bold text-gray-900">{child.averageScore}%</div>
                <div className="text-sm text-gray-600">Avg Score</div>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <Award className="w-6 h-6 text-purple-600 mx-auto mb-2" />
                <div className="text-lg font-bold text-gray-900">{child.stats.achievements}</div>
                <div className="text-sm text-gray-600">Achievements</div>
              </div>
              <div className="text-center p-4 bg-orange-50 rounded-lg">
                <Clock className="w-6 h-6 text-orange-600 mx-auto mb-2" />
                <div className="text-lg font-bold text-gray-900">{child.stats.studyHours}h</div>
                <div className="text-sm text-gray-600">Study Time</div>
              </div>
            </div>

            {/* Subjects Performance */}
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Subject Performance</h4>
              <div className="grid grid-cols-2 gap-4">
                {child.subjects.map((subject, index) => (
                  <div key={index} className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h5 className="font-medium text-gray-900">{subject.name}</h5>
                      <span className={`px-2 py-1 rounded-full text-sm font-medium ${getGradeColor(subject.score)}`}>
                        {subject.score}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="h-2 rounded-full bg-blue-500"
                        style={{ width: `${subject.progress}%` }}
                      ></div>
                    </div>
                    <div className="text-sm text-gray-600 mt-1">Progress: {subject.progress}%</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Activity */}
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h4>
              <div className="space-y-3">
                {child.recentActivity.map((activity, index) => (
                  <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{activity.title}</p>
                      <p className="text-sm text-gray-600">{activity.type}</p>
                    </div>
                    {activity.score && (
                      <span className="text-sm font-medium text-blue-600">{activity.score}%</span>
                    )}
                    <span className="text-sm text-gray-500">{activity.date}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex space-x-3 pt-4 border-t border-gray-200">
              <button 
                onClick={onClose}
                className="flex-1 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                Close
              </button>
              <button className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                View Full Report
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Children Profiles</h1>
          <p className="text-gray-600 mt-1">Monitor and manage your children's learning profiles</p>
        </div>
        <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
          <Plus className="w-4 h-4" />
          <span>Add Child</span>
        </button>
      </div>

      {/* Children Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {children.map((child) => (
          <div key={child.id} className="bg-white rounded-xl p-6 card-shadow hover:card-shadow-lg transition-all duration-200">
            {/* Child Header */}
            <div className="flex items-center space-x-4 mb-6">
              <div className="w-16 h-16 bg-blue-600 text-white rounded-full flex items-center justify-center text-xl font-bold">
                {child.avatar}
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-gray-900">{child.name}</h3>
                <p className="text-gray-600">{child.grade} • {child.school}</p>
                <div className="flex items-center space-x-4 mt-1">
                  <span className="text-sm text-green-600 font-medium">{child.points} pts</span>
                  <span className="text-sm text-gray-500">{child.lastActive}</span>
                </div>
              </div>
              <div className="flex space-x-2">
                <button 
                  onClick={() => {setSelectedChild(child); setShowModal(true)}}
                  className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  <Eye className="w-5 h-5" />
                </button>
                <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
                  <Edit className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <Book className="w-5 h-5 text-blue-600 mx-auto mb-1" />
                <div className="font-semibold text-gray-900">{child.totalQuizzes}</div>
                <div className="text-xs text-gray-600">Quizzes</div>
              </div>
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <Target className="w-5 h-5 text-green-600 mx-auto mb-1" />
                <div className="font-semibold text-gray-900">{child.averageScore}%</div>
                <div className="text-xs text-gray-600">Avg Score</div>
              </div>
              <div className="text-center p-3 bg-purple-50 rounded-lg">
                <Trophy className="w-5 h-5 text-purple-600 mx-auto mb-1" />
                <div className="font-semibold text-gray-900">#{child.rank}</div>
                <div className="text-xs text-gray-600">Rank</div>
              </div>
            </div>

            {/* Subject Progress */}
            <div className="mb-6">
              <h4 className="font-medium text-gray-900 mb-3">Top Subjects</h4>
              <div className="space-y-2">
                {child.subjects.slice(0, 3).map((subject, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">{subject.name}</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-16 bg-gray-200 rounded-full h-2">
                        <div 
                          className="h-2 rounded-full bg-blue-500"
                          style={{ width: `${subject.progress}%` }}
                        ></div>
                      </div>
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${getGradeColor(subject.score)}`}>
                        {subject.score}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Activity */}
            <div className="mb-4">
              <h4 className="font-medium text-gray-900 mb-3">Recent Activity</h4>
              <div className="space-y-2">
                {child.recentActivity.slice(0, 2).map((activity, index) => (
                  <div key={index} className="flex items-center space-x-2 text-sm">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span className="text-gray-600 flex-1">{activity.title}</span>
                    {activity.score && (
                      <span className="text-blue-600 font-medium">{activity.score}%</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => {setSelectedChild(child); setShowModal(true)}}
                className="flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Eye className="w-4 h-4" />
                <span>View Profile</span>
              </button>
              <button className="flex items-center justify-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                <Activity className="w-4 h-4" />
                <span>View Progress</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Overall Stats */}
      <div className="bg-white rounded-xl p-6 card-shadow">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Overall Statistics</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <User className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900">2</div>
            <div className="text-sm text-gray-600">Children Monitored</div>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <Book className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900">42</div>
            <div className="text-sm text-gray-600">Total Quizzes</div>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <TrendingUp className="w-8 h-8 text-purple-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900">89.9%</div>
            <div className="text-sm text-gray-600">Average Performance</div>
          </div>
          <div className="text-center p-4 bg-orange-50 rounded-lg">
            <Star className="w-8 h-8 text-orange-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-gray-900">4,090</div>
            <div className="text-sm text-gray-600">Total Rewards</div>
          </div>
        </div>
      </div>

      {/* Child Details Modal */}
      {showModal && (
        <ChildModal 
          child={selectedChild} 
          onClose={() => {setShowModal(false); setSelectedChild(null)}} 
        />
      )}
    </div>
  )
}

export default ChildrenProfiles