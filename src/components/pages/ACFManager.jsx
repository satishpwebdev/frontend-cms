import { useEffect, useState } from 'react';
import { useStore } from '../../store/useStore';
import { rowApi, wpApi } from '../../utils/apiClient';
import TableRow from '../TableRow';
import ImportExport from '../ImportExport';
import CustomFieldsManager from '../CustomFieldsManager';

export default function ACFManager() {
  const rows = useStore((s) => s.rows);
  const isUpdating = useStore((s) => s.isUpdating);
  const activeSiteId = useStore((s) => s.activeSiteId);
  const addRow = useStore((s) => s.addRow);
  const setIsUpdating = useStore((s) => s.setIsUpdating);
  const setRowStatus = useStore((s) => s.setRowStatus);
  const addToast = useStore((s) => s.addToast);
  const loadRows = useStore((s) => s.loadRows);
  const loadCustomFields = useStore((s) => s.loadCustomFields);
  const customFields = useStore((s) => s.customFields);
  const [showFieldsModal, setShowFieldsModal] = useState(false);

  useEffect(() => {
    if (activeSiteId) {
      loadRows(activeSiteId);
    }
  }, [activeSiteId]);

  const filledRows = rows.filter((r) => r.pageId).length;
  const successCount = rows.filter((r) => r.status === 'success').length;
  const errorCount = rows.filter((r) => r.status === 'error').length;
  const idleCount = rows.filter((r) => r.status === 'idle' && r.pageId).length;

  const handleSaveToDB = async () => {
    if (!activeSiteId) {
      addToast('error', 'No site selected');
      return;
    }

    setIsUpdating(true);

    try {
      const rowsToSync = rows.filter((r) => r.pageId && r.status !== 'success');
      if (rowsToSync.length > 0) {
        await rowApi.bulkUpdate(
          rowsToSync.map((r) => {
            const rowData = { id: r.id, pageId: r.pageId, status: r.status, message: r.message };
            customFields.forEach((field) => {
              const camelName = field.name.replace(/_([a-z])/g, (_, l) => l.toUpperCase());
              rowData[field.name] = r[field.name] ?? r[camelName] ?? '';
            });
            return rowData;
          })
        );
      }
      addToast('success', 'Rows saved to database');
    } catch (err) {
      void err;
      addToast('error', 'Failed to save rows');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleUpdateAll = async () => {
    if (!activeSiteId) {
      addToast('error', 'No site selected');
      return;
    }

    setIsUpdating(true);
    let sCount = 0;
    let eCount = 0;

    for (const row of rows) {
      if (!row.pageId) {
        setRowStatus(row.id, 'error', 'Page ID required');
        eCount++;
        continue;
      }

      setRowStatus(row.id, 'loading', 'Updating...');

      const acfData = {};
      customFields.forEach((field) => {
        const value = row[field.name];
        if (value && typeof value === 'string' && value.trim()) {
          acfData[field.name] = value;
        }
      });

      if (Object.keys(acfData).length === 0) {
        setRowStatus(row.id, 'error', 'At least one field required');
        eCount++;
        continue;
      }

      try {
        const { data } = await wpApi.updatePageAcf(activeSiteId, row.pageId, acfData);
        if (data.success) {
          setRowStatus(row.id, 'success', 'Updated successfully');
          sCount++;
        } else {
          setRowStatus(row.id, 'error', data.error || 'Update failed');
          eCount++;
        }
      } catch (err) {
        setRowStatus(row.id, 'error', err.response?.data?.error || 'Network error');
        eCount++;
      }
    }

    setIsUpdating(false);

    if (eCount === 0) {
      addToast('success', `All ${sCount} page(s) updated successfully`);
    } else {
      addToast('error', `${sCount} succeeded, ${eCount} failed`);
    }
  };

  const handleSyncFromDB = async () => {
    if (!activeSiteId) return;
    await loadRows(activeSiteId);
    addToast('success', 'Rows synced from database');
  };

  return (
    <div className="p-4 sm:p-6">
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-1">
          <div className="h-8 w-8 sm:h-9 sm:w-9 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg sm:rounded-xl flex items-center justify-center shrink-0">
            <svg className="h-4 w-4 sm:h-5 sm:w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">ACF Field Manager</h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 hidden sm:block">Manage and bulk update WordPress ACF fields with AI assistance</p>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="px-3 sm:px-5 py-3 sm:py-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{rows.length} row{rows.length !== 1 ? 's' : ''}</span>
              {filledRows > 0 && (
                <span className="text-xs text-slate-400">•</span>
              )}
              {idleCount > 0 && (
                <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 rounded-full">
                  {idleCount} ready
                </span>
              )}
              {successCount > 0 && (
                <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 rounded-full">
                  {successCount} updated
                </span>
              )}
              {errorCount > 0 && (
                <span className="inline-flex items-center px-2 py-0.5 text-xs font-medium bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-full">
                  {errorCount} failed
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setShowFieldsModal(true)}
                disabled={isUpdating}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm font-medium text-purple-700 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/40 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                <svg className="h-3.5 w-3.5 sm:h-4 sm:w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                </svg>
                <span className="hidden sm:inline">Manage Fields</span>
                <span className="sm:hidden">Fields</span>
              </button>
              <button
                onClick={handleSyncFromDB}
                disabled={isUpdating}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                <svg className="h-3.5 w-3.5 sm:h-4 sm:w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <span className="hidden sm:inline">Sync</span>
              </button>
              <button
                onClick={handleSaveToDB}
                disabled={isUpdating}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg hover:bg-emerald-100 dark:hover:bg-emerald-900/40 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                <svg className="h-3.5 w-3.5 sm:h-4 sm:w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                </svg>
                <span className="hidden sm:inline">Save</span>
              </button>
              <ImportExport />
              <button
                onClick={addRow}
                disabled={isUpdating}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                <svg className="h-3.5 w-3.5 sm:h-4 sm:w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                <span className="hidden sm:inline">Add Row</span>
                <span className="sm:hidden">Add</span>
              </button>
              <button
                onClick={handleUpdateAll}
                disabled={isUpdating || filledRows === 0}
                className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium text-white bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition shadow-sm"
              >
                {isUpdating ? (
                  <>
                    <svg className="animate-spin h-3.5 w-3.5 sm:h-4 sm:w-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    <span className="hidden sm:inline">Updating...</span>
                  </>
                ) : (
                  <>
                    <svg className="h-3.5 w-3.5 sm:h-4 sm:w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    <span className="hidden sm:inline">Update All</span>
                    <span className="sm:hidden">Update</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto -mx-3 sm:mx-0">
          <table className="w-full min-w-[800px] sm:min-w-[1000px]">
            <thead>
              <tr className="bg-gradient-to-r from-slate-50 to-slate-100/50 dark:from-slate-800 dark:to-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                <th className="text-left text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider px-2 sm:px-4 py-2 sm:py-3">
                  Page ID
                </th>
                {customFields.map((field) => (
                  <th key={field.id} className={`text-left text-xs font-semibold uppercase tracking-wider px-2 sm:px-4 py-2 sm:py-3 min-w-[100px] ${field.name.startsWith('cf_') ? 'text-purple-600 dark:text-purple-400' : 'text-slate-600 dark:text-slate-400'}`}>
                    <span className="hidden sm:inline">{field.label}</span>
                    <span className="sm:hidden">{field.label.substring(0, 6)}..</span>
                  </th>
                ))}
                <th className="text-left text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider px-2 sm:px-4 py-2 sm:py-3 w-20 sm:w-28">
                  Status
                </th>
                <th className="text-left text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider px-2 sm:px-4 py-2 sm:py-3 w-20 sm:w-28">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {rows.map((row, index) => (
                <TableRow 
                  key={row.id} 
                  row={row} 
                  isEven={index % 2 === 1}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {showFieldsModal && (
        <CustomFieldsManager 
          siteId={activeSiteId} 
          onClose={() => {
            setShowFieldsModal(false);
            loadCustomFields(activeSiteId);
          }} 
        />
      )}
    </div>
  );
}
