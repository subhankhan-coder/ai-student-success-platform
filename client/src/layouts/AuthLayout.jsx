import { Outlet, Link } from 'react-router-dom';
import { GraduationCap } from 'lucide-react';

export default function AuthLayout() {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-slate-50 dark:bg-slate-950">
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-20">
        <Link to="/" className="flex items-center gap-2 mb-10">
          <div className="rounded-lg bg-primary-600 text-white p-2">
            <GraduationCap size={20} />
          </div>
          <span className="font-semibold text-slate-900 dark:text-slate-100">AI Student Success Platform</span>
        </Link>
        <div className="w-full max-w-sm mx-auto lg:mx-0">
          <Outlet />
        </div>
      </div>
      <div className="hidden lg:flex items-center justify-center bg-gradient-to-br from-primary-600 to-primary-900 text-white p-16 relative overflow-hidden">
        <div className="max-w-md relative z-10">
          <h2 className="text-3xl font-bold leading-tight mb-4">
            Predict risk early. Guide students better.
          </h2>
          <p className="text-primary-100">
            AI-powered attendance, performance, and engagement insights that help advisors and
            faculty support every student before they fall behind.
          </p>
        </div>
        <div className="absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-white/10" />
        <div className="absolute -top-16 -left-16 h-72 w-72 rounded-full bg-white/10" />
      </div>
    </div>
  );
}
