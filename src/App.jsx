import { useEffect } from 'react';
import { useStore } from './store/useStore';
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Register from './components/Register';
import Layout from './components/Layout';
import Dashboard from './components/pages/Dashboard';
import ACFManager from './components/pages/ACFManager';
import PagesList from './components/pages/PagesList';
import PostsList from './components/pages/PostsList';
import MediaLibrary from './components/pages/MediaLibrary';
import Analytics from './components/pages/Analytics';
import AIChat from './components/pages/AIChat';
import Settings from './components/pages/Settings';
import Admin from './components/pages/Admin';
import NewPost from './components/pages/NewPost';
import Landing from './pages/Landing';

function App() {
  const isAuthenticated = useStore((s) => s.isAuthenticated);
  const user = useStore((s) => s.user);
  const initialLoading = useStore((s) => s.initialLoading);
  const loadProfile = useStore((s) => s.loadProfile);
  const loadSites = useStore((s) => s.loadSites);

  useEffect(() => {
    if (isAuthenticated && !user) {
      loadProfile();
      loadSites();
    }
  }, [isAuthenticated, user]);

  if (initialLoading && isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#0f0f23] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-10 w-10 border-4 border-indigo-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-sm text-slate-500 dark:text-slate-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/"
        element={isAuthenticated ? <Navigate to="/app" replace /> : <Landing />}
      />
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/app" replace /> : <Login />}
      />
      <Route
        path="/register"
        element={isAuthenticated ? <Navigate to="/app" replace /> : <Register />}
      />
      <Route
        path="/app"
        element={isAuthenticated ? <Layout /> : <Navigate to="/login" replace />}
      >
        <Route index element={<Dashboard />} />
        <Route path="acf" element={<ACFManager />} />
        <Route path="pages" element={<PagesList />} />
        <Route path="posts" element={<PostsList />} />
        <Route path="media" element={<MediaLibrary />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="ai" element={<AIChat />} />
        <Route path="settings" element={<Settings />} />
        <Route path="admin" element={<Admin />} />
        <Route path="create" element={<NewPost />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
