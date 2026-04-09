import { useState } from 'react';
import { generateWithAI } from '../utils/ai';

export default function AIPromptPanel({ field, existingContent, onInsert, onClose, addToast, systemPrompt }) {
  const [prompt, setPrompt] = useState('');
  const [generating, setGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setGenerating(true);
    const result = await generateWithAI(field, prompt, existingContent, systemPrompt);
    setGenerating(false);

    if (result.success) {
      onInsert(result.content);
      addToast('success', `${field.charAt(0).toUpperCase() + field.slice(1)} generated successfully`);
    } else {
      addToast('error', result.error);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      handleGenerate();
    }
  };

  return (
    <div className="mt-2 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/50 dark:to-purple-950/50 border border-indigo-200 dark:border-indigo-800 rounded-lg p-3 animate-fade-in">
      <div className="flex items-start gap-2 mb-2">
        <svg className="h-4 w-4 text-indigo-600 dark:text-indigo-400 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
        <span className="text-xs font-medium text-indigo-700 dark:text-indigo-300">
          Describe what you want to generate
        </span>
      </div>

      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="e.g., A modern hero section with gradient background, heading, subtitle and CTA button"
        rows={2}
        disabled={generating}
        className="w-full px-3 py-2 text-sm border border-indigo-200 dark:border-indigo-800 rounded-md focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 outline-none resize-none disabled:opacity-50 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500"
      />

      <div className="flex items-center justify-between mt-2">
        <span className="text-[10px] text-slate-400 dark:text-slate-500">⌘/Ctrl + Enter to generate</span>
        <div className="flex items-center gap-2">
          <button
            onClick={onClose}
            disabled={generating}
            className="px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 disabled:opacity-50 transition"
          >
            Cancel
          </button>
          <button
            onClick={handleGenerate}
            disabled={generating || !prompt.trim()}
            className="px-4 py-1.5 text-xs font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center gap-1.5"
          >
            {generating ? (
              <>
                <svg className="animate-spin h-3 w-3" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Generating...
              </>
            ) : (
              <>
                <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Generate
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
