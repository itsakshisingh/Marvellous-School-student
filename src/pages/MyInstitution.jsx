import { useEffect, useState } from 'react';
import {
  Building2, Mail, Phone, Globe, MapPin, Calendar, Users,
  GraduationCap, Shield, UserCog, ChevronDown, ChevronUp, Loader,
  RefreshCw, Eye, X, Trophy, ClipboardList, UserCheck
} from 'lucide-react';
import { API_BASE_URL, BASE_URL } from '../config/api';

export default function MyInstitution() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedTeachers, setExpandedTeachers] = useState({});
  const [selectedStudent, setSelectedStudent] = useState(null);

  const fetchMyInstitution = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('accessToken');
      const res = await fetch(`${API_BASE_URL}/institutions/my-institution`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      if (res.ok) {
        const json = await res.json();
        setData(json);
        const firstTeacher = json?.teachers?.[0];
        if (firstTeacher) {
          setExpandedTeachers({ [firstTeacher._id]: true });
        }
      }
    } catch (err) {
      console.error('Error fetching linked institution:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyInstitution();
  }, []);

  const getLogoUrl = (logo) => {
    if (!logo) return null;
    if (logo.startsWith('http')) return logo;
    return `${BASE_URL}/${logo.replace(/\\/g, '/').replace(/^src\//, '')}`;
  };

  const formatDate = (d) => {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const calcPct = (score, total) => {
    if (!total || total === 0) return 0;
    return Math.round((score / total) * 100);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader className="w-8 h-8 text-purple-600 animate-spin" />
        <span className="ml-3 text-sm text-gray-600">Loading school information...</span>
      </div>
    );
  }

  const inst = data?.institution;

  if (!inst) {
    return (
      <div className="max-w-3xl mx-auto py-16 text-center bg-white rounded-2xl border border-gray-200 p-8 shadow-sm">
        <Building2 className="w-14 h-14 text-purple-300 mx-auto mb-3" />
        <h2 className="text-xl font-bold text-gray-900">No School / Institution Linked</h2>
        <p className="text-sm text-gray-500 mt-1">
          Your account is not linked to any institution yet. Please contact Super Admin to link your account.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-10">
      {/* School Header Card */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-600 text-white font-bold text-xl flex items-center justify-center overflow-hidden shadow-md shrink-0">
              {inst.logo ? (
                <img src={getLogoUrl(inst.logo)} alt={inst.institutionName} className="w-full h-full object-cover" />
              ) : (
                (inst.institutionName || 'IN').slice(0, 2).toUpperCase()
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold text-gray-900">{inst.institutionName}</h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">
                  {inst.status || 'Active'}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-700">
                  {inst.institutionType === 'Other' && inst.customInstitutionType ? inst.customInstitutionType : inst.institutionType}
                </span>
              </div>
              <p className="text-xs text-gray-500 font-mono mt-1">
                Institution ID: {inst.institutionId} {inst.institutionNumber ? `• Reg No: ${inst.institutionNumber}` : ''}
              </p>
            </div>
          </div>

          <button
            onClick={fetchMyInstitution}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 self-start md:self-center"
          >
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
        </div>

        {/* School Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-6 pt-5 border-t border-gray-100 text-xs">
          <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
            <span className="text-gray-400 flex items-center gap-1 mb-1"><Mail className="w-3.5 h-3.5" /> Email</span>
            <p className="font-semibold text-gray-900 truncate">{inst.email || '—'}</p>
          </div>
          <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
            <span className="text-gray-400 flex items-center gap-1 mb-1"><Phone className="w-3.5 h-3.5" /> Phone / WhatsApp</span>
            <p className="font-semibold text-gray-900">
              {inst.countryCode || '+91'} {inst.phone || '—'}
              {inst.whatsappNumber ? ` • WA: ${inst.whatsappNumber}` : ''}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
            <span className="text-gray-400 flex items-center gap-1 mb-1"><Calendar className="w-3.5 h-3.5" /> Subscription</span>
            <p className="font-semibold text-gray-900">
              {inst.subscriptionPlan} ({inst.subscriptionType})
            </p>
            <p className="text-[11px] text-gray-500 mt-0.5">
              {formatDate(inst.subscriptionStartDate)} — {formatDate(inst.subscriptionEndDate)}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-gray-50 border border-gray-100">
            <span className="text-gray-400 flex items-center gap-1 mb-1"><Globe className="w-3.5 h-3.5" /> Website</span>
            <p className="font-semibold text-indigo-600 truncate">{inst.websiteUrl || '—'}</p>
          </div>
        </div>

        <div className="mt-3 p-3 rounded-xl bg-gray-50 border border-gray-100 text-xs">
          <span className="text-gray-400 flex items-center gap-1 mb-1"><MapPin className="w-3.5 h-3.5" /> Address</span>
          {inst.address && <div className="text-gray-800" dangerouslySetInnerHTML={{ __html: inst.address }} />}
          <p className="text-gray-600 mt-1">
            {[inst.district, inst.state, inst.pincode, inst.country].filter(Boolean).join(', ') || '—'}
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
          <p className="text-xs font-semibold text-amber-700 flex items-center gap-1.5"><Shield className="w-4 h-4" /> Admins</p>
          <p className="text-2xl font-bold text-amber-900 mt-1">{data.summary?.adminsCount || 0}</p>
        </div>
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4">
          <p className="text-xs font-semibold text-blue-700 flex items-center gap-1.5"><UserCog className="w-4 h-4" /> Managers</p>
          <p className="text-2xl font-bold text-blue-900 mt-1">{data.summary?.managersCount || 0}</p>
        </div>
        <div className="bg-purple-50 border border-purple-200 rounded-2xl p-4">
          <p className="text-xs font-semibold text-purple-700 flex items-center gap-1.5"><Users className="w-4 h-4" /> Teachers</p>
          <p className="text-2xl font-bold text-purple-900 mt-1">{data.summary?.teachersCount || 0}</p>
        </div>
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4">
          <p className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5"><GraduationCap className="w-4 h-4" /> Students</p>
          <p className="text-2xl font-bold text-emerald-900 mt-1">{data.summary?.studentsCount || 0}</p>
        </div>
      </div>

      {/* Teachers & Students Under Each Teacher */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <GraduationCap className="w-5 h-5 text-purple-600" />
          School Teachers &amp; Their Students
        </h2>

        {data.teachers?.length > 0 ? (
          <div className="space-y-3">
            {data.teachers.map((teacher) => {
              const expanded = !!expandedTeachers[teacher._id];
              return (
                <div key={teacher._id} className="border border-purple-200 rounded-xl overflow-hidden">
                  <div
                    onClick={() => setExpandedTeachers((p) => ({ ...p, [teacher._id]: !p[teacher._id] }))}
                    className="p-4 bg-purple-50/60 flex items-center justify-between cursor-pointer hover:bg-purple-50"
                  >
                    <div>
                      <p className="font-bold text-gray-900 text-sm">{teacher.name}</p>
                      <p className="text-xs text-gray-500">
                        {teacher.email} {teacher.phone ? `• ${teacher.phone}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                        {teacher.studentsCount || 0} Students
                      </span>
                      {expanded ? <ChevronUp className="w-4 h-4 text-gray-500" /> : <ChevronDown className="w-4 h-4 text-gray-500" />}
                    </div>
                  </div>

                  {expanded && (
                    <div className="p-4 border-t border-purple-100 bg-white">
                      {teacher.students?.length > 0 ? (
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs border-collapse">
                            <thead>
                              <tr className="bg-gray-50 text-[11px] text-gray-500 uppercase border-b">
                                <th className="p-2.5">Student Name</th>
                                <th className="p-2.5">Parent</th>
                                <th className="p-2.5">Phone / Email</th>
                                <th className="p-2.5">Class / Batch / Level</th>
                                <th className="p-2.5 text-center">Exams Given</th>
                                <th className="p-2.5 text-center">Results</th>
                                <th className="p-2.5 text-right">Details</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                              {teacher.students.map((st) => {
                                const parentLabel = st.parents?.length > 0
                                  ? st.parents.map((p) => p.name).join(', ')
                                  : (st.fatherName || '—');
                                const latestRes = st.results?.[0];
                                return (
                                  <tr key={st._id} className="hover:bg-gray-50">
                                    <td className="p-2.5">
                                      <p className="font-semibold text-gray-900">{st.name}</p>
                                      <p className="text-[11px] text-gray-400">{st.schoolName || '—'}</p>
                                    </td>
                                    <td className="p-2.5">
                                      <p className="font-medium text-gray-800">{parentLabel}</p>
                                      {st.parents?.[0]?.phone && (
                                        <p className="text-[11px] text-gray-500 font-mono">{st.parents[0].phone}</p>
                                      )}
                                    </td>
                                    <td className="p-2.5">
                                      <p className="font-mono text-gray-700">{st.phone || '—'}</p>
                                      <p className="text-[11px] text-gray-500">{st.email}</p>
                                    </td>
                                    <td className="p-2.5">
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
                                    <td className="p-2.5 text-center">
                                      <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold">
                                        {st.attemptsCount || 0}
                                      </span>
                                    </td>
                                    <td className="p-2.5 text-center">
                                      {latestRes ? (
                                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold">
                                          {latestRes.score}/{latestRes.totalMarks} ({calcPct(latestRes.score, latestRes.totalMarks)}%)
                                        </span>
                                      ) : (
                                        <span className="text-gray-400">{st.resultsCount || 0} results</span>
                                      )}
                                    </td>
                                    <td className="p-2.5 text-right">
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
                      ) : (
                        <p className="text-xs text-gray-400 text-center py-3">No students linked under this teacher yet.</p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-gray-400 text-center py-6">No teachers linked to this school yet.</p>
        )}
      </div>

      {/* FULL STUDENT DETAILS MODAL */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setSelectedStudent(null)}>
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gradient-to-r from-purple-600 to-indigo-600 text-white shrink-0">
              <div>
                <h2 className="text-lg font-bold">{selectedStudent.name}</h2>
                <p className="text-xs text-white/80">
                  {selectedStudent.email} {selectedStudent.username ? `• @${selectedStudent.username}` : ''}
                </p>
              </div>
              <button onClick={() => setSelectedStudent(null)} className="p-1.5 rounded-lg hover:bg-white/20">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Personal & Academic Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-gray-200 bg-gray-50/70 space-y-2 text-xs">
                  <h3 className="text-sm font-bold text-gray-900 mb-2">Student Profile</h3>
                  <div className="flex justify-between"><span className="text-gray-500">Phone:</span><span className="font-semibold">{selectedStudent.phone || '—'}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">WhatsApp:</span><span className="font-semibold">{selectedStudent.whatsappNumber || '—'}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Gender:</span><span className="font-semibold capitalize">{selectedStudent.gender || '—'}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Date of Birth:</span><span className="font-semibold">{formatDate(selectedStudent.dob)}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Father&apos;s Name:</span><span className="font-semibold">{selectedStudent.fatherName || '—'}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">School:</span><span className="font-semibold">{selectedStudent.schoolName || '—'}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Joined:</span><span className="font-semibold">{formatDate(selectedStudent.createdAt)}</span></div>
                </div>

                <div className="p-4 rounded-xl border border-gray-200 bg-gray-50/70 space-y-2 text-xs">
                  <h3 className="text-sm font-bold text-gray-900 mb-2">Academic &amp; Address</h3>
                  <div className="flex justify-between"><span className="text-gray-500">Class:</span><span className="font-semibold">{selectedStudent.classId?.name || selectedStudent.className || '—'}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Batch:</span><span className="font-semibold">{selectedStudent.batchId?.name || '—'}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Level:</span><span className="font-semibold">{selectedStudent.levelId?.name || '—'}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Address:</span><span className="font-semibold text-right max-w-[220px]">{selectedStudent.address || '—'}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">City / District:</span><span className="font-semibold">{selectedStudent.city || selectedStudent.district || '—'}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">State / Pincode:</span><span className="font-semibold">{[selectedStudent.state, selectedStudent.pincode].filter(Boolean).join(' - ') || '—'}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Country:</span><span className="font-semibold">{selectedStudent.country || 'India'}</span></div>
                </div>
              </div>

              {/* Parent Info */}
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
                        <p className="text-gray-600 font-mono">Phone: {p.phone || '—'} {p.whatsappNumber ? `• WA: ${p.whatsappNumber}` : ''}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-gray-600">
                    No parent portal account linked. Father&apos;s Name on record: <strong>{selectedStudent.fatherName || '—'}</strong>
                  </p>
                )}
              </div>

              {/* Exams Attempted */}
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
                            <td className="p-2.5 text-center">
                              <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-medium capitalize">{att.status}</span>
                            </td>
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

              {/* Exam Results */}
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
                          const passMark = r.exam?.passPercentage || 40;
                          const passed = pct >= passMark;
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
                                <span className={`px-2 py-0.5 rounded-full font-medium capitalize ${r.status === 'published' ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'}`}>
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
                  <p className="text-xs text-gray-400 italic">No results published/recorded yet.</p>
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
