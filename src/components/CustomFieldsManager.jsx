import { useState, useEffect } from 'react';
import { siteFieldApi } from '../utils/apiClient';
import { useStore } from '../store/useStore';

export default function CustomFieldsManager({ siteId, onClose }) {
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: '', label: '', type: 'text', aiEnabled: true, systemPrompt: '' });
  const addToast = useStore((s) => s.addToast);

  useEffect(() => {
    if (siteId) {
      loadFields();
    } else {
      addToast('error', 'No site selected. Please select a site first.');
      setLoading(false);
    }
  }, [siteId]);

  const loadFields = async () => {
    if (!siteId) {
      addToast('error', 'No site selected');
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      console.log('[CustomFieldsManager] Loading fields for siteId:', siteId);
      const { data } = await siteFieldApi.getAll(siteId);
      console.log('[CustomFieldsManager] Fields loaded:', data.fields);
      setFields(data.fields || []);
    } catch (err) {
      console.error('[CustomFieldsManager] Load fields error:', err);
      addToast('error', err.response?.data?.error || 'Failed to load fields');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.label) {
      addToast('error', 'Name and label are required');
      return;
    }

    if (!/^[a-z][a-z0-9_]*$/.test(form.name)) {
      addToast('error', 'Name must be lowercase with letters, numbers, and underscores only');
      return;
    }

    setSaving(true);
    try {
      console.log('[CustomFieldsManager] Creating field:', form);
      if (editingId) {
        await siteFieldApi.update(editingId, { label: form.label, type: form.type, aiEnabled: form.aiEnabled, systemPrompt: form.systemPrompt });
        addToast('success', 'Field updated');
      } else {
        const { data } = await siteFieldApi.create(siteId, form);
        console.log('[CustomFieldsManager] Field created:', data);
        addToast('success', 'Field created');
      }
      setShowAddForm(false);
      setEditingId(null);
      setForm({ name: '', label: '', type: 'text', aiEnabled: true, systemPrompt: '' });
      loadFields();
    } catch (err) {
      console.error('[CustomFieldsManager] Create error:', err);
      addToast('error', err.response?.data?.error || 'Failed to save field');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (field) => {
    setEditingId(field.id);
    setForm({ name: field.name, label: field.label, type: field.type, aiEnabled: field.aiEnabled, systemPrompt: field.systemPrompt || '' });
    setShowAddForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this field? Existing data will be preserved.')) return;
    try {
      await siteFieldApi.delete(id);
      addToast('success', 'Field deleted');
      loadFields();
    } catch {
      addToast('error', 'Failed to delete field');
    }
  };

  const handleMove = async (id, direction) => {
    const idx = fields.findIndex((f) => f.id === id);
    if (idx < 0) return;
    const newIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (newIdx < 0 || newIdx >= fields.length) return;

    const newFields = [...fields];
    [newFields[idx], newFields[newIdx]] = [newFields[newIdx], newFields[idx]];

    setFields(newFields);

    for (let i = 0; i < newFields.length; i++) {
      await siteFieldApi.update(newFields[i].id, { order: i });
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xl w-full max-w-lg max-h-[80vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Manage Custom Fields</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition">
            <svg className="h-5 w-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin h-6 w-6 border-2 border-indigo-600 border-t-transparent rounded-full"></div>
            </div>
          ) : fields.length === 0 && !showAddForm ? (
            <div className="text-center py-8">
              <p className="text-slate-500 dark:text-slate-400 mb-4">No custom fields yet</p>
              <button
                onClick={() => setShowAddForm(true)}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
              >
                Add First Field
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {fields.map((field, idx) => (
                <div
                  key={field.id}
                  className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg"
                >
                  <div className="flex flex-col gap-1">
                    <button
                      onClick={() => handleMove(field.id, 'up')}
                      disabled={idx === 0}
                      className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded disabled:opacity-30 transition"
                    >
                      <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleMove(field.id, 'down')}
                      disabled={idx === fields.length - 1}
                      className="p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded disabled:opacity-30 transition"
                    >
                      <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-slate-900 dark:text-white">{field.label}</span>
                      <code className="text-xs bg-slate-200 dark:bg-slate-700 px-1.5 py-0.5 rounded">{field.name}</code>
                      <span className="text-xs bg-slate-200 dark:bg-slate-700 px-1.5 py-0.5 rounded">{field.type}</span>
                      {field.aiEnabled && (
                        <span className="text-xs bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 px-1.5 py-0.5 rounded">AI</span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleEdit(field)}
                      className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition"
                    >
                      <svg className="h-4 w-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleDelete(field.id)}
                      className="p-2 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition"
                    >
                      <svg className="h-4 w-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {showAddForm && (
            <form onSubmit={handleSubmit} className="mt-4 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg space-y-4">
              <h3 className="font-medium text-slate-900 dark:text-white">{editingId ? 'Edit Field' : 'Add New Field'}</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    Field Name (key)
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '') })}
                    disabled={editingId}
                    placeholder="video_url"
                    className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white disabled:opacity-50"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">Lowercase, letters, numbers, underscores only</p>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Display Label</label>
                  <input
                    type="text"
                    value={form.label}
                    onChange={(e) => setForm({ ...form, label: e.target.value })}
                    placeholder="Video URL"
                    className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Type</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                  >
                    <option value="text">Text</option>
                    <option value="number">Number</option>
                    <option value="textarea">Textarea</option>
                    <option value="url">URL</option>
                  </select>
                </div>
                <div className="flex items-center gap-2 pt-6">
                  <input
                    type="checkbox"
                    id="aiEnabled"
                    checked={form.aiEnabled}
                    onChange={(e) => setForm({ ...form, aiEnabled: e.target.checked })}
                    className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <label htmlFor="aiEnabled" className="text-sm text-slate-700 dark:text-slate-300">
                    Enable AI generation
                  </label>
                </div>
              </div>
              {form.aiEnabled && (
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                    AI System Prompt (optional)
                  </label>
                  <textarea
                    value={form.systemPrompt}
                    onChange={(e) => setForm({ ...form, systemPrompt: e.target.value })}
                    placeholder="Custom instructions for AI generation..."
                    rows={4}
                    className="w-full px-3 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 text-slate-900 dark:text-white resize-y"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">Leave empty to use default prompt</p>
                </div>
              )}
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => { setShowAddForm(false); setEditingId(null); setForm({ name: '', label: '', type: 'text', aiEnabled: true, systemPrompt: '' }); }}
                  className="px-4 py-2 text-sm text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition"
                >
                  {saving ? 'Saving...' : editingId ? 'Update' : 'Add Field'}
                </button>
              </div>
            </form>
          )}
        </div>

        {!showAddForm && (
          <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800">
            <button
              onClick={() => setShowAddForm(true)}
              className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Field
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
