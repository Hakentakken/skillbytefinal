import express from 'express';
import { requireAdmin } from '../middleware/adminAuth.js';
import supabase from '../config/supabaseClient.js';

const router = express.Router();

// Apply admin middleware to all routes
router.use(requireAdmin);

// Get all courses
router.get('/courses', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('courses')
      .select(`
        *,
        enrollments(count),
        course_materials(count)
      `)
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    res.json({ courses: data });
  } catch (error) {
    console.error('Error fetching courses:', error);
    res.status(500).json({ error: 'Failed to fetch courses' });
  }
});

// Create new course
router.post('/courses', async (req, res) => {
  try {
    const { title, description, price, category, imageUrl, difficulty } = req.body;

    const { data, error } = await supabase
      .from('courses')
      .insert([
        {
          title,
          description,
          price: price || 0,
          category: category || 'General',
          image_url: imageUrl || null,
          difficulty: difficulty || 'Beginner',
          created_by: req.user.id,
        },
      ])
      .select()
      .single();

    if (error) {
      throw error;
    }

    res.status(201).json({ course: data });
  } catch (error) {
    console.error('Error creating course:', error);
    res.status(500).json({ error: 'Failed to create course' });
  }
});

// Update course
router.put('/courses/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, price, category, imageUrl, difficulty } = req.body;

    const { data, error } = await supabase
      .from('courses')
      .update({
        title,
        description,
        price,
        category,
        image_url: imageUrl || null,
        difficulty: difficulty || 'Beginner',
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw error;
    }

    res.json({ course: data });
  } catch (error) {
    console.error('Error updating course:', error);
    res.status(500).json({ error: 'Failed to update course' });
  }
});

// Delete course
router.delete('/courses/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const { error } = await supabase
      .from('courses')
      .delete()
      .eq('id', id);

    if (error) {
      throw error;
    }

    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    console.error('Error deleting course:', error);
    res.status(500).json({ error: 'Failed to delete course' });
  }
});

// Upload course material
router.post('/courses/:id/materials', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, type, url, description } = req.body;
    
    const { data, error } = await supabase
      .from('course_materials')
      .insert([
        {
          course_id: id,
          name,
          type: type || 'pdf',
          url,
          description,
          uploaded_by: req.user.id
        }
      ])
      .select()
      .single();

    if (error) {
      throw error;
    }

    res.status(201).json({ material: data });
  } catch (error) {
    console.error('Error uploading material:', error);
    res.status(500).json({ error: 'Failed to upload material' });
  }
});

// Get course enrollments
router.get('/courses/:id/enrollments', async (req, res) => {
  try {
    const { id } = req.params;
    
    const { data, error } = await supabase
      .from('enrollments')
      .select(`
        *,
        users(email, created_at)
      `)
      .eq('course_id', id)
      .order('enrolled_at', { ascending: false });

    if (error) {
      throw error;
    }

    res.json({ enrollments: data });
  } catch (error) {
    console.error('Error fetching enrollments:', error);
    res.status(500).json({ error: 'Failed to fetch enrollments' });
  }
});

// Get all users (admin only)
router.get('/users', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select(`
        *,
        enrollments(count),
        enrollments(courses(title))
      `)
      .order('created_at', { ascending: false });

    if (error) {
      throw error;
    }

    res.json({ users: data });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Get dashboard stats
router.get('/stats', async (req, res) => {
  try {
    // Get total courses
    const { count: totalCourses } = await supabase
      .from('courses')
      .select('*', { count: 'exact', head: true });

    // Get total users
    const { count: totalUsers } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true });

    // Get total enrollments
    const { count: totalEnrollments } = await supabase
      .from('enrollments')
      .select('*', { count: 'exact', head: true });

    // Get recent enrollments
    const { data: recentEnrollments } = await supabase
      .from('enrollments')
      .select(`
        *,
        users(email),
        courses(title)
      `)
      .order('enrolled_at', { ascending: false })
      .limit(10);

    res.json({
      stats: {
        totalCourses,
        totalUsers,
        totalEnrollments
      },
      recentEnrollments
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

export default router;




