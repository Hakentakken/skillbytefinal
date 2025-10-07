import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import {
  Container,
  Grid,
  Card,
  CardContent,
  CardActions,
  Typography,
  Box,
  Button,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Chip,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Paper,
  LinearProgress,
  Tooltip
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Upload as UploadIcon,
  PictureAsPdf as PdfIcon,
  VideoLibrary as VideoIcon,
  ExpandMore as ExpandMoreIcon,
  PlayArrow as PlayIcon,
  Description as DescriptionIcon,
  School as SchoolIcon,
  AttachMoney as MoneyIcon,
  People as PeopleIcon
} from '@mui/icons-material';
import './CourseManagement.css';

const CourseManagement = () => {
  const { user, profile } = useAuth();
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  
  // Dialog states
  const [courseDialogOpen, setCourseDialogOpen] = useState(false);
  const [curriculumDialogOpen, setCurriculumDialogOpen] = useState(false);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedCurriculum, setSelectedCurriculum] = useState(null);
  
  // Form states
  const [courseForm, setCourseForm] = useState({
    title: '',
    description: '',
    price: 0,
    category: '',
    difficulty: 'Beginner',
    image_url: '',
    tags: []
  });
  
  const [curriculumForm, setCurriculumForm] = useState({
    title: '',
    description: '',
    duration_minutes: 0,
    is_free_preview: false
  });
  
  const [uploadForm, setUploadForm] = useState({
    name: '',
    type: 'pdf',
    description: ''
  });
  
  const [uploadFile, setUploadFile] = useState(null);

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        loadCourses(),
        loadCategories()
      ]);
    } catch (error) {
      console.error('Error loading data:', error);
      setError('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const loadCourses = async () => {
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

    // If not admin, only show user's courses
    if (profile?.role !== 'admin' && profile?.role !== 'moderator') {
      query = query.eq('created_by', user.id);
    }

    const { data, error } = await query;
    if (error) throw error;
    setCourses(data || []);
  };

  const loadCategories = async () => {
    const { data, error } = await supabase
      .from('course_categories')
      .select('*')
      .eq('is_active', true)
      .order('name');

    if (error) throw error;
    setCategories(data || []);
  };

  const handleCreateCourse = async () => {
    try {
      const { error } = await supabase
        .from('courses')
        .insert({
          ...courseForm,
          created_by: user.id,
          is_approved: profile?.role === 'admin' // Auto-approve for admins
        });

      if (error) throw error;
      setSuccess('Course created successfully!');
      setCourseDialogOpen(false);
      resetCourseForm();
      await loadCourses();
    } catch (error) {
      console.error('Error creating course:', error);
      setError('Failed to create course');
    }
  };

  const handleUpdateCourse = async () => {
    try {
      const { error } = await supabase
        .from('courses')
        .update(courseForm)
        .eq('id', selectedCourse.id);

      if (error) throw error;
      setSuccess('Course updated successfully!');
      setCourseDialogOpen(false);
      resetCourseForm();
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
    } catch (error) {
      console.error('Error deleting course:', error);
      setError('Failed to delete course');
    }
  };

  const handleAddCurriculum = async () => {
    try {
      const { error } = await supabase
        .from('course_curriculum')
        .insert({
          ...curriculumForm,
          course_id: selectedCourse.id,
          order_index: selectedCourse.course_curriculum?.length || 0
        });

      if (error) throw error;
      setSuccess('Curriculum section added successfully!');
      setCurriculumDialogOpen(false);
      resetCurriculumForm();
      await loadCourses();
    } catch (error) {
      console.error('Error adding curriculum:', error);
      setError('Failed to add curriculum section');
    }
  };

  const handleFileUpload = async () => {
    if (!uploadFile) {
      setError('Please select a file to upload');
      return;
    }

    try {
      // Upload file to Supabase Storage
      const fileExt = uploadFile.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `course-materials/${selectedCourse.id}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('course-materials')
        .upload(filePath, uploadFile);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('course-materials')
        .getPublicUrl(filePath);

      // Save material record
      const { error: dbError } = await supabase
        .from('course_materials')
        .insert({
          course_id: selectedCourse.id,
          curriculum_id: selectedCurriculum?.id,
          name: uploadForm.name || uploadFile.name,
          type: uploadForm.type,
          url: publicUrl,
          description: uploadForm.description,
          file_size: uploadFile.size,
          mime_type: uploadFile.type,
          uploaded_by: user.id
        });

      if (dbError) throw dbError;

      setSuccess('File uploaded successfully!');
      setUploadDialogOpen(false);
      resetUploadForm();
      await loadCourses();
    } catch (error) {
      console.error('Error uploading file:', error);
      setError('Failed to upload file');
    }
  };

  const resetCourseForm = () => {
    setCourseForm({
      title: '',
      description: '',
      price: 0,
      category: '',
      difficulty: 'Beginner',
      image_url: '',
      tags: []
    });
    setSelectedCourse(null);
  };

  const resetCurriculumForm = () => {
    setCurriculumForm({
      title: '',
      description: '',
      duration_minutes: 0,
      is_free_preview: false
    });
  };

  const resetUploadForm = () => {
    setUploadForm({
      name: '',
      type: 'pdf',
      description: ''
    });
    setUploadFile(null);
  };

  const openCourseDialog = (course = null) => {
    if (course) {
      setSelectedCourse(course);
      setCourseForm({
        title: course.title,
        description: course.description,
        price: course.price,
        category: course.category,
        difficulty: course.difficulty,
        image_url: course.image_url || '',
        tags: course.tags || []
      });
    } else {
      resetCourseForm();
    }
    setCourseDialogOpen(true);
  };

  const openCurriculumDialog = (course) => {
    setSelectedCourse(course);
    resetCurriculumForm();
    setCurriculumDialogOpen(true);
  };

  const openUploadDialog = (course, curriculum = null) => {
    setSelectedCourse(course);
    setSelectedCurriculum(curriculum);
    resetUploadForm();
    setUploadDialogOpen(true);
  };

  const CourseCard = ({ course }) => {
    const averageRating = course.course_reviews?.length > 0 
      ? course.course_reviews.reduce((sum, review) => sum + review.rating, 0) / course.course_reviews.length 
      : 0;
    
    const enrollmentCount = course.enrollments?.[0]?.count || 0;
    const curriculumCount = course.course_curriculum?.length || 0;

    return (
      <Card className="course-management-card">
        <CardContent>
          <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
            <Typography variant="h6" fontWeight="bold" sx={{ flexGrow: 1 }}>
              {course.title}
            </Typography>
            <Chip 
              label={course.is_approved ? 'Approved' : 'Pending'} 
              color={course.is_approved ? 'success' : 'warning'}
              size="small"
            />
          </Box>
          
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2, height: 40, overflow: 'hidden' }}>
            {course.description?.substring(0, 100)}...
          </Typography>
          
          <Box display="flex" flexWrap="wrap" gap={1} mb={2}>
            <Chip label={course.category} size="small" color="primary" variant="outlined" />
            <Chip label={course.difficulty} size="small" color="secondary" variant="outlined" />
            <Chip 
              label={course.price === 0 ? 'Free' : `$${course.price}`} 
              size="small" 
              color={course.price === 0 ? 'success' : 'warning'} 
            />
          </Box>
          
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <Box display="flex" alignItems="center" gap={2}>
              <Box display="flex" alignItems="center" gap={0.5}>
                <PeopleIcon fontSize="small" />
                <Typography variant="body2">{enrollmentCount}</Typography>
              </Box>
              <Box display="flex" alignItems="center" gap={0.5}>
                <SchoolIcon fontSize="small" />
                <Typography variant="body2">{curriculumCount} sections</Typography>
              </Box>
            </Box>
            <Typography variant="body2" color="primary" fontWeight="bold">
              ★ {averageRating.toFixed(1)}
            </Typography>
          </Box>

          {/* Curriculum Preview */}
          {course.course_curriculum?.length > 0 && (
            <Accordion>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography variant="subtitle2">Course Curriculum</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <List dense>
                  {course.course_curriculum.map((section, index) => (
                    <ListItem key={section.id}>
                      <ListItemIcon>
                        <PlayIcon />
                      </ListItemIcon>
                      <ListItemText
                        primary={section.title}
                        secondary={`${section.duration_minutes} min • ${section.course_lessons?.[0]?.count || 0} lessons • ${section.course_materials?.[0]?.count || 0} materials`}
                      />
                    </ListItem>
                  ))}
                </List>
              </AccordionDetails>
            </Accordion>
          )}
        </CardContent>
        
        <CardActions sx={{ justifyContent: 'space-between', p: 2 }}>
          <Box display="flex" gap={1}>
            <Button
              size="small"
              startIcon={<EditIcon />}
              onClick={() => openCourseDialog(course)}
            >
              Edit
            </Button>
            <Button
              size="small"
              startIcon={<AddIcon />}
              onClick={() => openCurriculumDialog(course)}
            >
              Add Section
            </Button>
            <Button
              size="small"
              startIcon={<UploadIcon />}
              onClick={() => openUploadDialog(course)}
            >
              Upload
            </Button>
          </Box>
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
    );
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <Box textAlign="center">
            <LinearProgress sx={{ width: 300, mb: 2 }} />
            <Typography>Loading courses...</Typography>
          </Box>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Box>
          <Typography variant="h4" component="h1" gutterBottom fontWeight="bold">
            Course Management
          </Typography>
          <Typography variant="h6" color="text.secondary">
            Create and manage your courses
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => openCourseDialog()}
          size="large"
        >
          Create New Course
        </Button>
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

      {/* Courses Grid */}
      <Grid container spacing={3}>
        {courses.map((course) => (
          <Grid item xs={12} md={6} lg={4} key={course.id}>
            <CourseCard course={course} />
          </Grid>
        ))}
      </Grid>

      {courses.length === 0 && (
        <Paper sx={{ p: 8, textAlign: 'center' }}>
          <SchoolIcon sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h5" gutterBottom>
            No courses yet
          </Typography>
          <Typography variant="body1" color="text.secondary" paragraph>
            Create your first course to get started with teaching on SkillByte
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => openCourseDialog()}
          >
            Create Your First Course
          </Button>
        </Paper>
      )}

      {/* Course Dialog */}
      <Dialog
        open={courseDialogOpen}
        onClose={() => setCourseDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {selectedCourse ? 'Edit Course' : 'Create New Course'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Course Title"
                value={courseForm.title}
                onChange={(e) => setCourseForm(prev => ({ ...prev, title: e.target.value }))}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Description"
                value={courseForm.description}
                onChange={(e) => setCourseForm(prev => ({ ...prev, description: e.target.value }))}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Category</InputLabel>
                <Select
                  value={courseForm.category}
                  onChange={(e) => setCourseForm(prev => ({ ...prev, category: e.target.value }))}
                  label="Category"
                  required
                >
                  {categories.map((category) => (
                    <MenuItem key={category.id} value={category.name}>
                      {category.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Difficulty</InputLabel>
                <Select
                  value={courseForm.difficulty}
                  onChange={(e) => setCourseForm(prev => ({ ...prev, difficulty: e.target.value }))}
                  label="Difficulty"
                  required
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
                value={courseForm.price}
                onChange={(e) => setCourseForm(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
                inputProps={{ min: 0, step: 0.01 }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Course Image URL"
                value={courseForm.image_url}
                onChange={(e) => setCourseForm(prev => ({ ...prev, image_url: e.target.value }))}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCourseDialogOpen(false)}>
            Cancel
          </Button>
          <Button 
            variant="contained" 
            onClick={selectedCourse ? handleUpdateCourse : handleCreateCourse}
          >
            {selectedCourse ? 'Update' : 'Create'} Course
          </Button>
        </DialogActions>
      </Dialog>

      {/* Curriculum Dialog */}
      <Dialog
        open={curriculumDialogOpen}
        onClose={() => setCurriculumDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Add Curriculum Section</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Section Title"
                value={curriculumForm.title}
                onChange={(e) => setCurriculumForm(prev => ({ ...prev, title: e.target.value }))}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Description"
                value={curriculumForm.description}
                onChange={(e) => setCurriculumForm(prev => ({ ...prev, description: e.target.value }))}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="number"
                label="Duration (minutes)"
                value={curriculumForm.duration_minutes}
                onChange={(e) => setCurriculumForm(prev => ({ ...prev, duration_minutes: parseInt(e.target.value) || 0 }))}
                inputProps={{ min: 0 }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCurriculumDialogOpen(false)}>
            Cancel
          </Button>
          <Button variant="contained" onClick={handleAddCurriculum}>
            Add Section
          </Button>
        </DialogActions>
      </Dialog>

      {/* Upload Dialog */}
      <Dialog
        open={uploadDialogOpen}
        onClose={() => setUploadDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Upload Course Material</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <input
                type="file"
                accept=".pdf,.doc,.docx,.ppt,.pptx,.mp4,.mov,.avi"
                onChange={(e) => setUploadFile(e.target.files[0])}
                style={{ width: '100%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Material Name"
                value={uploadForm.name}
                onChange={(e) => setUploadForm(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Leave empty to use filename"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Type</InputLabel>
                <Select
                  value={uploadForm.type}
                  onChange={(e) => setUploadForm(prev => ({ ...prev, type: e.target.value }))}
                  label="Type"
                >
                  <MenuItem value="pdf">PDF Document</MenuItem>
                  <MenuItem value="video">Video</MenuItem>
                  <MenuItem value="document">Document</MenuItem>
                  <MenuItem value="presentation">Presentation</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Description"
                value={uploadForm.description}
                onChange={(e) => setUploadForm(prev => ({ ...prev, description: e.target.value }))}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUploadDialogOpen(false)}>
            Cancel
          </Button>
          <Button variant="contained" onClick={handleFileUpload}>
            Upload
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default CourseManagement;
