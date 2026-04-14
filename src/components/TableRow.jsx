import { useState } from 'react';
import { useStore } from '../store/useStore';
import AIPromptPanel from './AIPromptPanel';

export default function TableRow({ row, isEven }) {
  const removeRow = useStore((s) => s.removeRow);
  const resetRow = useStore((s) => s.resetRow);
  const updateRow = useStore((s) => s.updateRow);
  const customFields = useStore((s) => s.customFields);
  const addToast = useStore((s) => s.addToast);
  const [aiField, setAiField] = useState(null);

  const getFieldValue = (fieldDef) => {
    return row[fieldDef.name] || '';
  };

  const handleFieldChange = (fieldDef, value) => {
    updateRow(row.id, fieldDef.name, value);
  };

  const isLoading = row.status === 'loading';
  const isAiActive = (fieldKey) => aiField === fieldKey;

  const toggleAI = (fieldDef) => {
    const fieldKey = fieldDef.name;
    setAiField(isAiActive(fieldKey) ? null : fieldKey);
  };

  const renderField = (fieldDef) => {
    const value = getFieldValue(fieldDef);
    const fieldKey = fieldDef.name;
    const isCustom = fieldDef.name.startsWith('cf_');
    const aiActive = isAiActive(fieldKey);

    const renderInput = () => {
      if (fieldDef.type === 'url') {
        return (
          <input
            type="url"
            value={value}
            onChange={(e) => handleFieldChange(fieldDef, e.target.value)}
            placeholder="https://example.com/..."
            disabled={isLoading}
            className="w-full px-3 py-1.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none disabled:opacity-50 transition bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs placeholder:text-slate-400 dark:placeholder:text-slate-500"
          />
        );
      }

      if (fieldDef.type === 'textarea') {
        return (
          <textarea
            value={value}
            onChange={(e) => handleFieldChange(fieldDef, e.target.value)}
            placeholder={fieldDef.label}
            rows={3}
            disabled={isLoading}
            className="w-full px-3 py-1.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none resize-none disabled:opacity-50 font-mono text-xs transition bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
          />
        );
      }

      if (fieldDef.type === 'number') {
        return (
          <input
            type="number"
            value={value}
            onChange={(e) => handleFieldChange(fieldDef, e.target.value)}
            placeholder={fieldDef.label}
            disabled={isLoading}
            className="w-full px-3 py-1.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none disabled:opacity-50 transition bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs placeholder:text-slate-400 dark:placeholder:text-slate-500"
          />
        );
      }

      return (
        <input
          type="text"
          value={value}
          onChange={(e) => handleFieldChange(fieldDef, e.target.value)}
          placeholder={fieldDef.label}
          disabled={isLoading}
          className="w-full px-3 py-1.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none disabled:opacity-50 transition bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs placeholder:text-slate-400 dark:placeholder:text-slate-500"
        />
      );
    };

    return (
      <div className="relative">
        {fieldDef.aiEnabled && (
          <button
            type="button"
            onClick={() => toggleAI(fieldDef)}
            disabled={isLoading}
            className={`absolute -top-1 right-1 inline-flex items-center gap-1 px-1.5 py-0.5 text-[9px] font-medium rounded transition ${aiActive ? 'bg-indigo-600 text-white shadow-sm' : isCustom ? 'bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 hover:bg-purple-100 dark:hover:bg-purple-900/50' : 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/50'} disabled:opacity-50 disabled:cursor-not-allowed z-10`}
            title={`Generate ${fieldDef.label} with AI`}
          >
            <svg className="h-2.5 w-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            AI
          </button>
        )}
        {renderInput()}
        {aiActive && (
          <AIPromptPanel
            field={fieldDef.label}
            existingContent={value}
            onInsert={(content) => {
              handleFieldChange(fieldDef, content);
              setAiField(null);
            }}
            onClose={() => setAiField(null)}
            addToast={addToast}
            systemPrompt={fieldDef.systemPrompt}
          />
        )}
      </div>
    );
  };

  const statusBadge =
    row.status === 'loading' ? (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 rounded-full border border-amber-200 dark:border-amber-800">
        <svg className="animate-spin h-3 w-3" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
        Updating
      </span>
    ) : row.status === 'success' ? (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 rounded-full border border-emerald-200 dark:border-emerald-800">
        <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
        </svg>
        Done
      </span>
    ) : row.status === 'error' ? (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-full border border-red-200 dark:border-red-800">
        <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
        </svg>
        Failed
      </span>
    ) : (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-full">
        <span className="h-1.5 w-1.5 bg-slate-400 rounded-full"></span>
        Pending
      </span>
    );

  return (
<tr className={`transition-colors ${isEven ? 'bg-slate-50/40 dark:bg-slate-800/40' : 'bg-white dark:bg-slate-900'} hover:bg-indigo-50/30 dark:hover:bg-indigo-900/10`}>
      <td className="px-2 sm:px-4 py-2 sm:py-3">
        <div className="relative">
          <input
            type="text"
            value={row.pageId || ''}
            onChange={(e) => updateRow(row.id, 'pageId', e.target.value)}
            placeholder="ID"
            disabled={isLoading}
            className="w-16 sm:w-full px-2 sm:px-3 py-1.5 text-xs sm:text-sm border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none disabled:opacity-50 transition bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
          />
        </div>
      </td>
      {customFields.map((fieldDef) => (
        <td key={fieldDef.id} className="px-2 sm:px-4 py-2 sm:py-3 min-w-[120px]">
          {renderField(fieldDef)}
        </td>
      ))}
      <td className="px-2 sm:px-4 py-2 sm:py-3 align-middle">
        <div className="flex flex-col gap-1">
          {statusBadge}
          {row.message && row.status === 'error' && (
            <span className="text-[10px] text-red-500 dark:text-red-400 truncate max-w-[80px] sm:max-w-[120px]" title={row.message}>
              {row.message}
            </span>
          )}
        </div>
      </td>
      <td className="px-2 sm:px-4 py-2 sm:py-3 align-middle">
        <div className="flex items-center gap-0.5 sm:gap-1">
          <button
            onClick={() => resetRow(row.id)}
            disabled={isLoading}
            className="text-slate-400 dark:text-slate-500 hover:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/20 rounded p-1 sm:p-1.5 disabled:opacity-30 disabled:cursor-not-allowed transition"
            title="Reset row"
          >
            <svg className="h-3.5 w-3.5 sm:h-4 sm:w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
          <button
            onClick={() => removeRow(row.id)}
            disabled={isLoading}
            className="text-slate-400 dark:text-slate-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded p-1 sm:p-1.5 disabled:opacity-30 disabled:cursor-not-allowed transition"
            title="Remove row"
          >
            <svg className="h-3.5 w-3.5 sm:h-4 sm:w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </td>
    </tr>
  );
}
