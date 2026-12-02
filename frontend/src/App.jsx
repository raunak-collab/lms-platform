import { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth, useUser } from '@clerk/react';
import { useStore, api, setClerkGetToken } from './store/useStore';

// Layout & global components
import Sidebar from './components/Sidebar';
import NotificationToast from './components/NotificationToast';

// Pages
import LandingPage from './pages/LandingPage';
import AuthPages from './pages/AuthPages';
import UserDashboard from './pages/UserDashboard';
import VideoLibrary from './pages/VideoLibrary';
import VideoPlayer from './pages/VideoPlayer';
import AdminDashboard from './pages/AdminDashboard';
import VideoManagement from './pages/VideoManagement';
import ProfilePage from './pages/ProfilePage';
import CertificatesPage from './pages/CertificatesPage';
import BlogsPage from './pages/BlogsPage';
import ArticleReader from './pages/ArticleReader';
import BlogManagement from './pages/BlogManagement';

// Protected Route Guard
function ProtectedRoute({ children }) {
  const { isAuthenticated } = useStore();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

// Admin Route Guard
function AdminRoute({ children }) {
  const { isAuthenticated, user } = useStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return children;
}

// Public Route Guard (Redirects away from Login/Register if already logged in)
function PublicRoute({ children }) {
  const { isAuthenticated } = useStore();
  return !isAuthenticated ? children : <Navigate to="/dashboard" replace />;
}


// Clerk State Synchronization Manager
function ClerkSyncManager({ children }) {
  const { isLoaded, isSignedIn, getToken, signOut } = useAuth();
  const { setUser } = useStore();
  const [syncing, setSyncing] = useState(true);
  const [syncError, setSyncError] = useState(false);

  useEffect(() => {
    setClerkGetToken(getToken);

    if (!isLoaded) return;

    let cancelled = false;

    if (!isSignedIn) {
      setUser(null);
      setSyncError(false);
      setSyncing(false);

      return () => {
        cancelled = true;
      };
    }

    // IMPORTANT: Start synchronization before protected routes render.
    setSyncing(true);
    setSyncError(false);

    const syncUser = async () => {
      let lastError;

      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const token = await getToken();

          if (!token) {
            throw new Error('Clerk authentication token is missing.');
          }

          const res = await api.get('/auth/profile', {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          if (cancelled) return;

          setUser(res.data);
          setSyncError(false);
          return;
        } catch (error) {
          lastError = error;

          if (attempt === 0) {
            await new Promise(resolve => setTimeout(resolve, 1500));
          }
        }
      }

      if (!cancelled) {
        console.error(
          'Failed to sync Clerk user with database:',
          lastError
        );

        setUser(null);
        setSyncError(true);
      }
    };

    syncUser().finally(() => {
      if (!cancelled) {
        setSyncing(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [isLoaded, isSignedIn, getToken, setUser]);

  if (syncError) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="max-w-md bg-(--surface) border border-(--border) p-8 rounded-2xl text-center space-y-4">
          <div className="text-3xl">⚠️</div>

          <h2 className="font-bold text-(--text-primary)">
            Account Synchronization Failed
          </h2>

          <p className="text-sm text-(--text-secondary)">
            Your Clerk session is authenticated, but your
            application account could not be synchronized.
          </p>

          <button
            onClick={async () => {
              try {
                await signOut();
              } catch (error) {
                console.error(error);
              }

              setUser(null);
              setSyncError(false);
              setSyncing(false);
              window.location.href = '/login';
            }}
            className="w-full py-3 bg-(--primary) text-white rounded-xl font-bold"
          >
            Sign Out & Reset
          </button>
        </div>
      </div>
    );
  }

  // Wait for backend synchronization on ALL routes,
  // including login and registration when already signed in.
  if (!isLoaded || (isSignedIn && syncing)) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 border-4 border-(--primary) border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-(--text-secondary)">
          Loading Suraksha.AI...
        </p>
      </div>
    );
  }

  return children;
}


// Inner wrapper to conditionally display Sidebar based on active route
function RouteWrapper() {
  const location = useLocation();
  const { initTheme } = useStore();

  // Initialize theme on app boot
  useEffect(() => {
    initTheme();
  }, []);

  const publicRoutes = ['/', '/login', '/register'];
  const showSidebar = !publicRoutes.includes(location.pathname);

  const getRouteElement = () => {
    return (
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route
          path="/login"
          element={
            <PublicRoute>
              <AuthPages isRegisterInitial={false} />
            </PublicRoute>
          }
        />

        <Route
          path="/register"
          element={
            <PublicRoute>
              <AuthPages isRegisterInitial={true} />
            </PublicRoute>
          }
        />

        {/* Protected Learner Routes */}
        <Route path="/dashboard" element={<ProtectedRoute><UserDashboard /></ProtectedRoute>} />
        <Route path="/library" element={<ProtectedRoute><VideoLibrary /></ProtectedRoute>} />
        <Route path="/video/:id" element={<ProtectedRoute><VideoPlayer /></ProtectedRoute>} />
        <Route path="/certificates" element={<ProtectedRoute><CertificatesPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/blogs" element={<ProtectedRoute><BlogsPage /></ProtectedRoute>} />
        <Route path="/blogs/:id" element={<ProtectedRoute><ArticleReader /></ProtectedRoute>} />

        {/* Protected Admin Routes */}
        <Route path="/admin/dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        <Route path="/admin/videos" element={<AdminRoute><VideoManagement /></AdminRoute>} />
        <Route path="/admin/blogs" element={<AdminRoute><BlogManagement /></AdminRoute>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  };

  if (showSidebar) {
    return <Sidebar>{getRouteElement()}</Sidebar>;
  }

  return getRouteElement();
}

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-(--app-bg) text-(--text-primary) transition-colors duration-200">
        <ClerkSyncManager>
          <RouteWrapper />
        </ClerkSyncManager>

        {/* Global Floating Components */}
        <NotificationToast />
      </div>
    </Router>
  );
}
