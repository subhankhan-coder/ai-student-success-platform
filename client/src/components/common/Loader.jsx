import { Loader2 } from 'lucide-react';

export default function Loader({ label = 'Loading…', fullscreen = false }) {
  const content = (
    <div className="flex flex-col items-center justify-center gap-2 text-slate-400">
      <Loader2 className="animate-spin" size={28} />
      <span className="text-sm">{label}</span>
    </div>
  );

  if (fullscreen) {
    return <div className="min-h-screen flex items-center justify-center">{content}</div>;
  }
  return <div className="py-12">{content}</div>;
}
