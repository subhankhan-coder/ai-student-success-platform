import { Link } from 'react-router-dom';
import { ServerCrash } from 'lucide-react';

export default function ServerError() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-6 bg-slate-50 dark:bg-slate-950">
      <div className="rounded-full bg-red-50 dark:bg-red-900/30 text-red-600 p-4 mb-5">
        <ServerCrash size={32} />
      </div>
      <h1 className="text-4xl font-bold text-slate-900 dark:text-slate-100">500</h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400 max-w-sm">
        Something went wrong on our end. Please try again in a moment.
      </p>
      <Link to="/" className="btn-primary mt-6">
        Back to Home
      </Link>
    </div>
  );
}
