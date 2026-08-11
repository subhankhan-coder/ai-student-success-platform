import { Link } from 'react-router-dom';
import { CompassIcon } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-6 bg-slate-50 dark:bg-slate-950">
      <div className="rounded-full bg-primary-50 dark:bg-primary-900/30 text-primary-600 p-4 mb-5">
        <CompassIcon size={32} />
      </div>
      <h1 className="text-4xl font-bold text-slate-900 dark:text-slate-100">404</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400 max-w-sm">
        The page you're looking for doesn't exist or may have been moved.
      </p>
      <Link to="/" className="btn-primary mt-6">
        Back to Home
      </Link>
    </div>
  );
}
