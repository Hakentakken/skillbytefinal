import express from 'express';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const router = express.Router();
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

// Get all courses with filters
router.get('/', async (req, res) => {
  try {
    const { category, difficulty, search, instructor_id, is_approved } = req.query;
    
    let query = supabase
      .from('courses')
      .select(`
        *,
        profiles!courses_created_by_fkey(full_name, email),
        enrollments(count),
        course_reviews(rating),
        course_curriculum(
          id,
          title,
          description,
          order_index,
          duration_minutes,
          course_lessons(count),
          course_materials(count)
        )
      `)
      .order('created_at', { ascending: false });

    // Apply filters
    if (category) query = query.eq('category', category);
    if (difficulty) query = query.eq('difficulty', difficulty);
    if (instructor_id) query = query.eq('created_by', instructor_id);
    if (is_approved !== undefined) query = query.eq('is_approved', is_approved === 'true');
    if (search) query = query.ilike('title', `%${search}%`);

    const { data, error } = await query;
    if (error) throw error;

    res.json({ success: true, data });
  } catch (error) {
    console.error('Error fetching courses:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get single course with full details
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const { data, error } = await supabase.rpc('get_course_with_curriculum', {
      course_uuid: id
    });
    
    if (error) throw error;
    res.json({ success: true, data });
  } catch (error) {
    console.error('Error fetching course:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Create new course
router.post('/', async (req, res) => {
  try {
    const {
      title,
      description,
      price,
      category,
      difficulty,
      image_url,
      tags,
      created_by
    } = req.body;

    // Validate required fields
    if (!title || !description || !created_by) {
      return res.status(400).json({
        success: false,
        error: 'Title, description, and created_by are required'
      });
    }

    const { data, error } = await supabase
      .from('courses')
      .insert({
        title,
        description,
        price: price || 0,
        category,
        difficulty: difficulty || 'Beginner',
        image_url,
        tags: tags || [],
        created_by,
        is_approved: false // Requires admin approval
      })
      .select()
      .single();

    if (error) throw error;
    res.status(201).json({ success: true, data });
  } catch (error) {
    console.error('Error creating course:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update course
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    // Remove fields that shouldn't be updated directly
    delete updateData.id;
    delete updateData.created_at;
    delete updateData.updated_at;
    delete updateData.created_by;

    const { data, error } = await supabase
      .from('courses')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    res.json({ success: true, data });
  } catch (error) {
    console.error('Error updating course:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delete course
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const { error } = await supabase
      .from('courses')
      .delete()
      .eq('id', id);

    if (error) throw error;
    res.json({ success: true, message: 'Course deleted successfully' });
  } catch (error) {
    console.error('Error deleting course:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Add curriculum section
router.post('/:id/curriculum', async (req, res) => {
  try {
    const { id: course_id } = req.params;
    const { title, description, duration_minutes, is_free_preview } = req.body;

    if (!title) {
      return res.status(400).json({
        success: false,
        error: 'Title is required'
      });
    }

    // Get current curriculum count for order_index
    const { count } = await supabase
      .from('course_curriculum')
      .select('*', { count: 'exact', head: true })
      .eq('course_id', course_id);

    const { data, error } = await supabase
      .from('course_curriculum')
      .insert({
        course_id,
        title,
        description,
        duration_minutes: duration_minutes || 0,
        is_free_preview: is_free_preview || false,
        order_index: count || 0
      })
      .select()
      .single();

    if (error) throw error;
    res.status(201).json({ success: true, data });
  } catch (error) {
    console.error('Error adding curriculum:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Add lesson to curriculum
router.post('/curriculum/:curriculum_id/lessons', async (req, res) => {
  try {
    const { curriculum_id } = req.params;
    const { title, content, video_url, duration_minutes } = req.body;

    if (!title) {
      return res.status(400).json({
        success: false,
        error: 'Title is required'
      });
    }

    // Get current lesson count for order_index
    const { count } = await supabase
      .from('course_lessons')
      .select('*', { count: 'exact', head: true })
      .eq('curriculum_id', curriculum_id);

    const { data, error } = await supabase
      .from('course_lessons')
      .insert({
        curriculum_id,
        title,
        content,
        video_url,
        duration_minutes: duration_minutes || 0,
        order_index: count || 0
      })
      .select()
      .single();

    if (error) throw error;
    res.status(201).json({ success: true, data });
  } catch (error) {
    console.error('Error adding lesson:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Upload course material
router.post('/:id/materials', async (req, res) => {
  try {
    const { id: course_id } = req.params;
    const {
      curriculum_id,
      lesson_id,
      name,
      type,
      url,
      description,
      file_size,
      mime_type,
      uploaded_by
    } = req.body;

    if (!name || !type || !url) {
      return res.status(400).json({
        success: false,
        error: 'Name, type, and URL are required'
      });
    }

    const { data, error } = await supabase
      .from('course_materials')
      .insert({
        course_id,
        curriculum_id,
        lesson_id,
        name,
        type,
        url,
        description,
        file_size: file_size || 0,
        mime_type,
        uploaded_by
      })
      .select()
      .single();

    if (error) throw error;
    res.status(201).json({ success: true, data });
  } catch (error) {
    console.error('Error uploading material:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get course categories
router.get('/categories/list', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('course_categories')
      .select('*')
      .eq('is_active', true)
      .order('name');

    if (error) throw error;
    res.json({ success: true, data });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Enroll in course
router.post('/:id/enroll', async (req, res) => {
  try {
    const { id: course_id } = req.params;
    const { user_id } = req.body;

    if (!user_id) {
      return res.status(400).json({
        success: false,
        error: 'User ID is required'
      });
    }

    // Check if already enrolled
    const { data: existingEnrollment } = await supabase
      .from('enrollments')
      .select('id')
      .eq('user_id', user_id)
      .eq('course_id', course_id)
      .single();

    if (existingEnrollment) {
      return res.status(400).json({
        success: false,
        error: 'Already enrolled in this course'
      });
    }

    const { data, error } = await supabase
      .from('enrollments')
      .insert({
        user_id,
        course_id,
        status: 'active'
      })
      .select()
      .single();

    if (error) throw error;

    // Update enrollment count
    await supabase.rpc('increment_enrollment_count', { course_uuid: course_id });

    res.status(201).json({ success: true, data });
  } catch (error) {
    console.error('Error enrolling in course:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Process payment and enroll
router.post('/:id/purchase', async (req, res) => {
  try {
    const { id: course_id } = req.params;
    const { user_id, payment_method, transaction_id, amount } = req.body;

    if (!user_id || !payment_method || !transaction_id || !amount) {
      return res.status(400).json({
        success: false,
        error: 'User ID, payment method, transaction ID, and amount are required'
      });
    }

    // Use the database function to process payment and enrollment
    const { data, error } = await supabase.rpc('process_course_payment', {
      user_uuid: user_id,
      course_uuid: course_id,
      payment_amount: amount,
      payment_method_param: payment_method,
      transaction_id_param: transaction_id
    });

    if (error) throw error;
    res.status(201).json({ success: true, data });
  } catch (error) {
    console.error('Error processing payment:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get user's enrolled courses
router.get('/user/:user_id/enrolled', async (req, res) => {
  try {
    const { user_id } = req.params;
    
    const { data, error } = await supabase
      .from('enrollments')
      .select(`
        *,
        courses(
          *,
          profiles!courses_created_by_fkey(full_name),
          course_curriculum(
            id,
            title,
            course_lessons(count)
          )
        )
      `)
      .eq('user_id', user_id)
      .eq('status', 'active')
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json({ success: true, data });
  } catch (error) {
    console.error('Error fetching enrolled courses:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get course progress for user
router.get('/:id/progress/:user_id', async (req, res) => {
  try {
    const { id: course_id, user_id } = req.params;
    
    const { data, error } = await supabase.rpc('calculate_course_progress', {
      user_uuid: user_id,
      course_uuid: course_id
    });

    if (error) throw error;
    res.json({ success: true, progress: data });
  } catch (error) {
    console.error('Error fetching course progress:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
