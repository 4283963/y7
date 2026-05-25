import { Outlet, Link, useLocation } from 'react-router-dom';

function isActive(current, target) {
  if (target === '/') return current === '/';
  return current.startsWith(target);
}

export default function App() {
  const { pathname } = useLocation();

  const linkClass = (path) =>
    'px-3 py-2 rounded-md text-sm font-medium transition ' +
    (isActive(pathname, path)
      ? 'bg-slate-800 text-white'
      : 'text-slate-300 hover:text-white hover:bg-slate-700');

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="bg-slate-900 text-white shadow">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="text-xl font-bold tracking-tight">
            Post Editor
          </Link>
          <nav className="flex gap-2">
            <Link to="/" className={linkClass('/')}>
              首页
            </Link>
            <Link to="/editor" className={linkClass('/editor')}>
              编辑器
            </Link>
          </nav>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
}
