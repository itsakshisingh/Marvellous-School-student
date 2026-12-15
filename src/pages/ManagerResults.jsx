import { useEffect, useState, useMemo } from 'react';
import { Trophy, Search, Loader, RefreshCw } from 'lucide-react';
import { API_BASE_URL } from '../config/api';

const RESULTS_PER_PAGE = 10;

export default function ManagerResults() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [teacherFilter, setTeacherFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);

  const fetchResults = async () => {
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
      console.error('Error loading school results:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResults();
  }, []);

  const allResults = useMemo(() => {
    const list = [];
    for (const t of teachers) {
      for (const st of (t.students || [])) {
        for (const r of (st.results || [])) {
          list.push({
            ...r,
            studentName: st.name,
            studentEmail: st.email,
            studentClass: st.classId?.name || st.className || '—',
            teacherName: t.name,
            teacherId: t._id,
          });
        }
      }
    }
    return list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }, [teachers]);

  const filteredResults = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return allResults.filter((r) => {
      if (teacherFilter !== 'all' && String(r.teacherId) !== String(teacherFilter)) return false;
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (q) {
        const hay = `${r.studentName} ${r.studentEmail} ${r.teacherName} ${r.exam?.title || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allResults, searchTerm, teacherFilter, statusFilter]);

  const totalPages = Math.ceil(filteredResults.length / RESULTS_PER_PAGE);
  const safePage = totalPages > 0 ? Math.min(currentPage, totalPages) : 1;
  const paginatedResults = filteredResults.slice(
    (safePage - 1) * RESULTS_PER_PAGE,
    safePage * RESULTS_PER_PAGE
  );

  const calcPct = (score, total) => (!total ? 0 : Math.round((score / total) * 100));

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader className="w-8 h-8 text-purple-600 animate-spin" />
        <span className="ml-3 text-sm text-gray-600">Loading school results...</span>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-10">
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Trophy className="w-6 h-6 text-purple-600" />
            School Exam Results ({filteredResults.length})
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            View exam results for all students across your school&apos;s teachers
          </p>
        </div>
        <button
          onClick={fetchResults}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 self-start sm:self-center"
        >
          <RefreshCw className="w-4 h-4" /> Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            placeholder="Search by student, teacher, or exam..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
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
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
          className="px-3 py-2 text-sm border border-gray-200 rounded-xl bg-white outline-none"
        >
          <option value="all">All Status</option>
          <option value="published">Published</option>
          <option value="pending">Pending</option>
        </select>
      </div>

      {/* Results Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        {paginatedResults.length === 0 ? (
          <div className="py-16 text-center text-gray-400 text-sm">
            No exam results found for your school yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-gray-50 text-[11px] text-gray-500 uppercase border-b border-gray-200">
                  <th className="p-3.5">Student</th>
                  <th className="p-3.5">Teacher</th>
                  <th className="p-3.5">Class</th>
                  <th className="p-3.5">Exam</th>
                  <th className="p-3.5 text-center">Score</th>
                  <th className="p-3.5 text-center">Percentage</th>
                  <th className="p-3.5 text-center">Rank</th>
                  <th className="p-3.5 text-center">Result</th>
                  <th className="p-3.5 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {paginatedResults.map((r) => {
                  const pct = calcPct(r.score, r.totalMarks);
                  const passed = pct >= (r.exam?.passPercentage || 40);
                  return (
                    <tr key={r._id} className="hover:bg-gray-50/70">
                      <td className="p-3.5">
                        <p className="font-bold text-gray-900">{r.studentName}</p>
                        <p className="text-[11px] text-gray-500">{r.studentEmail}</p>
                      </td>
                      <td className="p-3.5">
                        <span className="px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 font-semibold border border-purple-100">
                          {r.teacherName}
                        </span>
                      </td>
                      <td className="p-3.5">{r.studentClass}</td>
                      <td className="p-3.5 font-semibold text-gray-900">{r.exam?.title || 'Exam'}</td>
                      <td className="p-3.5 text-center font-bold">{r.score} / {r.totalMarks}</td>
                      <td className="p-3.5 text-center font-semibold">{pct}%</td>
                      <td className="p-3.5 text-center">{r.rank ? `#${r.rank}` : '—'}</td>
                      <td className="p-3.5 text-center">
                        <span className={`px-2.5 py-0.5 rounded-full font-semibold ${passed ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                          {passed ? 'Pass' : 'Fail'}
                        </span>
                      </td>
                      <td className="p-3.5 text-center">
                        <span className={`px-2.5 py-0.5 rounded-full capitalize font-medium ${r.status === 'published' ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'}`}>
                          {r.status}
                        </span>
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
              Showing <span className="font-semibold text-gray-700">{(safePage - 1) * RESULTS_PER_PAGE + 1}</span>–
              <span className="font-semibold text-gray-700">{Math.min(safePage * RESULTS_PER_PAGE, filteredResults.length)}</span> of{' '}
              <span className="font-semibold text-gray-700">{filteredResults.length}</span> results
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
    </div>
  );
}
