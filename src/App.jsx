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

function App() {
  const isAuthenticated = useStore((s) => s.isAuthenticated);
  const user = useStore((s) => s.user);
  const loadProfile = useStore((s) => s.loadProfile);
  const loadSites = useStore((s) => s.loadSites);

  useEffect(() => {
    if (isAuthenticated && !user) {
      loadProfile();
      loadSites();
    }
  }, [isAuthenticated, user]);

  return (
    <Routes>
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/" replace /> : <Login />}
      />
      <Route
        path="/register"
        element={isAuthenticated ? <Navigate to="/" replace /> : <Register />}
      />
      <Route
        path="/"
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
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
