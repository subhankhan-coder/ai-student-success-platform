export default function EmptyState({ icon: Icon, title = 'Nothing here yet', message, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-4">
      {Icon && (
        <div className="rounded-full bg-slate-100 dark:bg-slate-800 p-3 mb-3 text-slate-400">
          <Icon size={24} />
        </div>
      )}
      <h4 className="font-medium text-slate-700 dark:text-slate-200">{title}</h4>
      {message && <p className="text-sm text-slate-400 mt-1 max-w-sm">{message}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
