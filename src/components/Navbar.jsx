import { useStore } from '../store/useStore';

export default function Navbar() {
  const clearAuth = useStore((s) => s.clearAuth);

  return (
    <nav className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between sticky top-0 z-40">
      <span className="text-lg font-bold text-slate-900">ACF Mini CMS</span>
      <button
        onClick={clearAuth}
        className="text-sm text-slate-600 hover:text-red-600 transition font-medium"
      >
        Logout
      </button>
    </nav>
  );
}
