import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Helper function to check if user is admin
export const isUserAdmin = async (user) => {
  if (!user) return false

  try {
    // Check if user has admin role in profiles table
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('role, email')
      .eq('id', user.id)
      .single()

    if (error) {
      console.error('Error fetching user profile:', error)
      return false
    }

    // Check if user has admin role
    if (profile.role === 'admin') {
      return true
    }

    // Check if user email is in ADMIN_EMAILS environment variable
    let adminEmails = process.env.REACT_APP_ADMIN_EMAILS?.split(',').map(email => email.trim()) || []
    console.log("Admin Emails:", adminEmails);
    if (adminEmails.includes(profile.email)) {
      // Auto-promote user to admin role if their email is in ADMIN_EMAILS
      await supabase
        .from('profiles')
        .update({ role: 'admin' })
        .eq('id', user.id)
      return true
    }

    return false
  } catch (error) {
    console.error('Error checking admin status:', error)
    return false
  }
}

// Helper function to get user profile
export const getUserProfile = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()

    if (error) {
      console.error('Error fetching user profile:', error)
      return null
    }

    return data
  } catch (error) {
    console.error('Error fetching user profile:', error)
    return null
  }
}

