import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Header } from './components/layout/Header';
import Home from './components/pages/Home';
import About from './components/pages/About';
import Profile from './components/pages/Profile';
import ThreadsPage from './components/admin/ThreadPage';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AUTH_SCOPES } from './lib/auth-config';
import { useAuth0 } from '@auth0/auth0-react';

export default function App() {
  const { getAccessTokenSilently } = useAuth0();

  // Create a token getter for admin endpoints
  const getAdminToken = async () => {
    try {
      const token = await getAccessTokenSilently({
        authorizationParams: {
          audience: import.meta.env.VITE_AUTH0_AUDIENCE,
        },
      });
      return token;
    } catch (error) {
      console.error('Error getting admin token:', error);
      throw error;
    }
  };

  return (
    <Router>
      <div className="min-h-screen">
        <Header />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute requiredScope={AUTH_SCOPES.ADMIN_ACCESS}>
                <ThreadsPage getAccessTokenSilently={getAdminToken} />
              </ProtectedRoute>
            }
          />
          {/* Catch-all: unknown paths → Home (and URL becomes "/") */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
}
