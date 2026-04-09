import { useRef } from 'react';
import Papa from 'papaparse';
import { useStore } from '../store/useStore';

export default function ImportExport() {
  const fileInputRef = useRef(null);
  const setRows = useStore((s) => s.setRows);
  const rows = useStore((s) => s.rows);
  const addToast = useStore((s) => s.addToast);

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = file.name.split('.').pop().toLowerCase();

    if (ext === 'json') {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const data = JSON.parse(event.target.result);
          const parsed = Array.isArray(data) ? data : [data];
          setRows(parsed);
          addToast('success', `Imported ${parsed.length} row(s) from JSON`);
        } catch {
          addToast('error', 'Invalid JSON file');
        }
      };
      reader.readAsText(file);
    } else if (ext === 'csv') {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (result) => {
          const mapped = result.data.map((row) => ({
            pageId: row.page_id || row.PageID || row.pageId || '',
            slug: row.slug || row.Slug || '',
            course: row.course || row.Course || '',
            details: row.details || row.Details || '',
            content: row.content || row.Content || '',
            tabs_links: row.tabs_links || row.TabsLinks || '',
            banner_url: row.banner_url || row.BannerUrl || row.banner || '',
          }));
          setRows(mapped);
          addToast('success', `Imported ${mapped.length} row(s) from CSV`);
        },
        error: () => {
          addToast('error', 'Failed to parse CSV file');
        },
      });
    } else {
      addToast('error', 'Unsupported file type. Use .csv or .json');
    }

    e.target.value = '';
  };

  const exportJSON = () => {
    const data = rows.map(({ pageId, course, details, content, tabs_links, banner_url }) => ({
      pageId,
      course,
      details,
      content,
      tabs_links,
      banner_url,
    }));
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    downloadBlob(blob, 'acf-pages.json');
    addToast('success', 'Exported to JSON');
  };

  const exportCSV = () => {
    const data = rows.map(({ pageId, course, details, content, tabs_links, banner_url }) => ({
      page_id: pageId,
      course,
      details,
      content,
      tabs_links,
      banner_url,
    }));
    const csv = Papa.unparse(data);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    downloadBlob(blob, 'acf-pages.csv');
    addToast('success', 'Exported to CSV');
  };

  const downloadBlob = (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex items-center gap-2">
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,.json"
        onChange={handleFileUpload}
        className="hidden"
      />
      <button
        onClick={() => fileInputRef.current?.click()}
        className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition"
      >
        Import
      </button>
      <div className="relative group">
        <button className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition">
          Export
        </button>
        <div className="absolute right-0 mt-1 w-32 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
          <button
            onClick={exportJSON}
            className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-t-lg transition"
          >
            JSON
          </button>
          <button
            onClick={exportCSV}
            className="w-full text-left px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-b-lg transition"
          >
            CSV
          </button>
        </div>
      </div>
    </div>
  );
}
