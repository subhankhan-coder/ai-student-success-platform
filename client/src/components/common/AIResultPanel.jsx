import { Sparkles } from 'lucide-react';

export default function AIResultPanel({ result, source, loading }) {
  if (loading) {
    return (
      <div className="mt-4 p-4 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 text-sm text-slate-400 flex items-center gap-2">
        <Sparkles className="animate-pulse" size={16} /> Generating response…
      </div>
    );
  }

  if (!result) return null;

  return (
    <div className="mt-4 p-4 rounded-lg bg-primary-50/60 dark:bg-primary-900/20 border border-primary-100 dark:border-primary-900/40 animate-fadeIn">
      <div className="flex items-center gap-2 mb-2 text-primary-700 dark:text-primary-300 text-xs font-medium uppercase tracking-wide">
        <Sparkles size={14} /> AI Response {source === 'mock' && <span className="normal-case text-slate-400">(sample — connect OpenAI key for live answers)</span>}
      </div>
      <p className="text-sm text-slate-700 dark:text-slate-200 whitespace-pre-line">{result}</p>
    </div>
  );
}
