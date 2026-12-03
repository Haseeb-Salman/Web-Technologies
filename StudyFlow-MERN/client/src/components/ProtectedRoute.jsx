import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export default function ProtectedRoute({ children }) {
  const { user, checking } = useAuth();
  if (checking) return <div className="center-loader">Loading StudyFlow…</div>;
  return user ? children : <Navigate to="/login" replace />;
}
