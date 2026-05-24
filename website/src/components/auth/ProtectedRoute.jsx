import { Navigate, useLocation } from 'react-router-dom';
import { Box, CircularProgress } from '@mui/material';
import { useAuth } from '../../contexts/AuthContext.jsx';

export const ProtectedRoute = ({ children, role, permission }) => {
  const { user, loading, hasRole, hasPermission } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <Box sx={{ minHeight: '60vh', display: 'grid', placeItems: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }
  if (!user) {
    return <Navigate to="/signup" replace state={{ from: location.pathname }} />;
  }
  if (role && !hasRole(...(Array.isArray(role) ? role : [role]))) {
    return <Navigate to="/health" replace />;
  }
  if (permission && !hasPermission(permission)) {
    return <Navigate to="/health" replace />;
  }
  return children;
};
