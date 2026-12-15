import { useState, useEffect, useMemo } from 'react';
import {
  GraduationCap, Users, TrendingUp, Plus, Edit2, Trash2, Search, X, RefreshCw, Calendar
} from 'lucide-react';
import { API_BASE_URL } from '../config/api';

export default function TeacherClassesBatchesLevels() {
  const [classes, setClasses] = useState([]);
  const [batches, setBatches] = useState([]);
  const [levels, setLevels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [classSearch, setClassSearch] = useState('');
  const [batchSearch, setBatchSearch] = useState('');
  const [levelSearch, setLevelSearch] = useState('');

  const [modal, setModal] = useState({ open: false, type: '', item: null });
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    startDate: '',
    endDate: '',
    isActive: true,
  });

  const authHeaders = () => {
    const token = localStorage.getItem('accessToken');
    return {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    };
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [cRes, bRes, lRes] = await Promise.all([
        fetch(`${API_BASE_URL}/classes`, { headers: authHeaders() }).catch(() => null),
        fetch(`${API_BASE_URL}/batches`, { headers: authHeaders() }).catch(() => null),
        fetch(`${API_BASE_URL}/levels`, { headers: authHeaders() }).catch(() => null),
      ]);

      if (cRes?.ok) {
        const d = await cRes.json();
        setClasses(Array.isArray(d) ? d : d.classes || []);
      }
      if (bRes?.ok) {
        const d = await bRes.json();
        setBatches(Array.isArray(d) ? d : d.batches || []);
      }
      if (lRes?.ok) {
        const d = await lRes.json();
        setLevels(Array.isArray(d) ? d : d.levels || []);
      }
    } catch (err) {
      console.error('Failed to fetch classes/batches/levels:', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredClasses = useMemo(() => {
    const q = classSearch.toLowerCase();
    return classes.filter((c) => !q || c.name?.toLowerCase().includes(q));
  }, [classes, classSearch]);

  const filteredBatches = useMemo(() => {
    const q = batchSearch.toLowerCase();
    return batches.filter((b) => !q || b.name?.toLowerCase().includes(q));
  }, [batches, batchSearch]);

  const filteredLevels = useMemo(() => {
    const q = levelSearch.toLowerCase();
    return levels.filter((l) => !q || l.name?.toLowerCase().includes(q));
  }, [levels, levelSearch]);

  const openModal = (type, item = null) => {
    setModal({ open: true, type, item });
    if (item) {
      setFormData({
        name: item.name || '',
        description: item.description || '',
        startDate: item.startDate ? item.startDate.split('T')[0] : '',
        endDate: item.endDate ? item.endDate.split('T')[0] : '',
        isActive: item.isActive !== false,
      });
    } else {
      setFormData({ name: '', description: '', startDate: '', endDate: '', isActive: true });
    }
  };

  const closeModal = () => {
    setModal({ open: false, type: '', item: null });
    setFormData({ name: '', description: '', startDate: '', endDate: '', isActive: true });
  };

  const endpointFor = (type) => {
    if (type === 'class') return 'classes';
    if (type === 'batch') return 'batches';
    return 'levels';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return alert('Name is required');

    try {
      setSaving(true);
      const { type, item } = modal;
      const ep = endpointFor(type);
      const url = item ? `${API_BASE_URL}/${ep}/${item._id}` : `${API_BASE_URL}/${ep}`;
      const method = item ? 'PUT' : 'POST';

      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        isActive: formData.isActive,
      };
      if (type === 'batch') {
        if (formData.startDate) payload.startDate = formData.startDate;
        if (formData.endDate) payload.endDate = formData.endDate;
      }

      const res = await fetch(url, {
        method,
        headers: authHeaders(),
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'Save failed');
      }

      closeModal();
      fetchAll();
    } catch (err) {
      alert(err.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (type, id) => {
    if (!confirm(`Delete this ${type}?`)) return;
    try {
      const ep = endpointFor(type);
      const res = await fetch(`${API_BASE_URL}/${ep}/${id}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'Delete failed');
      }
      fetchAll();
    } catch (err) {
      alert(err.message || 'Failed to delete');
    }
  };

  const formatDate = (d) => {
    if (!d) return '';
    return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Classes, Batches &amp; Levels</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage student eligibility groups in one place — used dynamically in Quiz Creation and Student Registration.
          </p>
        </div>
        <button
          onClick={fetchAll}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* 3-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Column 1: Classes */}
        <div className="bg-white rounded-2xl border border-indigo-200/80 shadow-sm flex flex-col h-[600px]">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-indigo-600" />
              <h2 className="font-bold text-gray-900">Classes ({filteredClasses.length})</h2>
            </div>
            <button
              onClick={() => openModal('class')}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
          <div className="p-3 border-b border-gray-100">
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={classSearch}
                onChange={(e) => setClassSearch(e.target.value)}
                placeholder="Search classes..."
                className="w-full pl-9 pr-3 py-2 text-xs border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {filteredClasses.map((cls) => (
              <div
                key={cls._id}
                className="p-3 rounded-xl border border-gray-200 bg-white hover:border-indigo-200 transition-all flex items-start justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-gray-900 truncate">{cls.name}</p>
                  {cls.description && (
                    <p className="text-xs text-gray-500 line-clamp-1 mt-0.5">{cls.description}</p>
                  )}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => openModal('class', cls)}
                    className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                    title="Edit"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete('class', cls._id)}
                    className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
            {!loading && filteredClasses.length === 0 && (
              <p className="text-center text-xs text-gray-400 py-8">No classes found</p>
            )}
          </div>
        </div>

        {/* Column 2: Batches / Branches */}
        <div className="bg-white rounded-2xl border border-blue-200/80 shadow-sm flex flex-col h-[600px]">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-600" />
              <h2 className="font-bold text-gray-900">Batches / Branches ({filteredBatches.length})</h2>
            </div>
            <button
              onClick={() => openModal('batch')}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
          <div className="p-3 border-b border-gray-100">
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={batchSearch}
                onChange={(e) => setBatchSearch(e.target.value)}
                placeholder="Search batches..."
                className="w-full pl-9 pr-3 py-2 text-xs border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {filteredBatches.map((batch) => (
              <div
                key={batch._id}
                className="p-3 rounded-xl border border-gray-200 bg-white hover:border-blue-200 transition-all flex items-start justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-gray-900 truncate">{batch.name}</p>
                  {(batch.startDate || batch.endDate) && (
                    <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                      <Calendar className="w-3 h-3" />
                      {formatDate(batch.startDate)} {batch.endDate ? `to ${formatDate(batch.endDate)}` : ''}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => openModal('batch', batch)}
                    className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                    title="Edit"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete('batch', batch._id)}
                    className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
            {!loading && filteredBatches.length === 0 && (
              <p className="text-center text-xs text-gray-400 py-8">No batches found</p>
            )}
          </div>
        </div>

        {/* Column 3: Levels */}
        <div className="bg-white rounded-2xl border border-emerald-200/80 shadow-sm flex flex-col h-[600px]">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
              <h2 className="font-bold text-gray-900">Levels ({filteredLevels.length})</h2>
            </div>
            <button
              onClick={() => openModal('level')}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
          <div className="p-3 border-b border-gray-100">
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={levelSearch}
                onChange={(e) => setLevelSearch(e.target.value)}
                placeholder="Search levels..."
                className="w-full pl-9 pr-3 py-2 text-xs border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {filteredLevels.map((lvl) => (
              <div
                key={lvl._id}
                className="p-3 rounded-xl border border-gray-200 bg-white hover:border-emerald-200 transition-all flex items-start justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-gray-900 truncate">{lvl.name}</p>
                  <span
                    className={`inline-block text-[11px] px-2 py-0.5 rounded-full mt-1 font-medium ${
                      lvl.isActive !== false ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {lvl.isActive !== false ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => openModal('level', lvl)}
                    className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                    title="Edit"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete('level', lvl._id)}
                    className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
            {!loading && filteredLevels.length === 0 && (
              <p className="text-center text-xs text-gray-400 py-8">No levels found</p>
            )}
          </div>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {modal.open && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900 capitalize">
                {modal.item ? 'Edit' : 'Add'} {modal.type}
              </h3>
              <button onClick={closeModal} className="p-1 text-gray-400 hover:text-gray-600 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  placeholder={`Enter ${modal.type} name`}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {modal.type === 'batch' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">Start Date</label>
                    <input
                      type="date"
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">End Date</label>
                    <input
                      type="date"
                      value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  placeholder="Optional description"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isActiveToggle"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                />
                <label htmlFor="isActiveToggle" className="text-xs font-medium text-gray-700">Active</label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
