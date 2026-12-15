import { useEffect, useState, useMemo } from 'react';
import { BookOpen, Search, Clock, Award, Loader, RefreshCw } from 'lucide-react';
import { API_BASE_URL } from '../config/api';

const EXAMS_PER_PAGE = 9;

export default function ManagerExams() {
  const [exams, setExams] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [teacherFilter, setTeacherFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);

  const fetchExams = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('accessToken');
      const res = await fetch(`${API_BASE_URL}/institutions/my-institution`, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      });
      if (res.ok) {
        const data = await res.json();
        setExams(data?.exams || []);
        setTeachers(data?.teachers || []);
      }
    } catch (err) {
      console.error('Error loading school exams:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExams();
  }, []);

  const filteredExams = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return exams.filter((e) => {
      const cId = e.createdBy?._id || e.createdBy;
      if (teacherFilter !== 'all' && String(cId) !== String(teacherFilter)) return false;
      if (q) {
        const hay = `${e.title} ${e.category?.name || ''} ${e.subject?.name || ''} ${e.createdBy?.name || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [exams, searchTerm, teacherFilter]);

  const totalPages = Math.ceil(filteredExams.length / EXAMS_PER_PAGE);
  const safePage = totalPages > 0 ? Math.min(currentPage, totalPages) : 1;
  const paginatedExams = filteredExams.slice((safePage - 1) * EXAMS_PER_PAGE, safePage * EXAMS_PER_PAGE);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader className="w-8 h-8 text-purple-600 animate-spin" />
        <span className="ml-3 text-sm text-gray-600">Loading school exams...</span>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-10">
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-purple-600" />
            School Exams ({filteredExams.length})
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            All exams created by your school&apos;s teachers
          </p>
        </div>
        <button
          onClick={fetchExams}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 self-start sm:self-center"
        >
          <RefreshCw className="w-4 h-4" /> Refresh
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            placeholder="Search exams by title, subject, or teacher..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-xl outline-none"
          />
        </div>
        <select
          value={teacherFilter}
          onChange={(e) => { setTeacherFilter(e.target.value); setCurrentPage(1); }}
          className="px-3 py-2 text-sm border border-gray-200 rounded-xl bg-white outline-none"
        >
          <option value="all">All Teachers</option>
          {teachers.map((t) => (
            <option key={t._id} value={t._id}>{t.name}</option>
          ))}
        </select>
      </div>

      {paginatedExams.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center text-gray-400 text-sm">
          No exams found for your school teachers yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {paginatedExams.map((exam) => (
            <div key={exam._id} className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="font-bold text-gray-900 text-base truncate">{exam.title}</h3>
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize shrink-0 ${
                    exam.isPublished ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                  }`}>
                    {exam.status || (exam.isPublished ? 'Published' : 'Draft')}
                  </span>
                </div>
                <p className="text-xs text-purple-700 font-semibold mb-2">
                  By: {exam.createdBy?.name || 'Teacher'}
                </p>
                <p className="text-xs text-gray-500 mb-3">
                  {exam.category?.name || 'General'} {exam.subject?.name ? `• ${exam.subject.name}` : ''}
                </p>

                <div className="grid grid-cols-3 gap-2 p-2.5 bg-gray-50 rounded-xl text-xs text-center mb-3">
                  <div>
                    <p className="text-gray-400 text-[10px]">Questions</p>
                    <p className="font-bold text-gray-900">{exam.questions?.length || 0}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-[10px]">Duration</p>
                    <p className="font-bold text-gray-900 flex items-center justify-center gap-0.5"><Clock className="w-3 h-3" /> {exam.duration}m</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-[10px]">Marks</p>
                    <p className="font-bold text-gray-900 flex items-center justify-center gap-0.5"><Award className="w-3 h-3" /> {exam.totalMarks || 0}</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 text-[11px]">
                {exam.isCommonExam ? (
                  <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold">Common Exam</span>
                ) : (
                  exam.allowedClasses?.map((c) => (
                    <span key={c._id} className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-medium">{c.name}</span>
                  ))
                )}
                {exam.level?.name && (
                  <span className="px-2 py-0.5 rounded bg-purple-50 text-purple-700 font-medium">{exam.level.name}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="bg-white rounded-2xl border border-gray-200 p-4 flex items-center justify-between text-xs text-gray-500">
          <span>Showing {(safePage - 1) * EXAMS_PER_PAGE + 1}–{Math.min(safePage * EXAMS_PER_PAGE, filteredExams.length)} of {filteredExams.length}</span>
          <div className="flex gap-1.5">
            <button onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={safePage === 1} className="px-3 py-1.5 rounded-lg border disabled:opacity-40">Previous</button>
            <button onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={safePage === totalPages} className="px-3 py-1.5 rounded-lg border disabled:opacity-40">Next</button>
          </div>
        </div>
      )}
    </div>
  );
}
