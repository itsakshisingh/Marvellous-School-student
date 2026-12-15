/**
 * Marvellous LMS - Complete API Integration
 * Teacher & Student Module APIs
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://marvellousbackend.blueheavenspa.com/api';

// Helper function to get token
const getToken = () => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  return user?.accessToken || user?.token || localStorage.getItem('accessToken');
};

// Helper function to create headers
const getHeaders = (includeContentType = true) => {
  const headers = {
    'Authorization': `Bearer ${getToken()}`
  };
  if (includeContentType) {
    headers['Content-Type'] = 'application/json';
  }
  return headers;
};

// Helper function for API calls
const apiCall = async (endpoint, method = 'GET', body = null, isFormData = false) => {
  const config = {
    method,
    headers: getHeaders(!isFormData)
  };

  if (body) {
    config.body = isFormData ? body : JSON.stringify(body);
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || 'API request failed');
  }

  return data;
};

// ==========================================
// TEACHER MODULE APIs
// ==========================================

export const teacherAPI = {
  // 1. PERMISSIONS
  getMyPermissions: () => apiCall('/teacher/permissions'),

  // 2. ASSIGNMENTS
  getMyAssignments: () => apiCall('/teacher/assignments'),
  getAssignedClasses: () => apiCall('/teacher/assigned-classes'),
  getAssignedSubjects: () => apiCall('/teacher/assigned-subjects'),
  getAssignedCategories: () => apiCall('/teacher/assigned-categories'),
  getAssignedBatches: () => apiCall('/teacher/assigned-batches'),

  // 3. EXAM MANAGEMENT
  createExam: (data) => apiCall('/teacher/exams/create', 'POST', data),
  getMyExams: (params) => {
    const query = new URLSearchParams(params).toString();
    return apiCall(`/teacher/exams/my?${query}`);
  },
  updateExam: (examId, data) => apiCall(`/teacher/exams/${examId}/update`, 'PUT', data),
  deleteExam: (examId) => apiCall(`/teacher/exams/${examId}/delete`, 'DELETE'),
  publishExam: (examId) => apiCall(`/teacher/exams/${examId}/publish`, 'POST'),
  getExamDetails: (examId) => apiCall(`/teacher/exams/${examId}/details`),
  
  // 4. LIVE MONITORING
  getLiveExamAttempts: (examId) => apiCall(`/teacher/exams/${examId}/live`),
  getStudentAttemptDetails: (examId, studentId) => 
    apiCall(`/teacher/exams/${examId}/student/${studentId}`),
  terminateAttempt: (attemptId, reason) => 
    apiCall(`/teacher/attempts/${attemptId}/terminate`, 'POST', { reason }),
  extendTime: (attemptId, extraMinutes) => 
    apiCall(`/teacher/attempts/${attemptId}/extend-time`, 'POST', { extraMinutes }),
  viewLiveResponse: (attemptId, questionId) => 
    apiCall(`/teacher/attempts/${attemptId}/question/${questionId}/response`),
  
  // 5. EXAM STATISTICS
  getExamStatistics: (examId) => apiCall(`/teacher/exams/${examId}/statistics`),
  
  // 6. SUBMISSIONS & EVALUATION
  getExamSubmissions: (examId, params) => {
    const query = new URLSearchParams(params).toString();
    return apiCall(`/teacher/exams/${examId}/submissions?${query}`);
  },
  evaluateSubmission: (attemptId, data) => 
    apiCall(`/teacher/evaluate/${attemptId}`, 'POST', data),
  bulkEvaluate: (examId, data) => 
    apiCall(`/teacher/evaluate/bulk/${examId}`, 'POST', data),
  
  // 7. RESULTS
  publishResults: (examId, data) => 
    apiCall(`/teacher/results/publish/${examId}`, 'POST', data),
  updateResult: (resultId, data) => 
    apiCall(`/teacher/results/${resultId}/update`, 'PUT', data),
  getExamResults: (examId, params) => {
    const query = new URLSearchParams(params).toString();
    return apiCall(`/teacher/results/exam/${examId}?${query}`);
  },
  
  // 8. STUDENT PERFORMANCE
  getClassPerformance: (classId) => 
    apiCall(`/teacher/performance/class/${classId}`),
  getStudentPerformance: (studentId) => 
    apiCall(`/teacher/performance/student/${studentId}`),
  getSubjectWisePerformance: (subjectId) => 
    apiCall(`/teacher/performance/subject/${subjectId}`),
  getWeakAreas: (params) => {
    const query = new URLSearchParams(params).toString();
    return apiCall(`/teacher/performance/weak-areas?${query}`);
  },
  compareStudents: (studentIds) => 
    apiCall('/teacher/performance/compare', 'POST', { studentIds }),
  
  // 9. PAYMENT TRACKING
  getMyCollections: (params) => {
    const query = new URLSearchParams(params).toString();
    return apiCall(`/teacher/payments/collections?${query}`);
  },
  getExamPayments: (examId) => 
    apiCall(`/teacher/payments/exam/${examId}`),
  getPendingPayments: (examId) => 
    apiCall(`/teacher/payments/exam/${examId}/pending`),
  sendPaymentReminder: (examId, studentIds) => 
    apiCall(`/teacher/payments/reminder/${examId}`, 'POST', { studentIds }),
  
  // 10. COMMUNICATION
  sendAnnouncement: (data) => 
    apiCall('/teacher/announcements/send', 'POST', data),
  getMyAnnouncements: (params) => {
    const query = new URLSearchParams(params).toString();
    return apiCall(`/teacher/announcements?${query}`);
  },
  sendMessage: (data) => 
    apiCall('/teacher/messages/send', 'POST', data),
  getMyMessages: (params) => {
    const query = new URLSearchParams(params).toString();
    return apiCall(`/teacher/messages?${query}`);
  },
  createNotification: (data) => 
    apiCall('/teacher/notifications/create', 'POST', data),
  
  // 11. REWARDS
  manageReward: (examId, data) => 
    apiCall(`/teacher/rewards/${examId}`, 'POST', data),
  getExamRewards: (examId) => 
    apiCall(`/teacher/rewards/${examId}`),
  distributeRewards: (examId) => 
    apiCall(`/teacher/rewards/${examId}/distribute`, 'POST'),
  
  // 12. STUDENTS UNDER SUPERVISION
  getMyStudents: (params) => {
    const query = new URLSearchParams(params).toString();
    return apiCall(`/teacher/students?${query}`);
  },
  getStudentDetails: (studentId) => 
    apiCall(`/teacher/students/${studentId}`),
  getStudentExamHistory: (studentId) => 
    apiCall(`/teacher/students/${studentId}/exam-history`),
  
  // 13. CONTENT MANAGEMENT
  manageCategory: (data) => 
    apiCall('/teacher/categories', 'POST', data),
  manageSubject: (data) => 
    apiCall('/teacher/subjects', 'POST', data),
  uploadStudyMaterial: (data) => 
    apiCall('/teacher/materials/upload', 'POST', data, true),
  
  // 14. REPORTING
  downloadReport: (type, params) => {
    const query = new URLSearchParams(params).toString();
    return apiCall(`/teacher/reports/${type}?${query}`);
  },
  exportResults: (examId, format) => 
    apiCall(`/teacher/reports/results/${examId}?format=${format}`),
  
  // 15. STUDENT MANAGEMENT
  getStudents: () => apiCall('/teacher/students'),
  getStudentsByClass: (classId) => apiCall(`/teacher/students-by-class/${classId}`),
  getStudentsByCategory: (categoryId) => apiCall(`/teacher/students-by-category/${categoryId}`),
  getStudentsBySubject: (subjectId) => apiCall(`/teacher/students-by-subject/${subjectId}`),
  filterStudents: (params) => {
    const query = new URLSearchParams(params).toString();
    return apiCall(`/teacher/filter-students?${query}`);
  },
  
  // 16. LIVE MONITORING
  getLiveExams: () => apiCall('/teacher/live-exams'),
  monitorExam: (examId) => apiCall(`/teacher/monitor-exam/${examId}`),
  getSuspiciousActivities: (examId) => apiCall(`/teacher/suspicious-activities/${examId}`),
  
  // 17. MANUAL EVALUATION
  getPendingEvaluations: () => apiCall('/teacher/pending-evaluations'),
  getAttemptForEvaluation: (attemptId) => apiCall(`/teacher/evaluation/${attemptId}`),
  submitManualEvaluation: (attemptId, data) => apiCall(`/teacher/evaluate/${attemptId}`, 'POST', data),
  
  // 18. FEEDBACK & REMARKS
  addStudentFeedback: (studentId, data) => apiCall(`/teacher/feedback/${studentId}`, 'POST', data),
  getStudentFeedbacks: (studentId) => apiCall(`/teacher/feedback/${studentId}`),
  
  // 19. WEAK TOPICS ANALYSIS
  getWeakTopicsAnalysis: (studentId) => apiCall(`/teacher/weak-topics/${studentId}`),
  
  // 20. PAYMENT COLLECTION
  recordPayment: (data) => apiCall('/teacher/record-payment', 'POST', data),
  getPaymentHistory: () => apiCall('/teacher/payment-history'),
  
  // 21. COMMUNICATION SYSTEM
  sendNotificationToStudents: (data) => apiCall('/teacher/send-notification', 'POST', data),
  sendExamReminder: (data) => apiCall('/teacher/send-exam-reminder', 'POST', data),
  notifyParents: (data) => apiCall('/teacher/notify-parents', 'POST', data),
  
  // 22. REWARDS MANAGEMENT
  assignRewardToExam: (examId, data) => apiCall(`/teacher/assign-reward/${examId}`, 'POST', data),
  getExamRewardsDetails: (examId) => apiCall(`/teacher/exam-rewards/${examId}`),
  
  // 23. CATEGORY & SUBCATEGORY MANAGEMENT
  createCategory: (data) => apiCall('/teacher/create-category', 'POST', data),
  createSubCategory: (data) => apiCall('/teacher/create-subcategory', 'POST', data),
  
  // 24. REPORT EXPORT
  exportClassReport: (params) => {
    const query = new URLSearchParams(params).toString();
    return apiCall(`/teacher/export-class-report?${query}`);
  },
  exportStudentReport: (studentId, params) => {
    const query = new URLSearchParams(params).toString();
    return apiCall(`/teacher/export-student-report/${studentId}?${query}`);
  },
  
  // 25. DASHBOARD & ANALYTICS
  getRecentQuizzes: () => apiCall('/teacher/recent-quizzes'),
  getUpcomingExams: () => apiCall('/teacher/upcoming-exams'),
  
  // 26. LEARNING RESOURCES MANAGEMENT
  uploadResource: (formData) => 
    apiCall('/learning-resources/', 'POST', formData, true),
  getAllResources: (params) => {
    const query = new URLSearchParams(params).toString();
    return apiCall(`/learning-resources/all?${query}`);
  },
  getMyResources: (params) => {
    const query = new URLSearchParams(params).toString();
    return apiCall(`/learning-resources/my?${query}`);
  },
  getResourceById: (resourceId) => 
    apiCall(`/learning-resources/${resourceId}`),
  updateResource: (resourceId, data) => 
    apiCall(`/learning-resources/${resourceId}`, 'PUT', data),
  deleteResource: (resourceId) => 
    apiCall(`/learning-resources/${resourceId}`, 'DELETE'),
  downloadResource: async (resourceId) => {
    const token = getToken();
    const response = await fetch(`${API_BASE_URL}/learning-resources/${resourceId}/download`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to download resource');
    return await response.blob();
  },
  getResourceStats: () => apiCall('/learning-resources/stats'),
  
  // 27. EVENTS & ACTIVITIES MANAGEMENT
  createEvent: (data) => apiCall('/events', 'POST', data),
  getAllEvents: (params) => {
    const query = params ? new URLSearchParams(params).toString() : '';
    return apiCall(`/events${query ? '?' + query : ''}`);
  },
  getEventById: (eventId) => apiCall(`/events/${eventId}`),
  updateEvent: (eventId, data) => apiCall(`/events/${eventId}`, 'PUT', data),
  deleteEvent: (eventId) => apiCall(`/events/${eventId}`, 'DELETE'),
  getEventStats: () => apiCall('/events/stats'),
  getEventRegistrations: (eventId) => apiCall(`/events/${eventId}/registrations`),
  publishEventResults: (eventId, data) => apiCall(`/events/${eventId}/results`, 'POST', data),
  getEventResults: (eventId) => apiCall(`/events/${eventId}/results`),
  issueCertificate: (resultId) => apiCall(`/events/results/${resultId}/certificate`, 'POST'),
};

// ==========================================
// STUDENT MODULE APIs
// ==========================================

export const studentAPI = {
  // 1. DASHBOARD
  getDashboardStats: () => apiCall('/students/dashboard'),
  getDashboardOverview: () => apiCall('/students/dashboard/overview'),
  
  // 2. PROFILE MANAGEMENT
  getProfile: () => apiCall('/students/profile'),
  updateProfile: (data) => apiCall('/students/profile', 'PUT', data),
  changePassword: (passwords) => 
    apiCall('/students/profile/change-password', 'POST', passwords),
  updateEmail: (email) => 
    apiCall('/students/profile/email', 'PUT', { newEmail: email }),
  updateMobile: (data) => 
    apiCall('/students/profile/mobile', 'PUT', data),
  uploadProfilePhoto: (formData) => 
    apiCall('/students/profile/photo', 'POST', formData, true),
  getLinkedParent: () => apiCall('/students/profile/parent'),
  
  // 3. EXAM MANAGEMENT
  getUpcomingExams: () => apiCall('/students/exams/upcoming'),
  getLiveExams: () => apiCall('/students/exams/live'),
  getPastExams: () => apiCall('/students/exams/past'),
  downloadAdmitCard: (examId) => {
    window.open(`${API_BASE_URL}/students/exams/${examId}/admit-card`, '_blank');
  },
  
  // 4. PERFORMANCE TRACKING
  getQuestionAnalytics: (attemptId) => 
    apiCall(`/students/performance/question-analytics/${attemptId}`),
  getOverallPerformance: () => apiCall('/students/performance/overall'),
  
  // 5. RESULTS & REPORTS
  getResult: (examId) => apiCall(`/students/results/exam/${examId}`),
  getDetailedReport: (attemptId) => 
    apiCall(`/students/results/detailed/${attemptId}`),
  downloadResultPDF: (resultId) => {
    window.open(`${API_BASE_URL}/students/results/${resultId}/download`, '_blank');
  },
  
  // 6. EVENTS & ACTIVITIES
  getUpcomingEvents: () => apiCall('/events?status=upcoming'),
  getAllEvents: (params) => {
    const query = params ? new URLSearchParams(params).toString() : '';
    return apiCall(`/events${query ? '?' + query : ''}`);
  },
  getEventById: (eventId) => apiCall(`/events/${eventId}`),
  registerForEvent: (eventId, data = {}) => 
    apiCall(`/events/${eventId}/register`, 'POST', data),
  getMyRegistrations: () => apiCall('/events/my/registrations'),
  cancelRegistration: (registrationId) => 
    apiCall(`/events/registrations/${registrationId}/cancel`, 'PATCH'),
  getEventResults: (eventId) => apiCall(`/events/${eventId}/results`),
  getMyResults: () => apiCall('/events/my/results'),
  claimPrize: (resultId) => 
    apiCall(`/events/results/${resultId}/claim-prize`, 'PATCH'),
  downloadCertificate: async (resultId) => {
    const token = getToken();
    const response = await fetch(`${API_BASE_URL}/events/results/${resultId}/certificate/download`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to download certificate');
    return await response.blob();
  },
  
  // 7. LEARNING RESOURCES
  getStudyMaterials: () => apiCall('/students/resources/study-materials'),
  getLearningResources: (params) => {
    const query = new URLSearchParams(params).toString();
    return apiCall(`/learning-resources/student?${query}`);
  },
  getResourceById: (resourceId) => 
    apiCall(`/learning-resources/${resourceId}`),
  downloadResource: async (resourceId) => {
    const token = getToken();
    const response = await fetch(`${API_BASE_URL}/learning-resources/${resourceId}/download`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to download resource');
    return await response.blob();
  },
  
  // 8. PAYMENT SYSTEM
  getPendingFees: () => apiCall('/students/payments/pending'),
  getPaymentHistory: () => apiCall('/students/payments/history'),
  downloadReceipt: (transactionId) => {
    window.open(`${API_BASE_URL}/students/payments/receipt/${transactionId}`, '_blank');
  },
  
  // 9. REWARDS & ACHIEVEMENTS
  getMyRewards: () => apiCall('/students/rewards'),
  getMyCertificates: () => apiCall('/students/certificates'),
  downloadCertificate: async (certificateId) => {
    const token = getToken();
    const response = await fetch(`${API_BASE_URL}/students/certificates/${certificateId}/download`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!response.ok) throw new Error('Failed to download certificate');
    return await response.blob();
  },
  
  // 10. SUPPORT & HELP
  raiseQuery: (data) => apiCall('/students/support/query', 'POST', data),
  getMyQueries: () => apiCall('/students/support/queries'),
  
  // 11. SETTINGS & SECURITY
  getNotificationPreferences: () => apiCall('/students/settings/notifications'),
  updateNotificationPreferences: (preferences) => 
    apiCall('/students/settings/notifications', 'PUT', preferences),
  getActivityLogs: () => apiCall('/students/settings/activity-logs'),
  
  // 12. ONBOARDING
  selectCategories: (categoryIds) => 
    apiCall('/students/select-categories', 'POST', { categoryIds }),
  selectSubCategories: (subCategoryIds) => 
    apiCall('/students/select-subcategories', 'POST', { subCategoryIds }),
  selectSubjects: (subjectIds) => 
    apiCall('/students/select-subjects', 'POST', { subjectIds }),
};

// ==========================================
// COMMON APIs (Already existing)
// ==========================================

export const authAPI = {
  login: (credentials) => apiCall('/auth/login', 'POST', credentials),
  register: (data) => apiCall('/auth/register', 'POST', data),
  logout: () => apiCall('/auth/logout', 'POST'),
  forgotPassword: (email) => apiCall('/auth/forgot-password', 'POST', { email }),
  resetPassword: (token, password) => 
    apiCall('/auth/reset-password', 'POST', { token, password }),
};

export const examAPI = {
  getAllExams: (params) => {
    const query = new URLSearchParams(params).toString();
    return apiCall(`/exams?${query}`);
  },
  getExamById: (examId) => apiCall(`/exams/${examId}`),
  startExam: (examId) => apiCall(`/exams/${examId}/start`, 'POST'),
  submitAnswer: (attemptId, data) => 
    apiCall(`/exam-attempt/${attemptId}/answer`, 'POST', data),
  submitExam: (attemptId) => apiCall(`/exam-attempt/${attemptId}/submit`, 'POST'),
};

export const categoryAPI = {
  getAllCategories: () => apiCall('/categories'),
  getSubCategories: (categoryId) => apiCall(`/categories/${categoryId}/subcategories`),
  getSubjects: (categoryId) => apiCall(`/categories/${categoryId}/subjects`),
};

// Export default object with all APIs
export default {
  teacher: teacherAPI,
  student: studentAPI,
  auth: authAPI,
  exam: examAPI,
  category: categoryAPI,
  baseURL: API_BASE_URL
};
