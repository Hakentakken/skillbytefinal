import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { CircularProgress, Box } from '@mui/material';

const RoleBasedRoute = () => {
  const { user, profile, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <Box 
        display="flex" 
        justifyContent="center" 
        alignItems="center" 
        minHeight="100vh"
      >
        <CircularProgress size={60} />
      </Box>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Redirect based on user role
  if (isAdmin || profile?.role === 'admin') {
    return <Navigate to="/admin" replace />;
  } else if (profile?.role === 'instructor') {
    return <Navigate to="/instructor" replace />;
  } else {
    // Default to student dashboard for regular users
    return <Navigate to="/student" replace />;
  }
};

export default RoleBasedRoute;
