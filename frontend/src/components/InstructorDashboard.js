import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import CourseManagement from './CourseManagement';
import {
  Container,
  Grid,
  Card,
  CardContent,
  CardActions,
  Typography,
  Box,
  Button,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Switch,
  FormControlLabel,
  Alert,
  CircularProgress,
  Avatar,
  Tooltip,
  Badge,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Rating
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
  People as PeopleIcon,
  School as SchoolIcon,
  Assignment as AssignmentIcon,
  AttachMoney as MoneyIcon,
  TrendingUp as TrendingUpIcon,
  Star as StarIcon,
  Upload as UploadIcon,
  PlayArrow as PlayIcon,
  Description as DescriptionIcon,
  Quiz as QuizIcon,
  VideoLibrary as VideoIcon,
  PictureAsPdf as PdfIcon,
  CheckCircle as CheckCircleIcon,
  Schedule as ScheduleIcon,
  Feedback as FeedbackIcon
} from '@mui/icons-material';
import './InstructorDashboard.css';

const InstructorDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  
  // Data states
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState({});
  
  // Dialog states
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogType, setDialogType] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    loadDashboardData();
  }, [activeTab, user]);

  const loadDashboardData = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      await Promise.all([
        loadCourses(),
        loadStats(),
        activeTab === 'students' && loadEnrollments(),
        activeTab === 'assignments' && loadAssignments(),
        activeTab === 'materials' && loadMaterials(),
        activeTab === 'reviews' && loadReviews()
      ].filter(Boolean));
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const loadCourses = async () => {
    const { data, error } = await supabase
      .from('courses')
      .select(`
        *,
        enrollments(count),
        course_reviews(rating, review_text, profiles(full_name)),
        assignments(count)
      `)
      .eq('created_by', user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    setCourses(data || []);
  };

  const loadStats = async () => {
    try {
      const { data: coursesData } = await supabase
        .from('courses')
        .select('id, price, enrollment_count, rating, total_ratings')
        .eq('created_by', user.id);

      const { data: enrollmentsData } = await supabase
        .from('enrollments')
        .select('course_id')
        .in('course_id', coursesData?.map(c => c.id) || []);

      const totalRevenue = coursesData?.reduce((sum, course) => 
        sum + (course.price * (course.enrollment_count || 0)), 0) || 0;
      
      const averageRating = coursesData?.length > 0 
        ? coursesData.reduce((sum, course) => sum + (course.rating || 0), 0) / coursesData.length 
        : 0;

      setStats({
        totalCourses: coursesData?.length || 0,
        totalStudents: enrollmentsData?.length || 0,
        totalRevenue,
        averageRating: averageRating.toFixed(1),
        totalReviews: coursesData?.reduce((sum, course) => sum + (course.total_ratings || 0), 0) || 0
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const loadEnrollments = async () => {
    const courseIds = courses.map(c => c.id);
    if (courseIds.length === 0) return;

    const { data, error } = await supabase
      .from('enrollments')
      .select(`
        *,
        profiles(full_name, email, avatar_url),
        courses(title)
      `)
      .in('course_id', courseIds)
      .eq('status', 'active')
      .order('enrolled_at', { ascending: false });

    if (error) throw error;
    setEnrollments(data || []);
  };

  const loadAssignments = async () => {
    const courseIds = courses.map(c => c.id);
    if (courseIds.length === 0) return;

    const { data, error } = await supabase
      .from('assignments')
      .select(`
        *,
        courses(title),
        assignment_submissions(count)
      `)
      .in('course_id', courseIds)
      .order('created_at', { ascending: false });

    if (error) throw error;
    setAssignments(data || []);
  };

  const loadMaterials = async () => {
    const courseIds = courses.map(c => c.id);
    if (courseIds.length === 0) return;

    const { data, error } = await supabase
      .from('course_materials')
      .select(`
        *,
        courses(title)
      `)
      .in('course_id', courseIds)
      .order('created_at', { ascending: false });

    if (error) throw error;
    setMaterials(data || []);
  };

  const loadReviews = async () => {
    const courseIds = courses.map(c => c.id);
    if (courseIds.length === 0) return;

    const { data, error } = await supabase
      .from('course_reviews')
      .select(`
        *,
        profiles(full_name, email, avatar_url),
        courses(title)
      `)
      .in('course_id', courseIds)
      .eq('is_approved', true)
      .order('created_at', { ascending: false });

    if (error) throw error;
    setReviews(data || []);
  };

  const handleCreateCourse = async () => {
    try {
      const { error } = await supabase
        .from('courses')
        .insert({
          ...formData,
          created_by: user.id,
          is_approved: false // Requires admin approval
        });

      if (error) throw error;
      setSuccess('Course created successfully! It will be reviewed by administrators.');
      setDialogOpen(false);
      setFormData({});
      await loadCourses();
      await loadStats();
    } catch (error) {
      console.error('Error creating course:', error);
      setError('Failed to create course');
    }
  };

  const handleUpdateCourse = async () => {
    try {
      const { error } = await supabase
        .from('courses')
        .update(formData)
        .eq('id', selectedItem.id);

      if (error) throw error;
      setSuccess('Course updated successfully!');
      setDialogOpen(false);
      setFormData({});
      setSelectedItem(null);
      await loadCourses();
    } catch (error) {
      console.error('Error updating course:', error);
      setError('Failed to update course');
    }
  };

  const handleDeleteCourse = async (courseId) => {
    if (!window.confirm('Are you sure you want to delete this course? This action cannot be undone.')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('courses')
        .delete()
        .eq('id', courseId);

      if (error) throw error;
      setSuccess('Course deleted successfully!');
      await loadCourses();
      await loadStats();
    } catch (error) {
      console.error('Error deleting course:', error);
      setError('Failed to delete course');
    }
  };

  const handleCreateAssignment = async () => {
    try {
      const { error } = await supabase
        .from('assignments')
        .insert({
          ...formData,
          created_by: user.id
        });

      if (error) throw error;
      setSuccess('Assignment created successfully!');
      setDialogOpen(false);
      setFormData({});
      await loadAssignments();
    } catch (error) {
      console.error('Error creating assignment:', error);
      setError('Failed to create assignment');
    }
  };

  const handleUploadMaterial = async () => {
    try {
      const { error } = await supabase
        .from('course_materials')
        .insert({
          ...formData,
          uploaded_by: user.id,
          is_approved: false // Requires admin approval
        });

      if (error) throw error;
      setSuccess('Material uploaded successfully! It will be reviewed by administrators.');
      setDialogOpen(false);
      setFormData({});
      await loadMaterials();
    } catch (error) {
      console.error('Error uploading material:', error);
      setError('Failed to upload material');
    }
  };

  const openDialog = (type, item = null) => {
    setDialogType(type);
    setSelectedItem(item);
    setFormData(item || {});
    setDialogOpen(true);
  };

  const StatCard = ({ title, value, icon, color, subtitle }) => (
    <Card className="stat-card" sx={{ background: `linear-gradient(135deg, ${color}20 0%, ${color}10 100%)` }}>
      <CardContent>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box>
            <Typography variant="h4" fontWeight="bold" color={color}>
              {value}
            </Typography>
            <Typography variant="h6" color="text.primary">
              {title}
            </Typography>
            {subtitle && (
              <Typography variant="body2" color="text.secondary">
                {subtitle}
              </Typography>
            )}
          </Box>
          <Box sx={{ color: color, fontSize: '3rem' }}>
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  const renderOverview = () => (
    <Box>
      {/* Stats Cards */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="My Courses"
            value={stats.totalCourses}
            icon={<SchoolIcon />}
            color="#1976d2"
            subtitle="Total courses created"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Students"
            value={stats.totalStudents}
            icon={<PeopleIcon />}
            color="#2e7d32"
            subtitle="Enrolled across all courses"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Revenue"
            value={`$${stats.totalRevenue}`}
            icon={<MoneyIcon />}
            color="#ed6c02"
            subtitle="Total earnings"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Avg Rating"
            value={stats.averageRating}
            icon={<StarIcon />}
            color="#9c27b0"
            subtitle={`${stats.totalReviews} reviews`}
          />
        </Grid>
      </Grid>

      {/* Quick Actions */}
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Quick Actions
          </Typography>
          <Box display="flex" gap={2} flexWrap="wrap">
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => openDialog('course')}
            >
              Create Course
            </Button>
            <Button
              variant="outlined"
              startIcon={<AssignmentIcon />}
              onClick={() => openDialog('assignment')}
            >
              Create Assignment
            </Button>
            <Button
              variant="outlined"
              startIcon={<UploadIcon />}
              onClick={() => openDialog('material')}
            >
              Upload Material
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Recent Courses */}
      <Typography variant="h5" gutterBottom fontWeight="bold">
        My Courses
      </Typography>
      <Grid container spacing={3}>
        {courses.slice(0, 6).map((course) => (
          <Grid item xs={12} sm={6} md={4} key={course.id}>
            <Card className="course-card">
              <CardContent>
                <Typography variant="h6" gutterBottom fontWeight="bold">
                  {course.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  {course.description?.substring(0, 100)}...
                </Typography>
                
                <Box display="flex" flexWrap="wrap" gap={1} mb={2}>
                  <Chip label={course.category} size="small" color="primary" variant="outlined" />
                  <Chip label={course.difficulty} size="small" color="secondary" variant="outlined" />
                  <Chip 
                    label={course.is_approved ? 'Approved' : 'Pending'} 
                    size="small" 
                    color={course.is_approved ? 'success' : 'warning'} 
                  />
                </Box>
                
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography variant="body2">
                    {course.enrollment_count || 0} students
                  </Typography>
                  <Box display="flex" alignItems="center" gap={0.5}>
                    <Rating value={course.rating || 0} precision={0.1} size="small" readOnly />
                    <Typography variant="body2" color="text.secondary">
                      ({course.total_ratings || 0})
                    </Typography>
                  </Box>
                </Box>
                
                <Typography variant="h6" color="primary" fontWeight="bold">
                  ${course.price}
                </Typography>
              </CardContent>
              
              <CardActions>
                <Button
                  size="small"
                  startIcon={<EditIcon />}
                  onClick={() => openDialog('course', course)}
                >
                  Edit
                </Button>
                <Button
                  size="small"
                  startIcon={<VisibilityIcon />}
                  onClick={() => openDialog('view', course)}
                >
                  View
                </Button>
                <Button
                  size="small"
                  color="error"
                  startIcon={<DeleteIcon />}
                  onClick={() => handleDeleteCourse(course.id)}
                >
                  Delete
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );

  const renderCourses = () => (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5">Course Management</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => openDialog('course')}
        >
          Create New Course
        </Button>
      </Box>
      
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Course</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Price</TableCell>
              <TableCell>Students</TableCell>
              <TableCell>Rating</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {courses.map((course) => (
              <TableRow key={course.id}>
                <TableCell>
                  <Box>
                    <Typography variant="body1" fontWeight="medium">
                      {course.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {course.description?.substring(0, 50)}...
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip label={course.category} size="small" />
                </TableCell>
                <TableCell>${course.price}</TableCell>
                <TableCell>
                  <Badge badgeContent={course.enrollment_count || 0} color="primary">
                    <PeopleIcon />
                  </Badge>
                </TableCell>
                <TableCell>
                  <Box display="flex" alignItems="center">
                    <Rating value={course.rating || 0} precision={0.1} size="small" readOnly />
                    <Typography variant="body2" ml={1}>
                      ({course.total_ratings || 0})
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip 
                    label={course.is_approved ? 'Approved' : 'Pending'} 
                    color={course.is_approved ? 'success' : 'warning'}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Box display="flex" gap={1}>
                    <Tooltip title="Edit Course">
                      <IconButton
                        size="small"
                        onClick={() => openDialog('course', course)}
                      >
                        <EditIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="View Details">
                      <IconButton
                        size="small"
                        onClick={() => openDialog('view', course)}
                      >
                        <VisibilityIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete Course">
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDeleteCourse(course.id)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );

  const renderStudents = () => (
    <Box>
      <Typography variant="h5" gutterBottom>
        My Students
      </Typography>
      
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Student</TableCell>
              <TableCell>Course</TableCell>
              <TableCell>Enrolled</TableCell>
              <TableCell>Progress</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {enrollments.map((enrollment) => (
              <TableRow key={enrollment.id}>
                <TableCell>
                  <Box display="flex" alignItems="center">
                    <Avatar sx={{ mr: 2 }}>
                      {enrollment.profiles?.full_name?.charAt(0) || 'S'}
                    </Avatar>
                    <Box>
                      <Typography variant="body1">
                        {enrollment.profiles?.full_name || 'Student'}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {enrollment.profiles?.email}
                      </Typography>
                    </Box>
                  </Box>
                </TableCell>
                <TableCell>{enrollment.courses?.title}</TableCell>
                <TableCell>
                  {new Date(enrollment.enrolled_at).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  <Box display="flex" alignItems="center" gap={1}>
                    <LinearProgress 
                      variant="determinate" 
                      value={Math.floor(Math.random() * 100)} 
                      sx={{ width: 100 }}
                    />
                    <Typography variant="body2">
                      {Math.floor(Math.random() * 100)}%
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Button size="small" variant="outlined">
                    View Progress
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress size={60} />
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box mb={4}>
        <Typography variant="h3" component="h1" gutterBottom fontWeight="bold">
          Instructor Dashboard
        </Typography>
        <Typography variant="h6" color="text.secondary">
          Manage your courses and students
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccess(null)}>
          {success}
        </Alert>
      )}

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
          <Tab 
            label="Overview" 
            value="overview" 
            icon={<TrendingUpIcon />} 
            iconPosition="start"
          />
          <Tab 
            label="Course Management" 
            value="courses" 
            icon={<SchoolIcon />} 
            iconPosition="start"
          />
          <Tab 
            label="Students" 
            value="students" 
            icon={<PeopleIcon />} 
            iconPosition="start"
          />
          <Tab 
            label="Assignments" 
            value="assignments" 
            icon={<AssignmentIcon />} 
            iconPosition="start"
          />
          <Tab 
            label="Materials" 
            value="materials" 
            icon={<DescriptionIcon />} 
            iconPosition="start"
          />
          <Tab 
            label="Reviews" 
            value="reviews" 
            icon={<FeedbackIcon />} 
            iconPosition="start"
          />
        </Tabs>
      </Box>

      {activeTab === 'overview' && renderOverview()}
      {activeTab === 'courses' && <CourseManagement />}
      {activeTab === 'students' && renderStudents()}
      {activeTab === 'assignments' && (
        <Typography variant="h5">Assignment Management - Coming Soon</Typography>
      )}
      {activeTab === 'materials' && (
        <Typography variant="h5">Material Management - Coming Soon</Typography>
      )}
      {activeTab === 'reviews' && (
        <Typography variant="h5">Review Management - Coming Soon</Typography>
      )}

      {/* Course Dialog */}
      <Dialog
        open={dialogOpen && (dialogType === 'course')}
        onClose={() => setDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {selectedItem ? 'Edit Course' : 'Create New Course'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Course Title"
                value={formData.title || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Description"
                value={formData.description || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Category</InputLabel>
                <Select
                  value={formData.category || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                  label="Category"
                >
                  <MenuItem value="Web Development">Web Development</MenuItem>
                  <MenuItem value="Data Science">Data Science</MenuItem>
                  <MenuItem value="Mobile Development">Mobile Development</MenuItem>
                  <MenuItem value="Design">Design</MenuItem>
                  <MenuItem value="Business">Business</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Difficulty</InputLabel>
                <Select
                  value={formData.difficulty || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, difficulty: e.target.value }))}
                  label="Difficulty"
                >
                  <MenuItem value="Beginner">Beginner</MenuItem>
                  <MenuItem value="Intermediate">Intermediate</MenuItem>
                  <MenuItem value="Advanced">Advanced</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="number"
                label="Price ($)"
                value={formData.price || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, price: parseFloat(e.target.value) }))}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Image URL"
                value={formData.image_url || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, image_url: e.target.value }))}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>
            Cancel
          </Button>
          <Button 
            variant="contained" 
            onClick={selectedItem ? handleUpdateCourse : handleCreateCourse}
          >
            {selectedItem ? 'Update' : 'Create'} Course
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default InstructorDashboard;
