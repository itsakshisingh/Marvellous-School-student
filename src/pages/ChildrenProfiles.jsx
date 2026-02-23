import { useState, useEffect } from 'react';
import {
  User,
  Book,
  BookOpen,
  Trophy,
  Target,
  Clock,
  Plus,
  Edit,
  Eye,
  MoreVertical,
  Star,
  Award,
  Activity,
  AlertCircle,
  Mail,
  Phone,
  Calendar,
  CheckCircle,
  XCircle,
  Folder,
  Save,
  X,
  Trash2,
} from 'lucide-react';

const API_BASE_URL = 'https://marv.bhoomi.cloud/api'; // ← correct domain from your curl example

// Modal Components (moved outside to prevent re-mounting)
const ChildModal = ({ child, onClose, subjects = [] }) => {
  if (!child) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-xl font-semibold text-gray-900">Child Profile Details</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <MoreVertical className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="flex items-center space-x-6">
            <div className="w-20 h-20 bg-blue-600 text-white rounded-full flex items-center justify-center text-2xl font-bold">
              {child.avatar}
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-900">{child.name}</h2>
              <p className="text-gray-600">{child.role}</p>
              <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                <div className="flex items-center space-x-1">
                  <Mail className="w-4 h-4" />
                  <span>{child.email}</span>
                </div>
                {child.phone !== '—' && (
                  <div className="flex items-center space-x-1">
                    <Phone className="w-4 h-4" />
                    <span>{child.phone}</span>
                  </div>
                )}
              </div>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center mb-1">
                {child.isActive ? (
                  <CheckCircle className="w-6 h-6 text-green-600" />
                ) : (
                  <XCircle className="w-6 h-6 text-red-600" />
                )}
              </div>
              <div className="text-sm text-gray-600">{child.isActive ? 'Active' : 'Inactive'}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-gray-600" />
              <div>
                <div className="text-xs text-gray-500">Date of Birth</div>
                <div className="text-sm font-medium text-gray-900">{child.dob}</div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <User className="w-4 h-4 text-gray-600" />
              <div>
                <div className="text-xs text-gray-500">Age</div>
                <div className="text-sm font-medium text-gray-900">{child.age} years</div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4 text-gray-600" />
              <div>
                <div className="text-xs text-gray-500">Joined</div>
                <div className="text-sm font-medium text-gray-900">{child.createdAt}</div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Folder className="w-4 h-4 text-gray-600" />
              <div>
                <div className="text-xs text-gray-500">Allowed Categories</div>
                <div className="text-sm font-medium text-gray-900">
                  {child.categoryNames && child.categoryNames.length > 0 ? child.categoryNames.length : 0}
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 bg-blue-50 rounded-lg">
            <div className="flex items-center space-x-2 mb-2">
              <Folder className="w-5 h-5 text-blue-600" />
              <h4 className="font-semibold text-gray-900">Allowed Categories</h4>
            </div>
            {child.categoryNames && child.categoryNames.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {child.categoryNames.map((categoryName, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium"
                  >
                    {categoryName}
                  </span>
                ))}
              </div>
            ) : (
              <div className="flex items-center space-x-2 text-gray-600">
                <AlertCircle className="w-4 h-4" />
                <span className="text-sm">No categories assigned</span>
              </div>
            )}
          </div>

          {child.subCategoryNames && child.subCategoryNames.length > 0 && (
            <div className="p-4 bg-purple-50 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <Folder className="w-5 h-5 text-purple-600" />
                <h4 className="font-semibold text-gray-900">Allowed Sub-Categories</h4>
              </div>
              <div className="flex flex-wrap gap-2">
                {child.subCategoryNames.map((subCategoryName, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium"
                  >
                    {subCategoryName}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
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

          {subjects && subjects.length > 0 ? (
            <div className="p-4 bg-green-50 rounded-lg">
              <div className="flex items-center space-x-2 mb-2">
                <BookOpen className="w-5 h-5 text-green-600" />
                <h4 className="font-semibold text-gray-900">Subjects</h4>
              </div>
              <div className="flex flex-wrap gap-2">
                {subjects.map((subject, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium"
                  >
                    {subject.name || subject.subjectName || 'Unknown Subject'}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-6 text-gray-500 italic bg-gray-50 rounded-lg">
              <BookOpen className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p>No subjects assigned yet</p>
            </div>
          )}

          <div className="flex space-x-3 pt-4 border-t border-gray-200">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
            >
              Close
            </button>
            <button className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              View Full Report
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const EditChildModal = ({
  editingChild,
  editFormData,
  setEditFormData,
  editLoading,
  editError,
  onClose,
  onSubmit
}) => {
  if (!editingChild) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-xl font-semibold text-gray-900">Edit Child Profile</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-6 space-y-4">
          {editError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center space-x-2">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
              <p className="text-red-700 text-sm">{editError}</p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Name <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <User className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input
                type="text"
                required
                value={editFormData.name}
                onChange={(e) => setEditFormData(prev => ({ ...prev, name: e.target.value }))}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter child's name"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input
                type="email"
                required
                value={editFormData.email}
                onChange={(e) => setEditFormData(prev => ({ ...prev, email: e.target.value }))}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter email address"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Phone Number
            </label>
            <div className="relative">
              <Phone className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input
                type="tel"
                value={editFormData.phone}
                onChange={(e) => setEditFormData(prev => ({ ...prev, phone: e.target.value }))}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter phone number"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date of Birth
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input
                type="date"
                value={editFormData.dob}
                onChange={(e) => setEditFormData(prev => ({ ...prev, dob: e.target.value }))}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="flex space-x-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              disabled={editLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={editLoading}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-blue-400 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              {editLoading ? (
                <>
                  <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const AddChildModal = ({
  addFormData,
  setAddFormData,
  addLoading,
  addError,
  onClose,
  onSubmit
}) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-xl font-semibold text-gray-900">Add New Child</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-6 space-y-4">
          {addError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center space-x-2">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
              <p className="text-red-700 text-sm">{addError}</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <User className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  required
                  value={addFormData.name}
                  onChange={(e) => setAddFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter child's name"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  required
                  value={addFormData.email}
                  onChange={(e) => setAddFormData(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter email address"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <User className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input
                type="password"
                required
                value={addFormData.password}
                onChange={(e) => setAddFormData(prev => ({ ...prev, password: e.target.value }))}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Create password"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Class
              </label>
              <div className="relative">
                <Book className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={addFormData.className}
                  onChange={(e) => setAddFormData(prev => ({ ...prev, className: e.target.value }))}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., 10th"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                School Name
              </label>
              <div className="relative">
                <Book className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={addFormData.schoolName}
                  onChange={(e) => setAddFormData(prev => ({ ...prev, schoolName: e.target.value }))}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter school name"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="tel"
                  value={addFormData.phone}
                  onChange={(e) => setAddFormData(prev => ({ ...prev, phone: e.target.value }))}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter phone number"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Gender
              </label>
              <select
                value={addFormData.gender}
                onChange={(e) => setAddFormData(prev => ({ ...prev, gender: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date of Birth
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input
                type="date"
                value={addFormData.dob}
                onChange={(e) => setAddFormData(prev => ({ ...prev, dob: e.target.value }))}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="flex space-x-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              disabled={addLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={addLoading}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-blue-400 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              {addLoading ? (
                <>
                  <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                  <span>Creating...</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>Add Child</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const ChildrenProfiles = () => {
  const [children, setChildren] = useState([]);
  const [childrenCategories, setChildrenCategories] = useState([]);
  const [subjectsData, setSubjectsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedChild, setSelectedChild] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingChild, setEditingChild] = useState(null);
  const [editFormData, setEditFormData] = useState({
    name: '',
    email: '',
    phone: '',
    dob: '',
  });
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [addFormData, setAddFormData] = useState({
    name: '',
    email: '',
    password: '',
    className: '',
    schoolName: '',
    phone: '',
    gender: '',
    dob: '',
  });
  const [addLoading, setAddLoading] = useState(false);
  const [addError, setAddError] = useState(null);

  useEffect(() => {
    const fetchChildren = async () => {
      // 1. Get token directly from localStorage
      const storedUser = localStorage.getItem('user');

      if (!storedUser) {
        setError("No user found in local storage. Please log in.");
        setLoading(false);
        return;
      }

      let token;
      try {
        const userData = JSON.parse(storedUser);
        // Try common key names – adjust according to what you actually save
        token = userData.token || userData.accessToken || userData.jwt;
      } catch (e) {
        setError("Invalid user data in local storage.");
        setLoading(false);
        return;
      }

      if (!token) {
        setError("No authentication token found. Please log in again.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const response = await fetch(`${API_BASE_URL}/parents/children`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          if (response.status === 401) {
            setError("Session expired or invalid token. Please log in again.");
          } else {
            setError(`Server responded with status ${response.status}`);
          }
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        if (!data.success || !Array.isArray(data.children)) {
          throw new Error("Unexpected response format");
        }

        // Map API response to UI-expected shape
        const transformed = data.children.map((child) => ({
          id: child._id,
          name: child.name || 'Unnamed Child',
          email: child.email || '—',
          role: child.role || 'student',
          phone: child.phone || '—',
          dob: child.dob ? new Date(child.dob).toLocaleDateString() : '—',
          dobRaw: child.dob || null,
          isActive: child.isActive,
          allowedCategories: child.allowedCategories || [],
          allowedSubCategories: child.allowedSubCategories || [],
          createdAt: child.createdAt ? new Date(child.createdAt).toLocaleDateString() : '—',
          grade: '—',           // not in API response yet
          school: '—',
          age: child.dob ? Math.floor((new Date() - new Date(child.dob)) / (365.25 * 24 * 60 * 60 * 1000)) : '—',
          avatar:
            child.name
              ?.split(' ')
              .map((n) => n[0].toUpperCase())
              .join('')
              .slice(0, 2) || '??',
          totalQuizzes: 0,
          averageScore: 0,
          rank: '—',
          totalStudents: 100,
          points: 0,
          lastActive: '—',
          subjects: [],
          recentActivity: [],
          stats: {
            studyHours: 0,
            achievements: 0,
            streak: 0,
          },
        }));

        setChildren(transformed);
      } catch (err) {
        console.error("Fetch children failed:", err);
        setError(err.message || "Could not load children profiles");
      } finally {
        setLoading(false);
      }
    };

    fetchChildren();
  }, []);

  useEffect(() => {
    const fetchChildrenCategories = async () => {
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
        const response = await fetch(`${API_BASE_URL}/parents/children/allowed-categories`, {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (!response.ok) {
          console.error(`Failed to fetch categories: ${response.status}`);
          return;
        }

        const data = await response.json();
        console.log("Allowed categories response:", data);

        if (data.success && Array.isArray(data.data)) {
          setChildrenCategories(data.data);

          // Update children with their category and subcategory details
          setChildren(prevChildren =>
            prevChildren.map(child => {
              const childData = data.data.find(c => c.studentId === child.id);
              if (childData) {
                return {
                  ...child,
                  categories: childData.categories || [],
                  subCategories: childData.subCategories || [],
                  categoryNames: childData.categories?.map(cat => cat.name) || [],
                  subCategoryNames: childData.subCategories?.map(sub => sub.name) || [],
                };
              }
              return child;
            })
          );
        }
      } catch (err) {
        console.error("Fetch children categories failed:", err);
      }
    };

    // Only fetch categories after children have been loaded
    if (children.length > 0) {
      fetchChildrenCategories();
    }
  }, [children.length]);

  useEffect(() => {
    const fetchSubjects = async () => {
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

  const handleEditClick = (child) => {
    setEditingChild(child);

    // Format DOB to YYYY-MM-DD for input field
    let dobFormatted = '';
    if (child.dobRaw) {
      try {
        const date = new Date(child.dobRaw);
        dobFormatted = date.toISOString().split('T')[0];
      } catch (e) {
        console.error('Error formatting DOB:', e);
      }
    }

    setEditFormData({
      name: child.name || '',
      email: child.email || '',
      phone: child.phone === '—' ? '' : child.phone || '',
      dob: dobFormatted,
    });
    setEditError(null);
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setEditLoading(true);
    setEditError(null);

    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      setEditError("No user found. Please log in again.");
      setEditLoading(false);
      return;
    }

    let token;
    try {
      const userData = JSON.parse(storedUser);
      token = userData.token || userData.accessToken || userData.jwt;
    } catch (e) {
      setEditError("Invalid user data.");
      setEditLoading(false);
      return;
    }

    if (!token) {
      setEditError("No authentication token found.");
      setEditLoading(false);
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/parents/edit-student/${editingChild.id}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: editFormData.name,
          email: editFormData.email,
          phone: editFormData.phone || null,
          dob: editFormData.dob || null,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        // Update the children list with the edited child
        setChildren(prevChildren =>
          prevChildren.map(child =>
            child.id === editingChild.id
              ? {
                ...child,
                name: editFormData.name,
                email: editFormData.email,
                phone: editFormData.phone || '—',
                dob: editFormData.dob || '—',
                age: editFormData.dob ? Math.floor((new Date() - new Date(editFormData.dob)) / (365.25 * 24 * 60 * 60 * 1000)) : '—',
                avatar: editFormData.name
                  ?.split(' ')
                  .map((n) => n[0].toUpperCase())
                  .join('')
                  .slice(0, 2) || '??',
              }
              : child
          )
        );

        setShowEditModal(false);
        setEditingChild(null);
        setEditFormData({ name: '', email: '', phone: '', dob: '' });
      } else {
        throw new Error(data.message || "Failed to update profile");
      }
    } catch (err) {
      console.error("Edit child failed:", err);
      setEditError(err.message || "Could not update child profile");
    } finally {
      setEditLoading(false);
    }
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setAddLoading(true);
    setAddError(null);

    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      setAddError("No user found. Please log in again.");
      setAddLoading(false);
      return;
    }

    let token;
    try {
      const userData = JSON.parse(storedUser);
      token = userData.token || userData.accessToken || userData.jwt;
    } catch (e) {
      setAddError("Invalid user data.");
      setAddLoading(false);
      return;
    }

    if (!token) {
      setAddError("No authentication token found.");
      setAddLoading(false);
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/parents/create-student`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: addFormData.name,
          email: addFormData.email,
          password: addFormData.password,
          className: addFormData.className || undefined,
          schoolName: addFormData.schoolName || undefined,
          phone: addFormData.phone || undefined,
          gender: addFormData.gender || undefined,
          dob: addFormData.dob || undefined,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        // Add the new child to the list
        const newChild = {
          id: data.student._id,
          name: data.student.name || 'Unnamed Child',
          email: data.student.email || '—',
          role: data.student.role || 'student',
          phone: data.student.phone || '—',
          dob: data.student.dob ? new Date(data.student.dob).toLocaleDateString() : '—',
          dobRaw: data.student.dob || null,
          isActive: data.student.isActive,
          allowedCategories: data.student.allowedCategories || [],
          allowedSubCategories: data.student.allowedSubCategories || [],
          createdAt: data.student.createdAt ? new Date(data.student.createdAt).toLocaleDateString() : '—',
          grade: addFormData.className || '—',
          school: addFormData.schoolName || '—',
          age: data.student.dob ? Math.floor((new Date() - new Date(data.student.dob)) / (365.25 * 24 * 60 * 60 * 1000)) : '—',
          avatar:
            data.student.name
              ?.split(' ')
              .map((n) => n[0].toUpperCase())
              .join('')
              .slice(0, 2) || '??',
          totalQuizzes: 0,
          averageScore: 0,
          rank: '—',
          totalStudents: 100,
          points: 0,
          lastActive: '—',
          subjects: [],
          recentActivity: [],
          stats: {
            studyHours: 0,
            achievements: 0,
            streak: 0,
          },
        };

        setChildren(prevChildren => [...prevChildren, newChild]);
        setShowAddModal(false);
        setAddFormData({
          name: '',
          email: '',
          password: '',
          className: '',
          schoolName: '',
          phone: '',
          gender: '',
          dob: '',
        });
      } else {
        throw new Error(data.message || "Failed to create student");
      }
    } catch (err) {
      console.error("Add child failed:", err);
      setAddError(err.message || "Could not create child profile");
    } finally {
      setAddLoading(false);
    }
  };

  const handleDeleteChild = async (childId, childName) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${childName}? This action cannot be undone.`
    );

    if (!confirmDelete) return;

    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      alert("No user found. Please log in again.");
      return;
    }

    let token;
    try {
      const userData = JSON.parse(storedUser);
      token = userData.token || userData.accessToken || userData.jwt;
    } catch (e) {
      alert("Invalid user data.");
      return;
    }

    if (!token) {
      alert("No authentication token found.");
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/parents/delete-child`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ childId }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Failed to delete child: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        // Remove the deleted child from the list
        setChildren(prevChildren =>
          prevChildren.filter(child => child.id !== childId)
        );

        // Also remove from categories if exists
        setChildrenCategories(prevCategories =>
          prevCategories.filter(cat => cat.studentId !== childId)
        );
      } else {
        throw new Error(data.message || "Failed to delete child");
      }
    } catch (err) {
      console.error("Delete child failed:", err);
      alert(err.message || 'Failed to delete child');
    }
  };

  const getGradeColor = (score) => {
    if (score >= 90) return 'text-green-600 bg-green-100';
    if (score >= 80) return 'text-blue-600 bg-blue-100';
    if (score >= 70) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const handleEditModalClose = () => {
    setShowEditModal(false);
    setEditingChild(null);
    setEditError(null);
  };

  const handleAddModalClose = () => {
    setShowAddModal(false);
    setAddError(null);
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-10 w-10 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Loading children's profiles...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center p-6">
        <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center max-w-lg w-full">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-red-800 mb-2">Error</h2>
          <p className="text-red-700">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Children Profiles</h1>
          <p className="text-sm sm:text-base text-gray-600 mt-1">Monitor and manage your children's learning profiles</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center justify-center sm:justify-start space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Plus className="w-4 h-4" />
          <span>Add Child</span>
        </button>
      </div>

      {children.length === 0 ? (
        <div className="bg-white rounded-xl p-6 sm:p-10 text-center shadow-sm">
          <User className="w-12 h-12 sm:w-16 sm:h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg sm:text-xl font-medium text-gray-700">No children found</h3>
          <p className="text-sm sm:text-base text-gray-500 mt-2">Add your children to start tracking their progress.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {children.map((child) => (
            <div
              key={child.id}
              className="bg-white rounded-xl p-4 sm:p-6 shadow hover:shadow-lg transition-all"
            >
              <div className="flex items-center justify-between mb-4 sm:mb-6">
                <div className="flex items-center space-x-3 sm:space-x-4 flex-1 min-w-0">
                  <div className="w-12 h-12 sm:w-16 sm:h-16 bg-blue-600 text-white rounded-full flex items-center justify-center text-lg sm:text-xl font-bold flex-shrink-0">
                    {child.avatar}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-lg sm:text-xl font-semibold text-gray-900 truncate">{child.name}</h3>
                    <p className="text-sm sm:text-base text-gray-600">{child.role}</p>
                    <div className="flex flex-wrap items-center gap-2 sm:gap-4 mt-1 text-xs sm:text-sm">
                      <div className="flex items-center space-x-1 text-gray-500 min-w-0">
                        <Mail className="w-3 h-3 flex-shrink-0" />
                        <span className="truncate">{child.email}</span>
                      </div>
                      {child.isActive ? (
                        <span className="flex items-center space-x-1 text-green-600 font-medium">
                          <CheckCircle className="w-3 h-3" />
                          <span>Active</span>
                        </span>
                      ) : (
                        <span className="flex items-center space-x-1 text-red-600 font-medium">
                          <XCircle className="w-3 h-3" />
                          <span>Inactive</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex space-x-1 sm:space-x-2">
                  <button
                    onClick={() => {
                      setSelectedChild(child);
                      setShowModal(true);
                    }}
                    className="p-1.5 sm:p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded"
                  >
                    <Eye className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                  <button
                    onClick={() => handleEditClick(child)}
                    className="p-1.5 sm:p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded"
                  >
                    <Edit className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                  <button
                    onClick={() => handleDeleteChild(child.id, child.name)}
                    className="p-1.5 sm:p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded"
                  >
                    <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-4 sm:mb-6">
                <div className="text-center p-2 sm:p-3 bg-blue-50 rounded-lg">
                  <Calendar className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 mx-auto mb-1" />
                  <div className="font-semibold text-xs">{child.dob}</div>
                  <div className="text-xs text-gray-600">Date of Birth</div>
                </div>
                <div className="text-center p-2 sm:p-3 bg-green-50 rounded-lg">
                  <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-green-600 mx-auto mb-1" />
                  <div className="font-semibold text-xs">{child.createdAt}</div>
                  <div className="text-xs text-gray-600">Joined</div>
                </div>
                <div className="text-center p-2 sm:p-3 bg-purple-50 rounded-lg">
                  <Folder className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600 mx-auto mb-1" />
                  <div className="font-semibold">
                    {child.categoryNames && child.categoryNames.length > 0 ? child.categoryNames.length : 0}
                  </div>
                  <div className="text-xs text-gray-600">Categories</div>
                </div>
              </div>

              {/* Show category badges in card view */}
              <div className="mb-4">
                <div className="text-xs font-medium text-gray-600 mb-2">Allowed Categories:</div>
                {child.categoryNames && child.categoryNames.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {child.categoryNames.slice(0, 3).map((categoryName, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-medium"
                      >
                        {categoryName}
                      </span>
                    ))}
                    {child.categoryNames.length > 3 && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs font-medium">
                        +{child.categoryNames.length - 3} more
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center space-x-1 text-orange-600">
                    <AlertCircle className="w-3 h-3" />
                    <span className="text-xs font-medium">No categories assigned</span>
                  </div>
                )}
              </div>

              {/* Show subcategory badges */}
              <div className="mb-4">
                <div className="text-xs font-medium text-gray-600 mb-2">Allowed Sub-Categories:</div>
                {child.subCategoryNames && child.subCategoryNames.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {child.subCategoryNames.slice(0, 4).map((subCatName, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs font-medium"
                      >
                        {subCatName}
                      </span>
                    ))}
                    {child.subCategoryNames.length > 4 && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs font-medium">
                        +{child.subCategoryNames.length - 4} more
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center space-x-1 text-orange-600">
                    <AlertCircle className="w-3 h-3" />
                    <span className="text-xs font-medium">No sub-categories assigned</span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                <button
                  onClick={() => {
                    setSelectedChild(child);
                    setShowModal(true);
                  }}
                  className="flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  <Eye className="w-4 h-4" />
                  <span>View Profile</span>
                </button>
                {/* <button className="flex items-center justify-center space-x-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
                  <Activity className="w-4 h-4" />
                  <span>View Progress</span>
                </button> */}
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <ChildModal
          child={selectedChild}
          subjects={subjectsData.find(s => s.studentId === selectedChild?.id)?.subjects || []}
          onClose={() => {
            setShowModal(false);
            setSelectedChild(null);
          }}
        />
      )}

      {showEditModal && (
        <EditChildModal
          editingChild={editingChild}
          editFormData={editFormData}
          setEditFormData={setEditFormData}
          editLoading={editLoading}
          editError={editError}
          onClose={handleEditModalClose}
          onSubmit={handleEditSubmit}
        />
      )}

      {showAddModal && (
        <AddChildModal
          addFormData={addFormData}
          setAddFormData={setAddFormData}
          addLoading={addLoading}
          addError={addError}
          onClose={handleAddModalClose}
          onSubmit={handleAddSubmit}
        />
      )}
    </div>
  );
};

export default ChildrenProfiles;