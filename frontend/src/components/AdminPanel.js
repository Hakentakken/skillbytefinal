import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import './AdminPanel.css';
import {
  Container,
  Typography,
  Button,
  Tabs,
  Tab,
  Box,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Card,
  CardContent,
  CardActions,
  FormControlLabel,
  Switch,
} from '@mui/material';

const AdminPanel = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('courses');
  const [courses, setCourses] = useState([]);
  const [users, setUsers] = useState([]);
  const [courseMaterials, setCourseMaterials] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Course form state
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [courseForm, setCourseForm] = useState({
    title: '',
    description: '',
    price: 0,
    category: 'General',
    imageUrl: '',
    difficulty: 'Beginner',
  });

  useEffect(() => {
    if (activeTab === 'courses') {
      fetchCourses();
    } else if (activeTab === 'users') {
      fetchUsers();
    }
  }, [activeTab]);

  const fetchCourses = async () => {
    try {
      const { data, error } = await supabase
        .from('courses')
        .select('*, is_approved')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCourses(data || []);
    } catch (error) {
      console.error('Error fetching courses:', error);
      setError('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setUsers(data || []);
    } catch (error) {
      console.error('Error fetching users:', error);
      setError('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleCourseSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingCourse) {
        // Update existing course
        const { error } = await supabase
          .from('courses')
          .update({
            ...courseForm,
            updated_at: new Date().toISOString(),
          })
          .eq('id', editingCourse.id);

        if (error) throw error;
        alert('Course updated successfully!');
      } else {
        // Create new course
        const { error } = await supabase
          .from('courses')
          .insert({
            ...courseForm,
            created_by: user.id,
          });

        if (error) throw error;
        alert('Course created successfully!');
      }

      // Reset form and refresh data
      setCourseForm({ title: '', description: '', price: 0, category: 'General' });
      setEditingCourse(null);
      setShowCourseForm(false);
      await fetchCourses();
    } catch (error) {
      console.error('Error saving course:', error);
      alert('Failed to save course');
    }
  };

  const handleEditCourse = (course) => {
    setEditingCourse(course);
    setCourseForm({
      title: course.title,
      description: course.description,
      price: course.price,
      category: course.category,
    });
    setShowCourseForm(true);
  };

  const handleDeleteCourse = async (courseId) => {
    if (!window.confirm('Are you sure you want to delete this course?')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('courses')
        .delete()
        .eq('id', courseId);

      if (error) throw error;
      alert('Course deleted successfully!');
      await fetchCourses();
    } catch (error) {
      console.error('Error deleting course:', error);
      alert('Failed to delete course');
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ role: newRole })
        .eq('id', userId);

      if (error) throw error;
      alert('User role updated successfully!');
      await fetchUsers();
    } catch (error) {
      console.error('Error updating user role:', error);
      alert('Failed to update user role');
    }
  };

  const handleApproveCourse = async (courseId, isApproved) => {
    try {
      const { error } = await supabase
        .from('courses')
        .update({ is_approved: isApproved })
        .eq('id', courseId);

      if (error) throw error;
      alert('Course approval status updated!');
      await fetchCourses();
    } catch (error) {
      console.error('Error updating course approval status:', error);
      alert('Failed to update course approval status');
    }
  };

  const fetchCourseMaterials = async (courseId) => {
    try {
      const { data, error } = await supabase
        .from('course_materials')
        .select('*, is_approved')
        .eq('course_id', courseId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCourseMaterials(data || []);
    } catch (error) {
      console.error('Error fetching course materials:', error);
      setError('Failed to load course materials');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveMaterial = async (materialId, isApproved) => {
    try {
      const { error } = await supabase
        .from('course_materials')
        .update({ is_approved: isApproved })
        .eq('id', materialId);

      if (error) throw error;
      alert('Course material approval status updated!');
      await fetchCourseMaterials(selectedCourse.id);
    } catch (error) {
      console.error('Error updating course material approval status:', error);
      alert('Failed to update course material approval status');
    }
  };

  if (loading) {
    return (
      <Container className="admin-container">
        <Typography variant="h6">Loading admin panel...</Typography>
      </Container>
    );
  }

  return (
    <Container className="admin-container">
      <Box className="admin-header">
        <Typography variant="h4">Admin Panel</Typography>
        <Typography variant="subtitle1">Manage courses, users, and platform settings</Typography>
      </Box>

      {error && (
        <Typography color="error">{error}</Typography>
      )}

      <Tabs
        value={activeTab}
        onChange={(e, newValue) => setActiveTab(newValue)}
        aria-label="admin tabs"
      >
        <Tab label="Courses" value="courses" />
        <Tab label="Users" value="users" />
        <Tab label="Analytics" value="analytics" />
      </Tabs>

      {/* Courses Tab */}
      {activeTab === 'courses' && (
        <Box mt={3}>
          <Box className="section-header" display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="h5">Course Management</Typography>
            <Button
              variant="contained"
              color="primary"
              onClick={() => {
                setEditingCourse(null);
                setCourseForm({ title: '', description: '', price: 0, category: 'General' });
                setShowCourseForm(true);
              }}
            >
              Add New Course
            </Button>
          </Box>

          {showCourseForm && (
            <Box className="course-form-overlay">
              <Box className="course-form">
                <Typography variant="h6">{editingCourse ? 'Edit Course' : 'Add New Course'}</Typography>
                <form onSubmit={handleCourseSubmit}>
                  <TextField
                    label="Title"
                    fullWidth
                    margin="normal"
                    required
                    value={courseForm.title}
                    onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                  />
                  <TextField
                    label="Description"
                    fullWidth
                    margin="normal"
                    required
                    multiline
                    rows={4}
                    value={courseForm.description}
                    onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
                  />
                  <Box display="flex" justifyContent="space-between" mt={2}>
                    <TextField
                      label="Price"
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      value={courseForm.price}
                      onChange={(e) => setCourseForm({ ...courseForm, price: parseFloat(e.target.value) })}
                    />
                    <FormControl>
                      <InputLabel id="category-label">Category</InputLabel>
                      <Select
                        labelId="category-label"
                        value={courseForm.category}
                        onChange={(e) => setCourseForm({ ...courseForm, category: e.target.value })}
                        required
                      >
                        <MenuItem value="General">General</MenuItem>
                        <MenuItem value="Web Development">Web Development</MenuItem>
                        <MenuItem value="Data Science">Data Science</MenuItem>
                        <MenuItem value="Mobile Development">Mobile Development</MenuItem>
                        <MenuItem value="Design">Design</MenuItem>
                        <MenuItem value="Business">Business</MenuItem>
                      </Select>
                    </FormControl>
                  </Box>
                   <TextField
                      label="Image URL"
                      fullWidth
                      margin="normal"
                      value={courseForm.imageUrl}
                      onChange={(e) => setCourseForm({ ...courseForm, imageUrl: e.target.value })}
                    />

                  <FormControl fullWidth margin="normal">
                    <InputLabel id="difficulty-label">Difficulty</InputLabel>
                    <Select
                      labelId="difficulty-label"
                      value={courseForm.difficulty}
                      onChange={(e) => setCourseForm({ ...courseForm, difficulty: e.target.value })}
                      required
                    >
                      <MenuItem value="Beginner">Beginner</MenuItem>
                      <MenuItem value="Intermediate">Intermediate</MenuItem>
                      <MenuItem value="Advanced">Advanced</MenuItem>
                    </Select>
                  </FormControl>

                  <Box mt={2}>
                    <Button type="submit" variant="contained" color="primary">
                      {editingCourse ? 'Update Course' : 'Create Course'}
                    </Button>
                    <Button
                      type="button"
                      variant="contained"
                      color="secondary"
                      onClick={() => setShowCourseForm(false)}
                    >
                      Cancel
                    </Button>
                  </Box>
                </form>
              </Box>
            </Box>
          )}

          <Box mt={3}>
            {courses.map((course) => (
              <Card key={course.id} className="course-item" onClick={() => {setSelectedCourse(course); fetchCourseMaterials(course.id);}}>
                <CardContent>
                  <Typography variant="h6">{course.title}</Typography>
                  <Typography variant="body2" color="textSecondary">
                    {course.description}
                  </Typography>
                  <Box mt={1}>
                    <FormControlLabel
                      control={<Switch checked={course.is_approved} onChange={(e) => handleApproveCourse(course.id, e.target.checked)} name="isApproved" />}
                      label="Approved"
                    />
                    <Typography variant="caption" className="category">
                      {course.category}
                    </Typography>
                     <Typography variant="caption" className="category">
                      {course.difficulty}
                    </Typography>
                    <Typography variant="caption" className="price">
                      {course.price === 0 ? '$Free' : `$${course.price}`}
                    </Typography>
                  </Box>
                </CardContent>
                <CardActions>
                  <Button size="small" color="primary" onClick={() => handleEditCourse(course)}>
                    Edit
                  </Button>
                  <Button size="small" color="secondary" onClick={() => handleDeleteCourse(course.id)}>
                    Delete
                  </Button>
                </CardActions>
              </Card>
            ))}
          </Box>

          {selectedCourse && (
            <Box mt={3}>
              <Typography variant="h6">Course Materials for {selectedCourse.title}</Typography>
              {courseMaterials.map((material) => (
                <Card key={material.id} className="course-material-item">
                  <CardContent>
                    <Typography variant="body1">{material.name}</Typography>
                    <FormControlLabel
                      control={<Switch checked={material.is_approved} onChange={(e) => handleApproveMaterial(material.id, e.target.checked)} name="isApproved" />}
                      label="Approved"
                    />
                  </CardContent>
                </Card>
              ))}
            </Box>
          )}
        </Box>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <Box mt={3}>
          <Box className="section-header">
            <Typography variant="h5">User Management</Typography>
          </Box>

          <Box>
            {users.map((user) => (
              <Card key={user.id} className="user-item">
                <CardContent>
                  <Typography variant="h6">{user.full_name || 'No Name'}</Typography>
                  <Typography variant="body2" color="textSecondary">{user.email}</Typography>
                  <Typography variant="caption" className={`role-badge ${user.role}`}>
                    {user.role}
                  </Typography>
                </CardContent>
                <CardActions>
                  <FormControl>
                    <InputLabel id="role-label">Role</InputLabel>
                    <Select
                      labelId="role-label"
                      value={user.role}
                      onChange={(e) => handleRoleChange(user.id, e.target.value)}
                    >
                      <MenuItem value="student">Student</MenuItem>
                      <MenuItem value="admin">Admin</MenuItem>
                      <MenuItem value="instructor">Instructor</MenuItem>
                      <MenuItem value="moderator">Moderator</MenuItem>
                    </Select>
                  </FormControl>
                </CardActions>
              </Card>
            ))}
          </Box>
        </Box>
      )}

      {/* Analytics Tab */}
      {activeTab === 'analytics' && (
        <Box mt={3}>
          <Box className="section-header">
            <Typography variant="h5">Platform Analytics</Typography>
          </Box>
          <Box>
            <Typography variant="h6">Analytics Dashboard</Typography>
            <Typography variant="body1">This is a placeholder for the analytics dashboard.</Typography>
            <Typography variant="body1">Future features will include:</Typography>
            <ul>
              <li>User registration trends</li>
              <li>Course enrollment statistics</li>
              <li>Revenue tracking</li>
              <li>User engagement metrics</li>
            </ul>
          </Box>
        </Box>
      )}
    </Container>
  );
};

export default AdminPanel;
