import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle, Loader, Save, Plus, Trash2, ArrowLeft
} from 'lucide-react';
import { API_BASE_URL } from '../config/api';

export default function CreateQuiz() {
  const navigate = useNavigate();
  const token = localStorage.getItem('accessToken');
  const currentUserId = useMemo(() => {
    try {
      if (!token) return null;
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.id || payload._id || null;
    } catch {
      return null;
    }
  }, [token]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Dropdown data
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [classes, setClasses] = useState([]);
  const [batches, setBatches] = useState([]);
  const [levels, setLevels] = useState([]);
  const [instructions, setInstructions] = useState([]);

  // Inline levels + question picker
  const [inlineLevels, setInlineLevels] = useState([]);
  const [expandedLevelIdx, setExpandedLevelIdx] = useState(null);
  const [allQuestions, setAllQuestions] = useState([]);
  const [myQuestionIds, setMyQuestionIds] = useState(new Set());
  const [questionsLoading, setQuestionsLoading] = useState(false);
  const [inlineQFilter, setInlineQFilter] = useState({
    category: '',
    subCategory: '',
    subject: '',
    search: '',
    onlyMine: false,
  });

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    subCategory: '',
    subject: '',
    instructionTemplate: '',
    duration: 60,
    totalMarks: 100,
    passPercentage: 40,
    negativeMarking: 0,
    fee: 0,
    level: '',
    isCommonExam: false,
    allowedClasses: [],
    batches: [],
    startTime: '',
    endTime: '',
    maxAttempts: 1,
    isMock: false,
    showInstantResult: false,
    fullscreenRequired: false,
    cameraRequired: false,
    microphoneRequired: false,
    levelsEnabled: false,
    totalLevels: 1,
  });

  const authHeaders = () => ({
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  });

  useEffect(() => {
    fetchAllData();
    fetchInlineQuestions();
  }, []);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      const [cRes, scRes, sRes, clRes, bRes, lRes, iRes] = await Promise.all([
        fetch(`${API_BASE_URL}/categories/list`, { headers: authHeaders() }).catch(() => null),
        fetch(`${API_BASE_URL}/sub-categories?includeInactive=true`, { headers: authHeaders() }).catch(() => null),
        fetch(`${API_BASE_URL}/subjects/all`, { headers: authHeaders() }).catch(() => null),
        fetch(`${API_BASE_URL}/classes`, { headers: authHeaders() }).catch(() => null),
        fetch(`${API_BASE_URL}/batches`, { headers: authHeaders() }).catch(() => null),
        fetch(`${API_BASE_URL}/levels`, { headers: authHeaders() }).catch(() => null),
        fetch(`${API_BASE_URL}/instructions/list`, { headers: authHeaders() }).catch(() => null),
      ]);

      if (cRes?.ok) {
        const d = await cRes.json();
        setCategories(Array.isArray(d) ? d : d.categories || []);
      }
      if (scRes?.ok) {
        const d = await scRes.json();
        setSubCategories(Array.isArray(d) ? d : d.subCategories || []);
      }
      if (sRes?.ok) {
        const d = await sRes.json();
        setSubjects(Array.isArray(d) ? d : d.subjects || []);
      }
      if (clRes?.ok) {
        const d = await clRes.json();
        setClasses((Array.isArray(d) ? d : d.classes || []).filter((c) => c.isActive !== false));
      }
      if (bRes?.ok) {
        const d = await bRes.json();
        setBatches((Array.isArray(d) ? d : d.batches || []).filter((b) => b.isActive !== false));
      }
      if (lRes?.ok) {
        const d = await lRes.json();
        setLevels((Array.isArray(d) ? d : d.levels || []).filter((l) => l.isActive !== false));
      }
      if (iRes?.ok) {
        const d = await iRes.json();
        setInstructions(Array.isArray(d) ? d : (d.instructions || d.data || []));
      }
    } catch (err) {
      console.error('Failed to load form options:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchInlineQuestions = async () => {
    try {
      setQuestionsLoading(true);
      const [allRes, myRes] = await Promise.all([
        fetch(`${API_BASE_URL}/questions/filter?limit=500`, { headers: authHeaders() }).catch(() => null),
        fetch(`${API_BASE_URL}/questions/by-teacher`, { headers: authHeaders() }).catch(() => null),
      ]);

      const allList = allRes?.ok ? await allRes.json().then((d) => (Array.isArray(d) ? d : d.questions || [])) : [];
      const myList = myRes?.ok ? await myRes.json().then((d) => (Array.isArray(d) ? d : d.questions || [])) : [];

      const myIds = new Set(myList.map((q) => q._id));
      const mergedMap = new Map();
      // Put teacher's own questions first so they appear at the top
      myList.forEach((q) => mergedMap.set(q._id, q));
      allList.forEach((q) => {
        if (!mergedMap.has(q._id)) mergedMap.set(q._id, q);
      });

      setMyQuestionIds(myIds);
      setAllQuestions(Array.from(mergedMap.values()));
    } catch (err) {
      console.error('Failed to fetch questions:', err);
    } finally {
      setQuestionsLoading(false);
    }
  };

  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
      ...(name === 'category' ? { subCategory: '', subject: '' } : {}),
    }));
  };

  // Inline Level Helpers
  const addInlineLevel = () => {
    const nextOrder = inlineLevels.length + 1;
    setInlineLevels((prev) => [
      ...prev,
      { name: `Level ${nextOrder}`, order: nextOrder, passPercentage: 50, questions: [] },
    ]);
    setExpandedLevelIdx(inlineLevels.length);
  };

  const removeInlineLevel = (idx) => {
    setInlineLevels((prev) => prev.filter((_, i) => i !== idx));
    if (expandedLevelIdx === idx) setExpandedLevelIdx(null);
  };

  const updateInlineLevel = (idx, field, value) => {
    setInlineLevels((prev) =>
      prev.map((lvl, i) => (i === idx ? { ...lvl, [field]: value } : lvl))
    );
  };

  const toggleInlineQuestion = (lvlIdx, qId) => {
    setInlineLevels((prev) => {
      const usedElsewhere = prev.some((l, i) => i !== lvlIdx && l.questions.includes(qId));
      if (usedElsewhere) return prev;
      return prev.map((lvl, i) => {
        if (i !== lvlIdx) return lvl;
        const exists = lvl.questions.includes(qId);
        return {
          ...lvl,
          questions: exists
            ? lvl.questions.filter((id) => id !== qId)
            : [...lvl.questions, qId],
        };
      });
    });
  };

  const filteredInlineQuestions = useMemo(() => {
    return allQuestions.filter((q) => {
      if (inlineQFilter.onlyMine) {
        const creatorId = q.createdBy?._id || q.createdBy;
        const isMine = myQuestionIds.has(q._id) || (currentUserId && creatorId === currentUserId);
        if (!isMine) return false;
      }
      if (inlineQFilter.category && (q.category?._id || q.category) !== inlineQFilter.category) return false;
      if (inlineQFilter.subCategory && (q.subCategory?._id || q.subCategory) !== inlineQFilter.subCategory) return false;
      if (inlineQFilter.subject && (q.subject?._id || q.subject) !== inlineQFilter.subject) return false;
      if (
        inlineQFilter.search &&
        !q.questionText?.toLowerCase().includes(inlineQFilter.search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [allQuestions, inlineQFilter, currentUserId, myQuestionIds]);

  const handleSubmitCreate = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) return alert('Exam Title is required');
    if (!formData.category) return alert('Category is required');
    if (!formData.subject) return alert('Subject is required');

    try {
      setSubmitting(true);

      const dataToSend = {
        ...formData,
        duration: Number(formData.duration) || 60,
        totalMarks: Number(formData.totalMarks) || 0,
        passPercentage: Number(formData.passPercentage) || 40,
        negativeMarking: Number(formData.negativeMarking) || 0,
        fee: Number(formData.fee) || 0,
        maxAttempts: Number(formData.maxAttempts) || 1,
        levelsEnabled: inlineLevels.length > 0 ? true : formData.levelsEnabled,
        totalLevels: inlineLevels.length > 0 ? inlineLevels.length : Number(formData.totalLevels) || 1,
        startTime: formData.startTime ? new Date(formData.startTime).toISOString() : undefined,
        endTime: formData.endTime ? new Date(formData.endTime).toISOString() : undefined,
        level: formData.level || undefined,
        instructionTemplate: formData.instructionTemplate || undefined,
        subCategory: formData.subCategory || undefined,
      };

      if (dataToSend.isCommonExam) {
        delete dataToSend.allowedClasses;
        delete dataToSend.batches;
        delete dataToSend.subCategory;
      } else {
        if (!dataToSend.allowedClasses?.length) delete dataToSend.allowedClasses;
        if (!dataToSend.batches?.length) delete dataToSend.batches;
      }

      Object.keys(dataToSend).forEach(
        (key) => dataToSend[key] === undefined && delete dataToSend[key]
      );

      const res = await fetch(`${API_BASE_URL}/exams/create`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(dataToSend),
      });

      const createdExam = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(createdExam.message || 'Failed to create exam');
      }

      const newExamId = createdExam?._id || createdExam?.exam?._id || createdExam?.data?._id;

      // Create inline levels & assign questions
      if (newExamId && inlineLevels.length > 0) {
        for (const lvl of inlineLevels) {
          try {
            const lvlRes = await fetch(`${API_BASE_URL}/exam-levels/create`, {
              method: 'POST',
              headers: authHeaders(),
              body: JSON.stringify({
                exam: newExamId,
                name: lvl.name,
                order: lvl.order,
                passPercentage: lvl.passPercentage,
              }),
            });
            if (lvlRes.ok) {
              const createdLevel = await lvlRes.json();
              const levelId = createdLevel?._id || createdLevel?.level?._id;
              if (levelId && lvl.questions.length > 0) {
                await fetch(`${API_BASE_URL}/exam-levels/assign-questions`, {
                  method: 'POST',
                  headers: authHeaders(),
                  body: JSON.stringify({ levelId, questions: lvl.questions }),
                });
              }
            }
          } catch (lvlErr) {
            console.error('Error creating inline level:', lvlErr);
          }
        }
      }

      alert('Exam created successfully' + (inlineLevels.length > 0 ? ` with ${inlineLevels.length} level(s)!` : '!'));
      navigate('/my-quizzes');
    } catch (error) {
      console.error('Create exam error:', error);
      alert(error.message || 'Failed to create exam');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader className="w-8 h-8 text-indigo-600 animate-spin" />
        <span className="ml-3 text-sm text-gray-600">Loading exam form...</span>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('/my-quizzes')}
              className="p-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50"
              title="Back to My Quizzes"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <h1 className="text-2xl font-bold text-gray-900">Create New Exam</h1>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Configure exam details, eligibility, scheduling, and levels — same as Admin Exam Builder
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/my-quizzes')}
          className="px-4 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 self-start sm:self-center"
        >
          My Quizzes
        </button>
      </div>

      <form onSubmit={handleSubmitCreate} className="space-y-5">
        {/* 1. Basic Information */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <h3 className="text-base font-bold text-indigo-950 mb-4 pb-2.5 border-b-2 border-indigo-100 flex items-center gap-2">
            <span>📝</span> 1. Basic Information
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Exam Title *</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleFormChange}
                required
                placeholder="e.g., Abacus Level 1 Final Test"
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleFormChange}
                rows={2}
                placeholder="Brief description of the exam"
                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* 2. Category & Subject */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <h3 className="text-base font-bold text-indigo-950 mb-4 pb-2.5 border-b-2 border-indigo-100 flex items-center gap-2">
            <span>📚</span> 2. Category &amp; Subject
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Category *</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleFormChange}
                required
                className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm bg-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              >
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>{cat.name}</option>
                ))}
              </select>
            </div>

            {!formData.isCommonExam && (
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Sub-Category</label>
                <select
                  name="subCategory"
                  value={formData.subCategory}
                  onChange={handleFormChange}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm bg-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                >
                  <option value="">Select Sub-Category</option>
                  {subCategories
                    .filter((sub) => !formData.category || (sub.category?._id || sub.category) === formData.category)
                    .map((sub) => (
                      <option key={sub._id} value={sub._id}>{sub.name}</option>
                    ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Subject *</label>
              <select
                name="subject"
                value={formData.subject}
                onChange={handleFormChange}
                required
                className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm bg-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              >
                <option value="">Select Subject</option>
                {subjects
                  .filter((subj) => !formData.category || (subj.category?._id || subj.category) === formData.category)
                  .map((subj) => (
                    <option key={subj._id} value={subj._id}>{subj.name}</option>
                  ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Instruction Template</label>
              <select
                name="instructionTemplate"
                value={formData.instructionTemplate}
                onChange={handleFormChange}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm bg-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              >
                <option value="">Select Instruction Template</option>
                {instructions
                  .filter((inst) => inst.isActive !== false)
                  .map((inst) => (
                    <option key={inst._id} value={inst._id}>{inst.title}</option>
                  ))}
              </select>
            </div>
          </div>
        </div>

        {/* 3. Exam Configuration */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <h3 className="text-base font-bold text-indigo-950 mb-4 pb-2.5 border-b-2 border-indigo-100 flex items-center gap-2">
            <span>⚙️</span> 3. Exam Configuration
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Duration (min) *</label>
              <input
                type="number"
                name="duration"
                value={formData.duration}
                onChange={handleFormChange}
                min="1"
                required
                className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Total Marks</label>
              <input
                type="number"
                name="totalMarks"
                value={formData.totalMarks}
                onChange={handleFormChange}
                min="0"
                className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Pass Percentage (%)</label>
              <input
                type="number"
                name="passPercentage"
                value={formData.passPercentage}
                onChange={handleFormChange}
                min="0"
                max="100"
                className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Negative Marking</label>
              <input
                type="number"
                name="negativeMarking"
                value={formData.negativeMarking}
                onChange={handleFormChange}
                min="0"
                step="0.25"
                className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Fee (₹)</label>
              <input
                type="number"
                name="fee"
                value={formData.fee}
                onChange={handleFormChange}
                min="0"
                className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* 4. Eligibility & Access */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <h3 className="text-base font-bold text-indigo-950 mb-4 pb-2.5 border-b-2 border-indigo-100 flex items-center gap-2">
            <span>👥</span> 4. Eligibility &amp; Access
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Default Level</label>
              <select
                name="level"
                value={formData.level}
                onChange={handleFormChange}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm bg-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              >
                <option value="">Select Level</option>
                {levels.map((lvl) => (
                  <option key={lvl._id} value={lvl._id}>{lvl.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mb-4">
            <label
              className={`inline-flex items-center gap-2 cursor-pointer px-3.5 py-2 rounded-xl border text-sm font-medium ${
                formData.isCommonExam
                  ? 'bg-indigo-50 border-indigo-300 text-indigo-900'
                  : 'bg-gray-50 border-gray-200 text-gray-700'
              }`}
            >
              <input
                type="checkbox"
                name="isCommonExam"
                checked={formData.isCommonExam}
                onChange={handleFormChange}
                className="w-4 h-4 accent-indigo-600"
              />
              <span>Common Exam (Visible to All Students)</span>
            </label>
          </div>

          {!formData.isCommonExam && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-2">
                  Allowed Classes (Select Multiple)
                </label>
                <div className="flex flex-wrap gap-2">
                  {classes.map((cls) => {
                    const checked = formData.allowedClasses.includes(cls._id);
                    return (
                      <label
                        key={cls._id}
                        className={`inline-flex items-center gap-2 cursor-pointer px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                          checked
                            ? 'bg-indigo-50 border-indigo-500 text-indigo-700'
                            : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            const updated = e.target.checked
                              ? [...formData.allowedClasses, cls._id]
                              : formData.allowedClasses.filter((id) => id !== cls._id);
                            setFormData((prev) => ({ ...prev, allowedClasses: updated }));
                          }}
                          className="w-3.5 h-3.5 accent-indigo-600"
                        />
                        <span>{cls.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-2">
                  Batches / Branches (Select Multiple)
                </label>
                <div className="flex flex-wrap gap-2">
                  {batches.map((batch) => {
                    const checked = formData.batches.includes(batch._id);
                    return (
                      <label
                        key={batch._id}
                        className={`inline-flex items-center gap-2 cursor-pointer px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                          checked
                            ? 'bg-indigo-50 border-indigo-500 text-indigo-700'
                            : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            const updated = e.target.checked
                              ? [...formData.batches, batch._id]
                              : formData.batches.filter((id) => id !== batch._id);
                            setFormData((prev) => ({ ...prev, batches: updated }));
                          }}
                          className="w-3.5 h-3.5 accent-indigo-600"
                        />
                        <span>{batch.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 5. Scheduling & Proctoring */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <h3 className="text-base font-bold text-indigo-950 mb-4 pb-2.5 border-b-2 border-indigo-100 flex items-center gap-2">
            <span>📅</span> 5. Scheduling &amp; Proctoring Settings
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Portal Start Time</label>
              <input
                type="datetime-local"
                name="startTime"
                value={formData.startTime}
                onChange={handleFormChange}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">Portal End Time</label>
              <input
                type="datetime-local"
                name="endTime"
                value={formData.endTime}
                onChange={handleFormChange}
                className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
            {!formData.isMock && (
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">Allowed Attempts</label>
                <input
                  type="number"
                  name="maxAttempts"
                  value={formData.maxAttempts}
                  onChange={handleFormChange}
                  min="1"
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2.5">
            {[
              { name: 'isMock', label: 'Mock Test' },
              { name: 'showInstantResult', label: '⚡ Show Instant Result' },
              { name: 'fullscreenRequired', label: '🖥️ Fullscreen Required' },
              { name: 'cameraRequired', label: '📷 Camera Required' },
              { name: 'microphoneRequired', label: '🎤 Microphone Required' },
            ].map((opt) => (
              <label
                key={opt.name}
                className={`inline-flex items-center gap-2 cursor-pointer px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                  formData[opt.name]
                    ? 'bg-indigo-50 border-indigo-400 text-indigo-800'
                    : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                }`}
              >
                <input
                  type="checkbox"
                  name={opt.name}
                  checked={formData[opt.name]}
                  onChange={handleFormChange}
                  className="w-4 h-4 accent-indigo-600"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* 6. Inline Level & Questions Builder */}
        <div className="border-2 border-indigo-500 rounded-2xl p-6 bg-indigo-50/50 shadow-sm">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h3 className="text-base font-bold text-indigo-800 flex items-center gap-2">
              🏆 6. Create Levels &amp; Add Questions
            </h3>
            <button
              type="button"
              onClick={addInlineLevel}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 shadow-sm"
            >
              <Plus className="w-4 h-4" /> Add Level
            </button>
          </div>

          {inlineLevels.length === 0 ? (
            <div className="text-center text-gray-500 py-6 text-sm">
              No levels yet. Click <strong>+ Add Level</strong> to create Level 1, Level 2, etc., or assign questions later from My Quizzes.
            </div>
          ) : (
            <div className="space-y-3">
              {inlineLevels.map((lvl, idx) => (
                <div key={idx} className="bg-white border border-indigo-200 rounded-xl overflow-hidden">
                  <div className="flex flex-wrap items-center gap-3 px-4 py-3 bg-indigo-100/70">
                    <span className="font-bold text-indigo-800 text-sm">Level {idx + 1}</span>
                    <input
                      type="text"
                      value={lvl.name}
                      onChange={(e) => updateInlineLevel(idx, 'name', e.target.value)}
                      placeholder="Level name"
                      className="flex-1 min-w-[140px] px-3 py-1.5 border border-indigo-200 rounded-lg text-sm bg-white"
                    />
                    <div className="flex items-center gap-1.5">
                      <input
                        type="number"
                        value={lvl.passPercentage}
                        onChange={(e) => updateInlineLevel(idx, 'passPercentage', parseInt(e.target.value, 10) || 0)}
                        min="0"
                        max="100"
                        className="w-16 px-2 py-1.5 border border-indigo-200 rounded-lg text-sm bg-white"
                      />
                      <span className="text-xs text-gray-600">% pass</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setExpandedLevelIdx(expandedLevelIdx === idx ? null : idx)}
                      className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700"
                    >
                      {expandedLevelIdx === idx ? '▲ Hide Questions' : `▼ Questions (${lvl.questions.length})`}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeInlineLevel(idx)}
                      className="p-1.5 rounded-lg bg-rose-500 text-white hover:bg-rose-600"
                      title="Remove Level"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {expandedLevelIdx === idx && (
                    <div className="p-4 space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
                        <input
                          type="text"
                          placeholder="🔍 Search questions..."
                          value={inlineQFilter.search}
                          onChange={(e) => setInlineQFilter((f) => ({ ...f, search: e.target.value }))}
                          className="px-3 py-1.5 border border-gray-300 rounded-lg text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => setInlineQFilter((f) => ({ ...f, onlyMine: !f.onlyMine }))}
                          className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                            inlineQFilter.onlyMine
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                          }`}
                        >
                          {inlineQFilter.onlyMine ? '✓ My Questions Only' : 'My Questions'}
                        </button>
                        <select
                          value={inlineQFilter.category}
                          onChange={(e) => setInlineQFilter((f) => ({ ...f, category: e.target.value, subCategory: '', subject: '' }))}
                          className="px-2.5 py-1.5 border border-gray-300 rounded-lg text-xs bg-white"
                        >
                          <option value="">All Categories</option>
                          {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                        </select>
                        <select
                          value={inlineQFilter.subCategory}
                          onChange={(e) => setInlineQFilter((f) => ({ ...f, subCategory: e.target.value, subject: '' }))}
                          className="px-2.5 py-1.5 border border-gray-300 rounded-lg text-xs bg-white"
                        >
                          <option value="">All SubCategories</option>
                          {subCategories
                            .filter((s) => !inlineQFilter.category || (s.category?._id || s.category) === inlineQFilter.category)
                            .map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
                        </select>
                        <select
                          value={inlineQFilter.subject}
                          onChange={(e) => setInlineQFilter((f) => ({ ...f, subject: e.target.value }))}
                          className="px-2.5 py-1.5 border border-gray-300 rounded-lg text-xs bg-white"
                        >
                          <option value="">All Subjects</option>
                          {subjects
                            .filter((s) => !inlineQFilter.category || (s.category?._id || s.category) === inlineQFilter.category)
                            .map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
                        </select>
                      </div>

                      <div className="max-h-64 overflow-y-auto border border-gray-200 rounded-xl divide-y divide-gray-100">
                        {questionsLoading ? (
                          <div className="py-6 text-center text-xs text-gray-400">Loading questions...</div>
                        ) : filteredInlineQuestions.length === 0 ? (
                          <div className="py-6 text-center text-xs text-gray-400">No questions found.</div>
                        ) : (
                          filteredInlineQuestions.map((q) => {
                            const selected = lvl.questions.includes(q._id);
                            const usedInOtherLevelIdx = inlineLevels.findIndex(
                              (otherLvl, otherIdx) => otherIdx !== idx && otherLvl.questions.includes(q._id)
                            );
                            const isUsedElsewhere = usedInOtherLevelIdx !== -1;
                            const isMine = myQuestionIds.has(q._id) || (currentUserId && (q.createdBy?._id || q.createdBy) === currentUserId);
                            return (
                              <label
                                key={q._id}
                                className={`flex items-start gap-2.5 p-3 text-xs ${
                                  isUsedElsewhere
                                    ? 'bg-gray-100 opacity-60 cursor-not-allowed'
                                    : selected
                                    ? 'bg-indigo-50 cursor-pointer'
                                    : 'bg-white hover:bg-gray-50 cursor-pointer'
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={selected}
                                  disabled={isUsedElsewhere}
                                  onChange={() => toggleInlineQuestion(idx, q._id)}
                                  className="mt-0.5 accent-indigo-600 disabled:cursor-not-allowed"
                                />
                                <div className="flex-1 min-w-0">
                                  <p className="text-gray-900 font-medium line-clamp-2">{q.questionText}</p>
                                  <div className="flex flex-wrap gap-1.5 mt-1">
                                    {isMine && (
                                      <span className="px-1.5 py-0.5 rounded bg-purple-100 text-purple-700 text-[11px] font-semibold">
                                        My Question
                                      </span>
                                    )}
                                    {isUsedElsewhere && (
                                      <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[11px] font-semibold">
                                        Added in Level {usedInOtherLevelIdx + 1}
                                      </span>
                                    )}
                                    {q.category?.name && (
                                      <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-700 text-[11px]">
                                        {q.category.name}
                                      </span>
                                    )}
                                    {q.difficulty && (
                                      <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[11px]">
                                        {q.difficulty}
                                      </span>
                                    )}
                                    {q.marks && (
                                      <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 text-[11px]">
                                        {q.marks} marks
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </label>
                            );
                          })
                        )}
                      </div>
                      <p className="text-xs text-gray-500">
                        {lvl.questions.length} question{lvl.questions.length !== 1 ? 's' : ''} selected for this level
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sticky Submit Footer */}
        <div className="flex items-center justify-end gap-3 bg-white p-4 rounded-2xl border border-gray-200 shadow-sm sticky bottom-4">
          <button
            type="button"
            onClick={() => navigate('/my-quizzes')}
            className="px-5 py-2.5 rounded-xl border border-gray-300 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-sm font-semibold hover:from-indigo-700 hover:to-purple-700 disabled:opacity-60 shadow-md"
          >
            {submitting ? (
              <>
                <Loader className="w-4 h-4 animate-spin" /> Creating...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Create Exam{inlineLevels.length > 0 ? ` with ${inlineLevels.length} Level(s)` : ''}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
