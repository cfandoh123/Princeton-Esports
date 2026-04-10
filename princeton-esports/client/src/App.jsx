import React, { Suspense, lazy, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import useAuthStore from './stores/authStore';
import usePresenceStore from './stores/presenceStore';
import useChatStore from './stores/chatStore';
import Navbar from './components/common/Navbar';
import Loading from './components/common/Loading';

// Lazy-loaded pages
const Landing = lazy(() => import('./pages/Landing'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const GamerProfile = lazy(() => import('./pages/GamerProfile'));
const EditProfile = lazy(() => import('./pages/EditProfile'));
const Games = lazy(() => import('./pages/Games'));
const GameDetail = lazy(() => import('./pages/GameDetail'));
const Leaderboard = lazy(() => import('./pages/Leaderboard'));
const Chat = lazy(() => import('./pages/Chat'));
const FindAGame = lazy(() => import('./pages/FindAGame'));
const About = lazy(() => import('./pages/About'));

function ProtectedRoute({ children }) {
  const { authenticated, loading } = useAuthStore();
  if (loading) return <Loading />;
  if (!authenticated) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const { checkAuth, authenticated, loading } = useAuthStore();
  const initPresence = usePresenceStore(s => s.init);
  const initChat = useChatStore(s => s.initSocket);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    if (authenticated) {
      const cleanupPresence = initPresence();
      const cleanupChat = initChat();
      return () => {
        if (cleanupPresence) cleanupPresence();
        if (cleanupChat) cleanupChat();
      };
    }
  }, [authenticated, initPresence, initChat]);

  if (loading) return <Loading />;

  return (
    <>
      {authenticated && <Navbar />}
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route path="/" element={authenticated ? <Navigate to="/home" replace /> : <Landing />} />
          <Route path="/home" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/profile/edit" element={<ProtectedRoute><EditProfile /></ProtectedRoute>} />
          <Route path="/profile/:netid" element={<ProtectedRoute><GamerProfile /></ProtectedRoute>} />
          <Route path="/games" element={<ProtectedRoute><Games /></ProtectedRoute>} />
          <Route path="/games/:slug" element={<ProtectedRoute><GameDetail /></ProtectedRoute>} />
          <Route path="/leaderboard" element={<ProtectedRoute><Leaderboard /></ProtectedRoute>} />
          <Route path="/chat" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
          <Route path="/chat/:conversationId" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
          <Route path="/find-a-game" element={<ProtectedRoute><FindAGame /></ProtectedRoute>} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </>
  );
}
