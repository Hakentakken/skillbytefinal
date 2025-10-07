import supabase from './supabaseClient.js';
import dotenv from 'dotenv';

dotenv.config();

// Function to check if a user is admin (supports both role-based and email-based admin access)
export const isAdmin = async (userId) => {
  try {
    // First check if user has admin role in profiles table
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .select('role, email')
      .eq('id', userId)
      .single();
    
    if (profileError) {
      console.error('Error fetching user profile:', profileError);
      return false;
    }

    // Check if user has admin role
    if (profileData.role === 'admin') {
      return true;
    }

    // Check if user email is in ADMIN_EMAILS environment variable
    const adminEmails = process.env.ADMIN_EMAILS?.split(',').map(email => email.trim()) || [];
    if (adminEmails.includes(profileData.email)) {
      // Auto-promote user to admin role if their email is in ADMIN_EMAILS
      await promoteToAdmin(userId);
      return true;
    }
    
    return false;
  } catch (error) {
    console.error('Error checking admin status:', error);
    return false;
  }
};

// Function to promote user to admin role
export const promoteToAdmin = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .update({ role: 'admin' })
      .eq('id', userId)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error promoting user to admin:', error);
    throw error;
  }
};

// Function to demote admin user to student role
export const demoteFromAdmin = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .update({ role: 'student' })
      .eq('id', userId)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error demoting admin user:', error);
    throw error;
  }
};

// Function to get all users with their roles
export const getAllUsers = async () => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, email, full_name, role, created_at')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error fetching users:', error);
    throw error;
  }
};

// Function to get admin users only
export const getAdminUsers = async () => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, email, full_name, role, created_at')
      .eq('role', 'admin')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error fetching admin users:', error);
    throw error;
  }
};

// Function to check if a user is instructor
export const isInstructor = async (userId) => {
  try {
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', userId)
      .single();
    
    if (profileError) {
      console.error('Error fetching user profile:', profileError);
      return false;
    }

    return profileData.role === 'instructor';
  } catch (error) {
    console.error('Error checking instructor status:', error);
    return false;
  }
};

// Function to check if a user is moderator
export const isModerator = async (userId) => {
  try {
    const { data: profileData, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', userId)
      .single();
    
    if (profileError) {
      console.error('Error fetching user profile:', profileError);
      return false;
    }

    return profileData.role === 'moderator';
  } catch (error) {
    console.error('Error checking moderator status:', error);
    return false;
  }
};

export default {
  isAdmin,
  promoteToAdmin,
  demoteFromAdmin,
  getAllUsers,
  getAdminUsers,
  isInstructor,
  isModerator
};
