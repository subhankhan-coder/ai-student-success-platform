import { NavLink } from 'react-router-dom';
import { GraduationCap, X } from 'lucide-react';
import { NAV_CONFIG } from '../../utils/navConfig';
import useAuth from '../../hooks/useAuth.js';

export default function Sidebar({ open, onClose }) {
  const { user } = useAuth();
  const items = NAV_CONFIG[user?.role] || [];

  return (
    <>
      {open && <div className="fixed inset-0 bg-slate-950/50 z-30 lg:hidden" onClick={onClose} />}
      <aside
        className={`fixed z-40 lg:z-0 top-0 left-0 h-full w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col transition-transform duration-200 lg:translate-x-0 lg:static ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-5 h-16 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-primary-600 text-white p-1.5">
              <GraduationCap size={18} />
            </div>
            <span className="font-semibold text-sm text-slate-900 dark:text-slate-100 leading-tight">
              Student Success<br />Platform
            </span>
          </div>
          <button onClick={onClose} className="lg:hidden text-slate-400">
            <X size={20} />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`
              }
            >
              <item.icon size={18} />
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}
