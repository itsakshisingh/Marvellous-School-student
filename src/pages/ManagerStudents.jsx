import { useEffect, useState, useMemo } from 'react';
import {
  GraduationCap, Search, Eye, X, UserCheck, ClipboardList, Trophy, Loader, RefreshCw
} from 'lucide-react';
import { API_BASE_URL } from '../config/api';

const STUDENTS_PER_PAGE = 10;

export default function ManagerStudents() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [teacherFilter, setTeacherFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('accessToken');
      const res = await fetch(`${API_BASE_URL}/institutions/my-institution`, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      });
      if (res.ok) {
        const data = await res.json();
        setTeachers(data?.teachers || []);
      }
    } catch (err) {
      console.error('Error loading school students:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const allStudents = useMemo(() => {
    const list = [];
    for (const t of teachers) {
      for (const st of (t.students || [])) {
        list.push({
          ...st,
          teacherName: t.name,
          teacherEmail: t.email,
          teacherId: t._id,
        });
      }
    }
    return list;
  }, [teachers]);

  const filteredStudents = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return allStudents.filter((st) => {
      if (teacherFilter !== 'all' && String(st.teacherId) !== String(teacherFilter)) return false;
      if (q) {
        const hay = `${st.name} ${st.email} ${st.phone || ''} ${st.teacherName || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allStudents, searchTerm, teacherFilter]);

  const totalPages = Math.ceil(filteredStudents.length / STUDENTS_PER_PAGE);
  const safePage = totalPages > 0 ? Math.min(currentPage, totalPages) : 1;
  const paginatedStudents = filteredStudents.slice(
    (safePage - 1) * STUDENTS_PER_PAGE,
    safePage * STUDENTS_PER_PAGE
  );

  const formatDate = (d) => {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const calcPct = (score, total) => (!total ? 0 : Math.round((score / total) * 100));

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader className="w-8 h-8 text-purple-600 animate-spin" />
        <span className="ml-3 text-sm text-gray-600">Loading students...</span>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-10">
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-purple-600" />
            School Students ({filteredStudents.length})
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            View all students in your school, their assigned teacher, parent info, exams, and results
          </p>
        </div>
        <button
          onClick={fetchStudents}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 self-start sm:self-center"
        >
          <RefreshCw className="w-4 h-4" /> Refresh
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            placeholder="Search by student name, email, phone, or teacher..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
          />
        </div>
        <select
          value={teacherFilter}
          onChange={(e) => { setTeacherFilter(e.target.value); setCurrentPage(1); }}
          className="px-3 py-2 text-sm border border-gray-200 rounded-xl bg-white outline-none focus:ring-2 focus:ring-purple-500/20"
        >
          <option value="all">All Teachers ({teachers.length})</option>
          {teachers.map((t) => (
            <option key={t._id} value={t._id}>{t.name} ({t.studentsCount || 0})</option>
          ))}
        </select>
      </div>

      {/* Students Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        {paginatedStudents.length === 0 ? (
          <div className="py-16 text-center text-gray-400 text-sm">
            No students found matching your criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-gray-50 text-[11px] text-gray-500 uppercase border-b border-gray-200">
                  <th className="p-3.5">Student</th>
                  <th className="p-3.5">Teacher (Under Whom)</th>
                  <th className="p-3.5">Parent</th>
                  <th className="p-3.5">Class / Batch / Level</th>
                  <th className="p-3.5 text-center">Exams</th>
                  <th className="p-3.5 text-center">Results</th>
                  <th className="p-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {paginatedStudents.map((st) => {
                  const parentLabel = st.parents?.length > 0
                    ? st.parents.map((p) => p.name).join(', ')
                    : (st.fatherName || '—');
                  const latestRes = st.results?.[0];
                  return (
                    <tr key={st._id} className="hover:bg-gray-50/70">
                      <td className="p-3.5">
                        <p className="font-bold text-gray-900">{st.name}</p>
                        <p className="text-[11px] text-gray-500">{st.email}</p>
                        <p className="text-[11px] text-gray-400 font-mono">{st.phone || '—'}</p>
                      </td>
                      <td className="p-3.5">
                        <span className="inline-block px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 font-semibold border border-purple-100">
                          {st.teacherName}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <p className="font-medium text-gray-800">{parentLabel}</p>
                        {st.parents?.[0]?.phone && (
                          <p className="text-[11px] text-gray-500 font-mono">{st.parents[0].phone}</p>
                        )}
                      </td>
                      <td className="p-3.5">
                        <div className="flex flex-wrap gap-1">
                          <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-medium">
                            {st.classId?.name || st.className || '—'}
                          </span>
                          {st.batchId?.name && (
                            <span className="px-2 py-0.5 rounded bg-sky-50 text-sky-700 font-medium">
                              {st.batchId.name}
                            </span>
                          )}
                          {st.levelId?.name && (
                            <span className="px-2 py-0.5 rounded bg-purple-50 text-purple-700 font-medium">
                              {st.levelId.name}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-3.5 text-center">
                        <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold">
                          {st.attemptsCount || 0}
                        </span>
                      </td>
                      <td className="p-3.5 text-center">
                        {latestRes ? (
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold">
                            {latestRes.score}/{latestRes.totalMarks} ({calcPct(latestRes.score, latestRes.totalMarks)}%)
                          </span>
                        ) : (
                          <span className="text-gray-400">0 results</span>
                        )}
                      </td>
                      <td className="p-3.5 text-right">
                        <button
                          onClick={() => setSelectedStudent(st)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-purple-50 text-purple-700 font-semibold hover:bg-purple-100"
                        >
                          <Eye className="w-3.5 h-3.5" /> View Full Info
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="p-4 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500">
            <p>
              Showing <span className="font-semibold text-gray-700">{(safePage - 1) * STUDENTS_PER_PAGE + 1}</span>–
              <span className="font-semibold text-gray-700">{Math.min(safePage * STUDENTS_PER_PAGE, filteredStudents.length)}</span> of{' '}
              <span className="font-semibold text-gray-700">{filteredStudents.length}</span> students
            </p>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={safePage === 1}
                className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white font-medium disabled:opacity-40"
              >
                Previous
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`w-8 h-8 rounded-lg font-semibold ${
                    safePage === page ? 'bg-purple-600 text-white' : 'border border-gray-200 bg-white'
                  }`}
                >
                  {page}
                </button>
              ))}
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={safePage === totalPages}
                className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white font-medium disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Full Student Info Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setSelectedStudent(null)}>
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gradient-to-r from-purple-600 to-indigo-600 text-white shrink-0">
              <div>
                <h2 className="text-lg font-bold">{selectedStudent.name}</h2>
                <p className="text-xs text-white/80">
                  Teacher: {selectedStudent.teacherName} • {selectedStudent.email}
                </p>
              </div>
              <button onClick={() => setSelectedStudent(null)} className="p-1.5 rounded-lg hover:bg-white/20">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-gray-200 bg-gray-50/70 space-y-2 text-xs">
                  <h3 className="text-sm font-bold text-gray-900 mb-2">Student Profile</h3>
                  <div className="flex justify-between"><span className="text-gray-500">Phone:</span><span className="font-semibold">{selectedStudent.phone || '—'}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">WhatsApp:</span><span className="font-semibold">{selectedStudent.whatsappNumber || '—'}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Gender:</span><span className="font-semibold capitalize">{selectedStudent.gender || '—'}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">DOB:</span><span className="font-semibold">{formatDate(selectedStudent.dob)}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Father&apos;s Name:</span><span className="font-semibold">{selectedStudent.fatherName || '—'}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">School:</span><span className="font-semibold">{selectedStudent.schoolName || '—'}</span></div>
                </div>

                <div className="p-4 rounded-xl border border-gray-200 bg-gray-50/70 space-y-2 text-xs">
                  <h3 className="text-sm font-bold text-gray-900 mb-2">Academic &amp; Address</h3>
                  <div className="flex justify-between"><span className="text-gray-500">Teacher:</span><span className="font-semibold text-purple-700">{selectedStudent.teacherName}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Class:</span><span className="font-semibold">{selectedStudent.classId?.name || selectedStudent.className || '—'}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Batch:</span><span className="font-semibold">{selectedStudent.batchId?.name || '—'}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Level:</span><span className="font-semibold">{selectedStudent.levelId?.name || '—'}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Address:</span><span className="font-semibold text-right max-w-[220px]">{selectedStudent.address || '—'}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Location:</span><span className="font-semibold">{[selectedStudent.city || selectedStudent.district, selectedStudent.state, selectedStudent.pincode].filter(Boolean).join(', ') || '—'}</span></div>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/40">
                <h3 className="text-sm font-bold text-blue-900 flex items-center gap-2 mb-3">
                  <UserCheck className="w-4 h-4" /> Parent Information
                </h3>
                {selectedStudent.parents?.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {selectedStudent.parents.map((p) => (
                      <div key={p._id} className="p-3 bg-white rounded-lg border border-blue-100 text-xs space-y-1">
                        <p className="font-bold text-gray-900">{p.name}</p>
                        <p className="text-gray-600">Email: {p.email || '—'}</p>
                        <p className="text-gray-600 font-mono">Phone: {p.phone || '—'}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-gray-600">
                    No parent portal account linked. Father&apos;s Name: <strong>{selectedStudent.fatherName || '—'}</strong>
                  </p>
                )}
              </div>

              <div>
                <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 mb-2">
                  <ClipboardList className="w-4 h-4 text-indigo-600" />
                  Exams Given ({selectedStudent.attemptsCount || 0})
                </h3>
                {selectedStudent.attempts?.length > 0 ? (
                  <div className="overflow-x-auto border border-gray-200 rounded-xl">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-gray-50 text-[11px] text-gray-500 uppercase border-b">
                          <th className="p-2.5">Exam</th>
                          <th className="p-2.5 text-center">Score</th>
                          <th className="p-2.5 text-center">Accuracy</th>
                          <th className="p-2.5 text-center">Status</th>
                          <th className="p-2.5 text-right">Date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {selectedStudent.attempts.map((att) => (
                          <tr key={att._id}>
                            <td className="p-2.5 font-semibold text-gray-900">{att.exam?.title || 'Exam'}</td>
                            <td className="p-2.5 text-center font-bold">{att.score ?? 0} / {att.totalMarks ?? att.exam?.totalMarks ?? '—'}</td>
                            <td className="p-2.5 text-center">{att.accuracy !== undefined ? `${att.accuracy}%` : '—'}</td>
                            <td className="p-2.5 text-center"><span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 capitalize">{att.status}</span></td>
                            <td className="p-2.5 text-right text-gray-500">{formatDate(att.submittedAt || att.createdAt)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-xs text-gray-400 italic">No exams attempted yet.</p>
                )}
              </div>

              <div>
                <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 mb-2">
                  <Trophy className="w-4 h-4 text-emerald-600" />
                  Exam Results ({selectedStudent.resultsCount || 0})
                </h3>
                {selectedStudent.results?.length > 0 ? (
                  <div className="overflow-x-auto border border-gray-200 rounded-xl">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-gray-50 text-[11px] text-gray-500 uppercase border-b">
                          <th className="p-2.5">Exam</th>
                          <th className="p-2.5 text-center">Score</th>
                          <th className="p-2.5 text-center">Percentage</th>
                          <th className="p-2.5 text-center">Rank</th>
                          <th className="p-2.5 text-center">Result</th>
                          <th className="p-2.5 text-center">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {selectedStudent.results.map((r) => {
                          const pct = calcPct(r.score, r.totalMarks);
                          const passed = pct >= (r.exam?.passPercentage || 40);
                          return (
                            <tr key={r._id}>
                              <td className="p-2.5 font-semibold text-gray-900">{r.exam?.title || 'Exam'}</td>
                              <td className="p-2.5 text-center font-bold">{r.score} / {r.totalMarks}</td>
                              <td className="p-2.5 text-center font-semibold">{pct}%</td>
                              <td className="p-2.5 text-center">{r.rank ? `#${r.rank}` : '—'}</td>
                              <td className="p-2.5 text-center">
                                <span className={`px-2 py-0.5 rounded-full font-semibold ${passed ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                                  {passed ? 'Pass' : 'Fail'}
                                </span>
                              </td>
                              <td className="p-2.5 text-center">
                                <span className={`px-2 py-0.5 rounded-full capitalize ${r.status === 'published' ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'}`}>
                                  {r.status}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-xs text-gray-400 italic">No results recorded yet.</p>
                )}
              </div>
            </div>

            <div className="px-6 py-3 border-t border-gray-200 flex justify-end bg-gray-50 shrink-0">
              <button
                onClick={() => setSelectedStudent(null)}
                className="px-4 py-2 rounded-xl border border-gray-300 bg-white text-xs font-semibold text-gray-700 hover:bg-gray-100"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
