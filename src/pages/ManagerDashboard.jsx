import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2, Users, GraduationCap, BookOpen, Trophy, Download,
  Loader, RefreshCw, Award, ArrowRight
} from 'lucide-react';
import { API_BASE_URL } from '../config/api';

export default function ManagerDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('accessToken');
      const res = await fetch(`${API_BASE_URL}/institutions/my-institution`, {
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      });
      if (res.ok) {
        setData(await res.json());
      }
    } catch (err) {
      console.error('Error loading manager dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const teachers = data?.teachers || [];
  const exams = data?.exams || [];
  const inst = data?.institution;

  const { allStudents, allResults, topPerformers, passRate } = useMemo(() => {
    const students = [];
    const results = [];
    const performerRows = [];

    for (const t of teachers) {
      for (const st of (t.students || [])) {
        students.push({ ...st, teacherName: t.name });
        const stResults = st.results || [];
        results.push(...stResults);
        if (stResults.length > 0) {
          const avgPct = Math.round(
            stResults.reduce((acc, r) => acc + (r.totalMarks ? (r.score / r.totalMarks) * 100 : 0), 0) /
              stResults.length
          );
          performerRows.push({
            _id: st._id,
            name: st.name,
            teacherName: t.name,
            className: st.classId?.name || st.className || '—',
            examsCount: stResults.length,
            avgPct,
          });
        }
      }
    }

    performerRows.sort((a, b) => b.avgPct - a.avgPct);
    const passed = results.filter((r) => {
      const pct = r.totalMarks ? (r.score / r.totalMarks) * 100 : 0;
      return pct >= (r.exam?.passPercentage || 40);
    }).length;
    const rate = results.length > 0 ? Math.round((passed / results.length) * 100) : 0;

    return {
      allStudents: students,
      allResults: results,
      topPerformers: performerRows.slice(0, 5),
      passRate: rate,
    };
  }, [teachers]);

  const exportStudentsCSV = () => {
    const headers = ['Student Name', 'Email', 'Phone', 'Teacher', 'Class', 'Batch', 'Level', 'Exams Given', 'Results Count'];
    const rows = allStudents.map((s) => [
      s.name || '',
      s.email || '',
      s.phone || '',
      s.teacherName || '',
      s.classId?.name || s.className || '',
      s.batchId?.name || '',
      s.levelId?.name || '',
      s.attemptsCount || 0,
      s.resultsCount || 0,
    ]);
    const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${inst?.institutionName || 'school'}-students.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader className="w-8 h-8 text-purple-600 animate-spin" />
        <span className="ml-3 text-sm text-gray-600">Loading school dashboard...</span>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-10">
      {/* Banner */}
      <div className="bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 rounded-2xl p-6 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold uppercase tracking-wide mb-2">
            🏫 School Management Dashboard
          </span>
          <h1 className="text-2xl md:text-3xl font-bold">
            {inst?.institutionName || 'School Overview'}
          </h1>
          <p className="text-white/85 text-sm mt-1">
            Monitor teachers, students, exams, results, and overall school performance
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={exportStudentsCSV}
            disabled={allStudents.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-purple-700 text-xs font-bold hover:bg-white/90 disabled:opacity-50"
          >
            <Download className="w-4 h-4" /> Export Students CSV
          </button>
          <button
            onClick={fetchData}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-semibold"
          >
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div onClick={() => navigate('/my-institution')} className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm hover:shadow-md cursor-pointer transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500 uppercase">Teachers</span>
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600"><Users className="w-5 h-5" /></div>
          </div>
          <p className="text-3xl font-bold text-gray-900 mt-2">{teachers.length}</p>
          <p className="text-xs text-purple-600 mt-1 font-medium flex items-center gap-1">View School <ArrowRight className="w-3 h-3" /></p>
        </div>

        <div onClick={() => navigate('/manager-students')} className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm hover:shadow-md cursor-pointer transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500 uppercase">Students</span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600"><GraduationCap className="w-5 h-5" /></div>
          </div>
          <p className="text-3xl font-bold text-gray-900 mt-2">{allStudents.length}</p>
          <p className="text-xs text-emerald-600 mt-1 font-medium flex items-center gap-1">View Students <ArrowRight className="w-3 h-3" /></p>
        </div>

        <div onClick={() => navigate('/manager-exams')} className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm hover:shadow-md cursor-pointer transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500 uppercase">School Exams</span>
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600"><BookOpen className="w-5 h-5" /></div>
          </div>
          <p className="text-3xl font-bold text-gray-900 mt-2">{exams.length}</p>
          <p className="text-xs text-blue-600 mt-1 font-medium flex items-center gap-1">View Exams <ArrowRight className="w-3 h-3" /></p>
        </div>

        <div onClick={() => navigate('/manager-results')} className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm hover:shadow-md cursor-pointer transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-500 uppercase">Pass Rate</span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600"><Trophy className="w-5 h-5" /></div>
          </div>
          <p className="text-3xl font-bold text-gray-900 mt-2">{passRate}%</p>
          <p className="text-xs text-gray-500 mt-1">{allResults.length} total results</p>
        </div>
      </div>

      {/* Leaderboard + Teacher Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Performers */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
          <h2 className="text-base font-bold text-gray-900 flex items-center gap-2 mb-4">
            <Award className="w-5 h-5 text-amber-500" /> Top Performers Leaderboard
          </h2>
          {topPerformers.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-8">No exam results recorded yet.</p>
          ) : (
            <div className="space-y-2.5">
              {topPerformers.map((st, idx) => (
                <div key={st._id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-100 text-xs">
                  <div className="flex items-center gap-3">
                    <span className={`w-7 h-7 rounded-full flex items-center justify-center font-bold ${
                      idx === 0 ? 'bg-amber-100 text-amber-700' : idx === 1 ? 'bg-slate-200 text-slate-700' : 'bg-purple-100 text-purple-700'
                    }`}>
                      #{idx + 1}
                    </span>
                    <div>
                      <p className="font-bold text-gray-900">{st.name}</p>
                      <p className="text-[11px] text-gray-500">Class: {st.className} • Teacher: {st.teacherName}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold">{st.avgPct}%</span>
                    <p className="text-[10px] text-gray-400 mt-0.5">{st.examsCount} exam(s)</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Teachers Summary */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
          <h2 className="text-base font-bold text-gray-900 flex items-center gap-2 mb-4">
            <Building2 className="w-5 h-5 text-purple-600" /> Teacher Activity Summary
          </h2>
          {teachers.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-8">No teachers linked to this school yet.</p>
          ) : (
            <div className="space-y-2.5">
              {teachers.map((t) => {
                const tExams = exams.filter((e) => String(e.createdBy?._id || e.createdBy) === String(t._id)).length;
                return (
                  <div key={t._id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-100 text-xs">
                    <div>
                      <p className="font-bold text-gray-900">{t.name}</p>
                      <p className="text-[11px] text-gray-500">{t.email}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-semibold">
                        {t.studentsCount || 0} Students
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 font-semibold">
                        {tExams} Exams
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
