import { isAdmin } from '../config/adminConfig.js';

// Middleware to check if user is admin
export const requireAdmin = async (req, res, next) => {
  try {
    // Get user ID from request (assuming it's passed from auth middleware)
    const userId = req.user?.id;
    
    if (!userId) {
      return res.status(401).json({ error: 'User not authenticated' });
    }
    
    const adminStatus = await isAdmin(userId);
    if (!adminStatus) {
      return res.status(403).json({ error: 'Access denied. Admin privileges required.' });
    }
    
    next();
  } catch (error) {
    console.error('Admin auth error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Middleware to check admin status without blocking
export const checkAdminStatus = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    req.isAdmin = userId ? await isAdmin(userId) : false;
    next();
  } catch (error) {
    console.error('Admin status check error:', error);
    req.isAdmin = false;
    next();
  }
};
