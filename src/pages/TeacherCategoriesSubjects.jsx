import { useState, useEffect, useMemo } from 'react';
import {
  FolderTree, Layers, BookOpen, Plus, Edit2, Trash2, Search, X, RefreshCw
} from 'lucide-react';
import { API_BASE_URL } from '../config/api';

export default function TeacherCategoriesSubjects() {
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [selectedSubCategoryId, setSelectedSubCategoryId] = useState('');

  const [catSearch, setCatSearch] = useState('');
  const [subSearch, setSubSearch] = useState('');
  const [subjSearch, setSubjSearch] = useState('');

  const [modal, setModal] = useState({ open: false, type: '', item: null });
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    subCategory: '',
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
      const [cRes, scRes, sRes] = await Promise.all([
        fetch(`${API_BASE_URL}/categories/list`, { headers: authHeaders() }).catch(() => null),
        fetch(`${API_BASE_URL}/sub-categories?includeInactive=true`, { headers: authHeaders() }).catch(() => null),
        fetch(`${API_BASE_URL}/subjects/all`, { headers: authHeaders() }).catch(() => null),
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
    } catch (err) {
      console.error('Failed to load categories/subjects:', err);
    } finally {
      setLoading(false);
    }
  };

  const getId = (val) => (typeof val === 'object' && val !== null ? val._id : val);

  const filteredCategories = useMemo(() => {
    const q = catSearch.toLowerCase();
    return categories.filter((c) => !q || c.name?.toLowerCase().includes(q));
  }, [categories, catSearch]);

  const filteredSubCategories = useMemo(() => {
    const q = subSearch.toLowerCase();
    return subCategories.filter((sc) => {
      const catId = getId(sc.category);
      const matchCat = !selectedCategoryId || catId === selectedCategoryId;
      const matchQ = !q || sc.name?.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [subCategories, selectedCategoryId, subSearch]);

  const filteredSubjects = useMemo(() => {
    const q = subjSearch.toLowerCase();
    return subjects.filter((s) => {
      const catId = getId(s.category);
      const subId = getId(s.subCategory);
      const matchCat = !selectedCategoryId || catId === selectedCategoryId;
      const matchSub = !selectedSubCategoryId || subId === selectedSubCategoryId;
      const matchQ = !q || s.name?.toLowerCase().includes(q);
      return matchCat && matchSub && matchQ;
    });
  }, [subjects, selectedCategoryId, selectedSubCategoryId, subjSearch]);

  const openModal = (type, item = null) => {
    setModal({ open: true, type, item });
    if (item) {
      setFormData({
        name: item.name || '',
        description: item.description || '',
        category: getId(item.category) || '',
        subCategory: getId(item.subCategory) || '',
      });
    } else {
      setFormData({
        name: '',
        description: '',
        category: selectedCategoryId || '',
        subCategory: selectedSubCategoryId || '',
      });
    }
  };

  const closeModal = () => {
    setModal({ open: false, type: '', item: null });
    setFormData({ name: '', description: '', category: '', subCategory: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return alert('Name is required');

    try {
      setSaving(true);
      const { type, item } = modal;
      let url = '';
      let method = item ? 'PUT' : 'POST';
      let payload = { name: formData.name.trim(), description: formData.description.trim() };

      if (type === 'category') {
        url = item
          ? `${API_BASE_URL}/categories/update/${item._id}`
          : `${API_BASE_URL}/categories/create`;
      } else if (type === 'subcategory') {
        if (!formData.category) {
          setSaving(false);
          return alert('Please select a parent Category');
        }
        payload.category = formData.category;
        url = item
          ? `${API_BASE_URL}/sub-categories/update/${item._id}`
          : `${API_BASE_URL}/sub-categories/create`;
      } else if (type === 'subject') {
        if (!formData.category) {
          setSaving(false);
          return alert('Please select a parent Category');
        }
        payload.category = formData.category;
        if (formData.subCategory) payload.subCategory = formData.subCategory;
        url = item
          ? `${API_BASE_URL}/subjects/update/${item._id}`
          : `${API_BASE_URL}/subjects/create`;
      }

      const res = await fetch(url, {
        method,
        headers: authHeaders(),
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'Operation failed');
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
      let url = '';
      if (type === 'category') url = `${API_BASE_URL}/categories/delete/${id}`;
      else if (type === 'subcategory') url = `${API_BASE_URL}/sub-categories/delete/${id}`;
      else if (type === 'subject') url = `${API_BASE_URL}/subjects/delete/${id}`;

      const res = await fetch(url, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || 'Delete failed');
      }
      if (type === 'category' && selectedCategoryId === id) {
        setSelectedCategoryId('');
        setSelectedSubCategoryId('');
      }
      if (type === 'subcategory' && selectedSubCategoryId === id) {
        setSelectedSubCategoryId('');
      }
      fetchAll();
    } catch (err) {
      alert(err.message || 'Failed to delete');
    }
  };

  const subCategoriesForModal = useMemo(() => {
    if (!formData.category) return subCategories;
    return subCategories.filter((sc) => getId(sc.category) === formData.category);
  }, [subCategories, formData.category]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Categories &amp; Subjects</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage Categories, Sub-Categories, and Subjects in one place. Click a category or sub-category to filter.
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
        {/* Column 1: Categories */}
        <div className="bg-white rounded-2xl border border-purple-200/80 shadow-sm flex flex-col h-[600px]">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FolderTree className="w-5 h-5 text-purple-600" />
              <h2 className="font-bold text-gray-900">1. Categories ({filteredCategories.length})</h2>
            </div>
            <button
              onClick={() => openModal('category')}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-purple-600 text-white text-xs font-semibold hover:bg-purple-700"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
          <div className="p-3 border-b border-gray-100">
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={catSearch}
                onChange={(e) => setCatSearch(e.target.value)}
                placeholder="Search categories..."
                className="w-full pl-9 pr-3 py-2 text-xs border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {filteredCategories.map((cat) => {
              const active = selectedCategoryId === cat._id;
              return (
                <div
                  key={cat._id}
                  onClick={() => {
                    setSelectedCategoryId(active ? '' : cat._id);
                    setSelectedSubCategoryId('');
                  }}
                  className={`p-3 rounded-xl border cursor-pointer transition-all flex items-start justify-between gap-2 ${
                    active
                      ? 'bg-purple-50 border-purple-400 shadow-sm'
                      : 'bg-white border-gray-200 hover:border-purple-200'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-gray-900 truncate">{cat.name}</p>
                    {cat.description && (
                      <p className="text-xs text-gray-500 line-clamp-1 mt-0.5">{cat.description}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => openModal('category', cat)}
                      className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                      title="Edit"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete('category', cat._id)}
                      className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
            {!loading && filteredCategories.length === 0 && (
              <p className="text-center text-xs text-gray-400 py-8">No categories found</p>
            )}
          </div>
        </div>

        {/* Column 2: Sub-Categories */}
        <div className="bg-white rounded-2xl border border-blue-200/80 shadow-sm flex flex-col h-[600px]">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-blue-600" />
              <h2 className="font-bold text-gray-900">2. Sub-Categories ({filteredSubCategories.length})</h2>
            </div>
            <button
              onClick={() => openModal('subcategory')}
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
                value={subSearch}
                onChange={(e) => setSubSearch(e.target.value)}
                placeholder="Search sub-categories..."
                className="w-full pl-9 pr-3 py-2 text-xs border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {filteredSubCategories.map((sc) => {
              const active = selectedSubCategoryId === sc._id;
              const parentCat = categories.find((c) => c._id === getId(sc.category));
              return (
                <div
                  key={sc._id}
                  onClick={() => setSelectedSubCategoryId(active ? '' : sc._id)}
                  className={`p-3 rounded-xl border cursor-pointer transition-all flex items-start justify-between gap-2 ${
                    active
                      ? 'bg-blue-50 border-blue-400 shadow-sm'
                      : 'bg-white border-gray-200 hover:border-blue-200'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-gray-900 truncate">{sc.name}</p>
                    {parentCat && (
                      <span className="inline-block text-[11px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded mt-1">
                        {parentCat.name}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => openModal('subcategory', sc)}
                      className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                      title="Edit"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete('subcategory', sc._id)}
                      className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
            {!loading && filteredSubCategories.length === 0 && (
              <p className="text-center text-xs text-gray-400 py-8">No sub-categories found</p>
            )}
          </div>
        </div>

        {/* Column 3: Subjects */}
        <div className="bg-white rounded-2xl border border-emerald-200/80 shadow-sm flex flex-col h-[600px]">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-emerald-600" />
              <h2 className="font-bold text-gray-900">3. Subjects ({filteredSubjects.length})</h2>
            </div>
            <button
              onClick={() => openModal('subject')}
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
                value={subjSearch}
                onChange={(e) => setSubjSearch(e.target.value)}
                placeholder="Search subjects..."
                className="w-full pl-9 pr-3 py-2 text-xs border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {filteredSubjects.map((subj) => {
              const parentCat = categories.find((c) => c._id === getId(subj.category));
              const parentSub = subCategories.find((sc) => sc._id === getId(subj.subCategory));
              return (
                <div
                  key={subj._id}
                  className="p-3 rounded-xl border border-gray-200 bg-white hover:border-emerald-200 transition-all flex items-start justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-gray-900 truncate">{subj.name}</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {parentCat && (
                        <span className="text-[11px] bg-purple-50 text-purple-700 px-2 py-0.5 rounded">
                          {parentCat.name}
                        </span>
                      )}
                      {parentSub && (
                        <span className="text-[11px] bg-blue-50 text-blue-700 px-2 py-0.5 rounded">
                          {parentSub.name}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => openModal('subject', subj)}
                      className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                      title="Edit"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete('subject', subj._id)}
                      className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
            {!loading && filteredSubjects.length === 0 && (
              <p className="text-center text-xs text-gray-400 py-8">No subjects found</p>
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
              {(modal.type === 'subcategory' || modal.type === 'subject') && (
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Category *</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value, subCategory: '' })}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>{c.name}</option>
                    ))}
                  </select>
                </div>
              )}

              {modal.type === 'subject' && (
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Sub-Category (Optional)</label>
                  <select
                    value={formData.subCategory}
                    onChange={(e) => setFormData({ ...formData, subCategory: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="">Select Sub-Category</option>
                    {subCategoriesForModal.map((sc) => (
                      <option key={sc._id} value={sc._id}>{sc.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  placeholder={`Enter ${modal.type} name`}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  placeholder="Optional description"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-purple-500"
                />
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
                  className="px-4 py-2 rounded-lg bg-purple-600 text-white text-sm font-semibold hover:bg-purple-700 disabled:opacity-50"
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
