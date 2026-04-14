import { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';

const menuItems = [
  { label: 'Dashboard', path: '/app', icon: 'dashboard' },
  { label: 'ACF Manager', path: '/app/acf', icon: 'acf' },
  { label: 'Create New', path: '/app/create', icon: 'create', isDropdown: true },
  { label: 'Pages', path: '/app/pages', icon: 'pages' },
  { label: 'Posts', path: '/app/posts', icon: 'posts' },
  { label: 'Media', path: '/app/media', icon: 'media' },
  { label: 'Analytics', path: '/app/analytics', icon: 'analytics' },
  { label: 'AI Assistant', path: '/app/ai', icon: 'ai' },
  { label: 'Settings', path: '/app/settings', icon: 'settings' },
  { label: 'Admin', path: '/app/admin', icon: 'admin', adminOnly: true },
];

const icons = {
  dashboard: (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-4 0a1 1 0 01-1-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 01-1 1" />
    </svg>
  ),
  acf: (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  ),
  pages: (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  ),
  posts: (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
    </svg>
  ),
  media: (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  ),
  analytics: (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  ),
  ai: (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
    </svg>
  ),
  settings: (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  ),
  admin: (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  ),
  create: (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
    </svg>
  ),
};

export default function Sidebar({ isDesktop, desktopCollapsed, mobileOpen, onClose }) {
  const clearAuth = useStore((s) => s.clearAuth);
  const user = useStore((s) => s.user);
  const location = useLocation();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleDropdownClick = (path) => {
    const fullPath = path.includes('?') 
      ? `/app${path}` 
      : `/app${path}`;
    navigate(fullPath);
    setDropdownOpen(false);
    if (!isDesktop && onClose) onClose();
  };

  const visibleMenuItems = menuItems.filter(item => !item.adminOnly || user?.isAdmin);

  return (
    <>
      {!isDesktop && mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 bg-slate-900 text-slate-300 flex flex-col transition-all duration-300 ${
          isDesktop
            ? desktopCollapsed
              ? 'w-16'
              : 'w-60'
            : mobileOpen
              ? 'w-64 translate-x-0'
              : 'w-64 -translate-x-full'
        }`}
      >
        <div className={`flex items-center border-b border-slate-700/50 ${isDesktop && desktopCollapsed ? 'px-0 py-5 justify-center' : 'px-5 py-5 gap-3'}`}>
          <div className="h-8 w-8 bg-indigo-600 rounded-lg flex items-center justify-center shrink-0">
            <svg className="h-5 w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          {(!isDesktop || !desktopCollapsed) && (
            <span className="text-base font-bold text-white tracking-tight">ACF Admin</span>
          )}
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto sidebar-nav">
          {visibleMenuItems.map((item) => (
            <div key={item.path} className="relative group">
              {item.isDropdown ? (
                <div className="relative">
                  <button
                    onClick={() => {
                      setDropdownOpen(!dropdownOpen);
                      if (isDesktop && desktopCollapsed) return;
                      if (!isDesktop && onClose) onClose();
                    }}
                    className={`flex items-center rounded-lg text-sm font-medium transition w-full ${
                      isDesktop && desktopCollapsed ? 'px-0 py-2.5 justify-center' : 'px-3 py-2.5 gap-3'
                    } ${
                      location.pathname.startsWith('/create')
                        ? 'bg-indigo-600 text-white'
                        : 'hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <span className="shrink-0">{icons[item.icon]}</span>
                    {(!isDesktop || !desktopCollapsed) && (
                      <>
                        <span className="whitespace-nowrap flex-1 text-left">{item.label}</span>
                        <svg className={`h-4 w-4 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </>
                    )}
                  </button>
                  {dropdownOpen && (!isDesktop || !desktopCollapsed) && (
                    <div className="mt-1 ml-3 py-1 bg-slate-800 rounded-lg border border-slate-700 shadow-lg z-50">
                      <button
                        onClick={() => handleDropdownClick('/create?type=post')}
                        className="w-full px-4 py-2 text-sm text-left text-slate-300 hover:bg-slate-700 hover:text-white transition"
                      >
                        New Post
                      </button>
                      <button
                        onClick={() => handleDropdownClick('/create?type=page')}
                        className="w-full px-4 py-2 text-sm text-left text-slate-300 hover:bg-slate-700 hover:text-white transition"
                      >
                        New Page
                      </button>
                    </div>
                  )}
                  {isDesktop && desktopCollapsed && dropdownOpen && (
                    <div className="absolute left-full ml-2 top-0 px-2 py-1 bg-slate-800 text-white text-xs rounded-md whitespace-nowrap z-50">
                      <button onClick={() => handleDropdownClick('/create?type=post')} className="block hover:text-indigo-400">New Post</button>
                      <button onClick={() => handleDropdownClick('/create?type=page')} className="block hover:text-indigo-400">New Page</button>
                    </div>
                  )}
                </div>
              ) : (
                <NavLink
                  to={item.path}
                  onClick={() => !isDesktop && onClose()}
                  className={`flex items-center rounded-lg text-sm font-medium transition ${
                    isDesktop && desktopCollapsed ? 'px-0 py-2.5 justify-center' : 'px-3 py-2.5 gap-3'
                  } ${
                    location.pathname === item.path
                      ? 'bg-indigo-600 text-white'
                      : 'hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <span className="shrink-0">{icons[item.icon]}</span>
                  {(!isDesktop || !desktopCollapsed) && (
                    <span className="whitespace-nowrap">{item.label}</span>
                  )}
                </NavLink>
              )}
              {isDesktop && desktopCollapsed && !item.isDropdown && (
                <div className="absolute left-full ml-2 top-1/2 -translate-y-1/2 px-2 py-1 bg-slate-800 text-white text-xs rounded-md whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all pointer-events-none z-50">
                  {item.label}
                </div>
              )}
            </div>
          ))}
        </nav>

        <div className="border-t border-slate-700/50">
          <div className="relative group">
            <button
              onClick={() => {
                clearAuth();
                if (!isDesktop) onClose();
              }}
              className={`flex items-center rounded-lg text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-red-400 transition w-full ${
                isDesktop && desktopCollapsed ? 'px-0 py-2.5 justify-center' : 'px-3 py-2.5 gap-3'
              }`}
            >
              <span className="shrink-0">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </span>
              {(!isDesktop || !desktopCollapsed) && (
                <span className="whitespace-nowrap">Logout</span>
              )}
            </button>
            {isDesktop && desktopCollapsed && (
              <div className="absolute left-full ml-2 top-1/2 -translate-y-1/2 px-2 py-1 bg-slate-800 text-white text-xs rounded-md whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all pointer-events-none z-50">
                Logout
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
