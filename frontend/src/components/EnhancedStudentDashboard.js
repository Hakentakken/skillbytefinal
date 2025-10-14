import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import PaymentGateway from './PaymentGateway';
import {
  Container,
  Grid,
  Card,
  CardContent,
  CardActions,
  Typography,
  Box,
  Button,
  Chip,
  Avatar,
  LinearProgress,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Tabs,
  Tab,
  Badge,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Rating
} from '@mui/material';
import {
  PlayArrow as PlayIcon,
  Assignment as AssignmentIcon,
  Notifications as NotificationsIcon,
  Star as StarIcon,
  FilterList as FilterIcon,
  Search as SearchIcon,
  BookmarkBorder as BookmarkIcon,
  Bookmark as BookmarkedIcon,
  Schedule as ScheduleIcon,
  TrendingUp as ProgressIcon,
  School as CourseIcon,
  School as SchoolIcon
} from '@mui/icons-material';
import './EnhancedStudentDashboard.css';

const EnhancedStudentDashboard = () => {
  const { user, profile } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [courses, setCourses] = useState([]);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [bookmarkedCourses, setBookmarkedCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  
  // Filters and search
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [priceFilter, setPriceFilter] = useState('');
  const [ratingFilter, setRatingFilter] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('');
  
  // Dialog states
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [courseDialogOpen, setCourseDialogOpen] = useState(false);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [reviewData, setReviewData] = useState({ rating: 5, review_text: '' });

  useEffect(() => {
    loadDashboardData();
  }, [user, activeTab]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadDashboardData = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      await Promise.all([
        loadCourses(),
        loadEnrolledCourses(),
        loadAssignments(),
        loadAnnouncements(),
        loadBookmarkedCourses()
      ]);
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
        profiles!courses_created_by_fkey(full_name, email),
        course_reviews(rating, review_text),
        enrollments(count)
      `)
      .eq('is_approved', true)
      .order('created_at', { ascending: false });

    if (error) throw error;
    setCourses(data || []);
  };

  const loadEnrolledCourses = async () => {
    const { data, error } = await supabase
      .from('enrollments')
      .select(`
        *,
        courses(
          *,
          profiles!courses_created_by_fkey(full_name, email),
          assignments(id, title, due_date, is_published)
        )
      `)
      .eq('user_id', user.id)
      .eq('status', 'active');

    if (error) throw error;
    setEnrolledCourses(data || []);
  };

  const loadAssignments = async () => {
    const { data, error } = await supabase
      .from('assignments')
      .select(`
        *,
        courses(title),
        assignment_submissions(points_earned, submitted_at)
      `)
      .in('course_id', enrolledCourses.map(e => e.course_id))
      .eq('is_published', true)
      .order('due_date', { ascending: true });

    if (error) throw error;
    setAssignments(data || []);
  };

  const loadAnnouncements = async () => {
    const { data, error } = await supabase
      .from('announcements')
      .select('*')
      .eq('is_active', true)
      .in('target_audience', ['all', 'students'])
      .gte('expires_at', new Date().toISOString())
      .order('created_at', { ascending: false })
      .limit(5);

    if (error) throw error;
    setAnnouncements(data || []);
  };

  const loadBookmarkedCourses = async () => {
    // This would require a bookmarks table - for now, we'll use localStorage
    const bookmarks = JSON.parse(localStorage.getItem(`bookmarks_${user.id}`) || '[]');
    setBookmarkedCourses(bookmarks);
  };

  const enrollInCourse = async (courseId) => {
    const course = courses.find(c => c.id === courseId);
    
    // If course is free, enroll directly
    if (course && course.price === 0) {
      try {
        const { error } = await supabase
          .from('enrollments')
          .insert({
            user_id: user.id,
            course_id: courseId,
            status: 'active'
          });

        if (error) throw error;
        setSuccess('Successfully enrolled in free course!');
        await loadEnrolledCourses();
        await loadCourses();
      } catch (error) {
        console.error('Error enrolling in course:', error);
        setError('Failed to enroll in course. You may already be enrolled.');
      }
    } else {
      // For paid courses, open payment dialog
      setSelectedCourse(course);
      setPaymentDialogOpen(true);
    }
  };

  const handlePaymentSuccess = async (paymentData) => {
    setSuccess('Payment successful! You have been enrolled in the course.');
    await loadEnrolledCourses();
    await loadCourses();
    setPaymentDialogOpen(false);
    setSelectedCourse(null);
  };

  const toggleBookmark = (courseId) => {
    const bookmarks = JSON.parse(localStorage.getItem(`bookmarks_${user.id}`) || '[]');
    const isBookmarked = bookmarks.includes(courseId);
    
    let newBookmarks;
    if (isBookmarked) {
      newBookmarks = bookmarks.filter(id => id !== courseId);
    } else {
      newBookmarks = [...bookmarks, courseId];
    }
    
    localStorage.setItem(`bookmarks_${user.id}`, JSON.stringify(newBookmarks));
    setBookmarkedCourses(newBookmarks);
  };

  const submitReview = async () => {
    try {
      const { error } = await supabase
        .from('course_reviews')
        .insert({
          course_id: selectedCourse.id,
          user_id: user.id,
          rating: reviewData.rating,
          review_text: reviewData.review_text
        });

      if (error) throw error;
      setSuccess('Review submitted successfully!');
      setReviewDialogOpen(false);
      setReviewData({ rating: 5, review_text: '' });
      await loadCourses();
    } catch (error) {
      console.error('Error submitting review:', error);
      setError('Failed to submit review');
    }
  };

  const isEnrolled = (courseId) => {
    return enrolledCourses.some(enrollment => enrollment.course_id === courseId);
  };

  const getFilteredCourses = () => {
    return courses.filter(course => {
      const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           course.description?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = !categoryFilter || course.category === categoryFilter;
      const matchesPrice = !priceFilter || 
                          (priceFilter === 'free' && course.price === 0) ||
                          (priceFilter === 'paid' && course.price > 0);
      const matchesRating = !ratingFilter || 
                           (course.rating || 0) >= parseInt(ratingFilter);
      const matchesDifficulty = !difficultyFilter || course.difficulty === difficultyFilter;
      
      return matchesSearch && matchesCategory && matchesPrice && matchesRating && matchesDifficulty;
    });
  };

  const getUpcomingAssignments = () => {
    return assignments
      .filter(assignment => new Date(assignment.due_date) > new Date())
      .slice(0, 5);
  };

  const getProgressPercentage = (courseId) => {
    // This would typically calculate based on completed lessons/materials
    // For now, return a random percentage for demonstration
    return Math.floor(Math.random() * 100);
  };

  const CourseCard = ({ course, isEnrolledView = false }) => {
    const isBookmarked = bookmarkedCourses.includes(course.id);
    const averageRating = course.course_reviews?.length > 0 
      ? course.course_reviews.reduce((sum, review) => sum + review.rating, 0) / course.course_reviews.length 
      : 0;
    const enrollmentCount = course.enrollments?.[0]?.count || 0;

    return (
      <Card className="course-card" elevation={3}>
        <Box position="relative">
          {course.image_url && (
            <Box
              component="img"
              src={course.image_url}
              alt={course.title}
              sx={{
                width: '100%',
                height: 200,
                objectFit: 'cover'
              }}
            />
          )}
          <IconButton
            className="bookmark-button"
            onClick={() => toggleBookmark(course.id)}
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
              bgcolor: 'rgba(255, 255, 255, 0.9)',
              '&:hover': { bgcolor: 'rgba(255, 255, 255, 1)' }
            }}
          >
            {isBookmarked ? <BookmarkedIcon color="primary" /> : <BookmarkIcon />}
          </IconButton>
        </Box>
        
        <CardContent>
          <Typography variant="h6" component="h3" gutterBottom fontWeight="bold">
            {course.title}
          </Typography>
          
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2, height: 40, overflow: 'hidden' }}>
            {course.description?.substring(0, 100)}...
          </Typography>
          
          <Box display="flex" alignItems="center" gap={1} mb={2}>
            <Avatar sx={{ width: 32, height: 32 }}>
              {course.profiles?.full_name?.charAt(0) || 'I'}
            </Avatar>
            <Typography variant="body2" color="text.secondary">
              {course.profiles?.full_name || 'Instructor'}
            </Typography>
          </Box>
          
          <Box display="flex" flexWrap="wrap" gap={1} mb={2}>
            <Chip label={course.category} size="small" color="primary" variant="outlined" />
            <Chip label={course.difficulty} size="small" color="secondary" variant="outlined" />
            {course.price === 0 ? (
              <Chip label="Free" size="small" color="success" />
            ) : (
              <Chip label={`$${course.price}`} size="small" color="warning" />
            )}
          </Box>
          
          <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
            <Box display="flex" alignItems="center" gap={1}>
              <Rating value={averageRating} precision={0.1} size="small" readOnly />
              <Typography variant="body2" color="text.secondary">
                ({course.course_reviews?.length || 0})
              </Typography>
            </Box>
            <Typography variant="body2" color="text.secondary">
              {enrollmentCount} students
            </Typography>
          </Box>
          
          {isEnrolledView && (
            <Box mb={2}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                <Typography variant="body2">Progress</Typography>
                <Typography variant="body2">{getProgressPercentage(course.id)}%</Typography>
              </Box>
              <LinearProgress 
                variant="determinate" 
                value={getProgressPercentage(course.id)} 
                sx={{ height: 8, borderRadius: 4 }}
              />
            </Box>
          )}
        </CardContent>
        
        <CardActions sx={{ p: 2, pt: 0 }}>
          {isEnrolledView ? (
            <Box display="flex" gap={1} width="100%">
              <Button
                variant="contained"
                startIcon={<PlayIcon />}
                fullWidth
                onClick={() => {
                  setSelectedCourse(course);
                  setCourseDialogOpen(true);
                }}
              >
                Continue Learning
              </Button>
              <Button
                variant="outlined"
                startIcon={<StarIcon />}
                onClick={() => {
                  setSelectedCourse(course);
                  setReviewDialogOpen(true);
                }}
              >
                Review
              </Button>
            </Box>
          ) : (
            <Box display="flex" gap={1} width="100%">
              {isEnrolled(course.id) ? (
                <Button variant="outlined" fullWidth disabled>
                  Enrolled
                </Button>
              ) : (
                <Button
                  variant="contained"
                  fullWidth
                  onClick={() => enrollInCourse(course.id)}
                >
                  {course.price === 0 ? 'Enroll Free' : `Enroll - $${course.price}`}
                </Button>
              )}
              <Button
                variant="outlined"
                onClick={() => {
                  setSelectedCourse(course);
                  setCourseDialogOpen(true);
                }}
              >
                View Details
              </Button>
            </Box>
          )}
        </CardActions>
      </Card>
    );
  };

  const renderOverview = () => (
    <Box>
      {/* Welcome Section */}
      <Card className="welcome-card" sx={{ mb: 4, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h4" gutterBottom fontWeight="bold">
            Welcome back, {profile?.full_name || user?.email?.split('@')[0]}! 👋
          </Typography>
          <Typography variant="h6" sx={{ opacity: 0.9 }}>
            Continue your learning journey with SkillByte
          </Typography>
          
          <Box sx={{ mt: 3 }}>
            <Button
              variant="outlined"
              startIcon={<SchoolIcon />}
              onClick={() => window.location.href = '/apply-instructor'}
              sx={{ 
                color: 'white', 
                borderColor: 'rgba(255, 255, 255, 0.5)',
                '&:hover': {
                  borderColor: 'white',
                  backgroundColor: 'rgba(255, 255, 255, 0.1)'
                }
              }}
            >
              Become an Instructor
            </Button>
          </Box>
          
          <Grid container spacing={3} sx={{ mt: 2 }}>
            <Grid item xs={12} sm={4}>
              <Box textAlign="center">
                <Typography variant="h3" fontWeight="bold">
                  {enrolledCourses.length}
                </Typography>
                <Typography variant="body1">Enrolled Courses</Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Box textAlign="center">
                <Typography variant="h3" fontWeight="bold">
                  {assignments.length}
                </Typography>
                <Typography variant="body1">Assignments</Typography>
              </Box>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Box textAlign="center">
                <Typography variant="h3" fontWeight="bold">
                  {Math.floor(Math.random() * 100)}%
                </Typography>
                <Typography variant="body1">Avg Progress</Typography>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Student Details */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Student Details
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">Name</Typography>
                  <Typography variant="body1" fontWeight="bold">{profile?.full_name || '—'}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">Email</Typography>
                  <Typography variant="body1" fontWeight="bold">{user?.email}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">Role</Typography>
                  <Typography variant="body1" fontWeight="bold">Student</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="body2" color="text.secondary">Member Since</Typography>
                  <Typography variant="body1" fontWeight="bold">{new Date(user?.created_at || Date.now()).toLocaleDateString()}</Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Quick Actions
              </Typography>
              <Box display="flex" gap={2} flexWrap="wrap">
                <Button variant="contained" startIcon={<CourseIcon />} onClick={() => setActiveTab('courses')}>Browse Courses</Button>
                <Button variant="outlined" startIcon={<AssignmentIcon />}>View Assignments</Button>
                <Button variant="outlined" startIcon={<ProgressIcon />}>Track Progress</Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Announcements */}
      {announcements.length > 0 && (
        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              <NotificationsIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
              Recent Announcements
            </Typography>
            {announcements.map((announcement) => (
              <Alert 
                key={announcement.id} 
                severity={announcement.type === 'urgent' ? 'error' : 'info'}
                sx={{ mb: 1 }}
              >
                <Typography variant="subtitle2" fontWeight="bold">
                  {announcement.title}
                </Typography>
                <Typography variant="body2">
                  {announcement.content}
                </Typography>
              </Alert>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Upcoming Assignments */}
      {getUpcomingAssignments().length > 0 && (
        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              <AssignmentIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
              Upcoming Assignments
            </Typography>
            <List>
              {getUpcomingAssignments().map((assignment) => (
                <ListItem key={assignment.id} divider>
                  <ListItemIcon>
                    <ScheduleIcon color="warning" />
                  </ListItemIcon>
                  <ListItemText
                    primary={assignment.title}
                    secondary={`${assignment.courses.title} • Due: ${new Date(assignment.due_date).toLocaleDateString()}`}
                  />
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
      )}

      {/* My Courses */}
      <Typography variant="h5" gutterBottom fontWeight="bold">
        My Courses
      </Typography>
      <Grid container spacing={3}>
        {enrolledCourses.map((enrollment) => (
          <Grid item xs={12} sm={6} md={4} key={enrollment.id}>
            <CourseCard course={enrollment.courses} isEnrolledView={true} />
          </Grid>
        ))}
      </Grid>
    </Box>
  );

  const renderCourses = () => (
    <Box>
      {/* Filters */}
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            <FilterIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
            Find Courses
          </Typography>
          
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                placeholder="Search courses..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />
                }}
              />
            </Grid>
            
            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth>
                <InputLabel>Category</InputLabel>
                <Select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  label="Category"
                >
                  <MenuItem value="">All Categories</MenuItem>
                  <MenuItem value="Web Development">Web Development</MenuItem>
                  <MenuItem value="Data Science">Data Science</MenuItem>
                  <MenuItem value="Mobile Development">Mobile Development</MenuItem>
                  <MenuItem value="Design">Design</MenuItem>
                  <MenuItem value="Business">Business</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth>
                <InputLabel>Price</InputLabel>
                <Select
                  value={priceFilter}
                  onChange={(e) => setPriceFilter(e.target.value)}
                  label="Price"
                >
                  <MenuItem value="">All Prices</MenuItem>
                  <MenuItem value="free">Free</MenuItem>
                  <MenuItem value="paid">Paid</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth>
                <InputLabel>Rating</InputLabel>
                <Select
                  value={ratingFilter}
                  onChange={(e) => setRatingFilter(e.target.value)}
                  label="Rating"
                >
                  <MenuItem value="">All Ratings</MenuItem>
                  <MenuItem value="4">4+ Stars</MenuItem>
                  <MenuItem value="3">3+ Stars</MenuItem>
                  <MenuItem value="2">2+ Stars</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth>
                <InputLabel>Difficulty</InputLabel>
                <Select
                  value={difficultyFilter}
                  onChange={(e) => setDifficultyFilter(e.target.value)}
                  label="Difficulty"
                >
                  <MenuItem value="">All Levels</MenuItem>
                  <MenuItem value="Beginner">Beginner</MenuItem>
                  <MenuItem value="Intermediate">Intermediate</MenuItem>
                  <MenuItem value="Advanced">Advanced</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Course Grid */}
      <Grid container spacing={3}>
        {getFilteredCourses().map((course) => (
          <Grid item xs={12} sm={6} md={4} key={course.id}>
            <CourseCard course={course} />
          </Grid>
        ))}
      </Grid>
      
      {getFilteredCourses().length === 0 && (
        <Box textAlign="center" py={8}>
          <Typography variant="h6" color="text.secondary">
            No courses found matching your criteria
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Try adjusting your filters or search terms
          </Typography>
        </Box>
      )}
    </Box>
  );

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <Box textAlign="center">
            <Typography variant="h6" gutterBottom>
              Loading your dashboard...
            </Typography>
            <LinearProgress sx={{ width: 300, mt: 2 }} />
          </Box>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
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
            label="Dashboard" 
            value="overview" 
            icon={<ProgressIcon />} 
            iconPosition="start"
          />
          <Tab 
            label="Browse Courses" 
            value="courses" 
            icon={<CourseIcon />} 
            iconPosition="start"
          />
          <Tab 
            label={
              <Badge badgeContent={getUpcomingAssignments().length} color="error">
                Assignments
              </Badge>
            } 
            value="assignments" 
            icon={<AssignmentIcon />} 
            iconPosition="start"
          />
        </Tabs>
      </Box>

      {activeTab === 'overview' && renderOverview()}
      {activeTab === 'courses' && renderCourses()}
      {activeTab === 'assignments' && (
        <Typography variant="h5">Assignment Management - Coming Soon</Typography>
      )}

      {/* Course Details Dialog */}
      <Dialog
        open={courseDialogOpen}
        onClose={() => setCourseDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        {selectedCourse && (
          <>
            <DialogTitle>
              {selectedCourse.title}
            </DialogTitle>
            <DialogContent>
              <Typography variant="body1" paragraph>
                {selectedCourse.description}
              </Typography>
              
              <Box display="flex" flexWrap="wrap" gap={1} mb={2}>
                <Chip label={selectedCourse.category} color="primary" />
                <Chip label={selectedCourse.difficulty} color="secondary" />
                <Chip 
                  label={selectedCourse.price === 0 ? 'Free' : `$${selectedCourse.price}`} 
                  color={selectedCourse.price === 0 ? 'success' : 'warning'} 
                />
              </Box>
              
              <Typography variant="h6" gutterBottom>
                Instructor
              </Typography>
              <Box display="flex" alignItems="center" gap={2} mb={3}>
                <Avatar>
                  {selectedCourse.profiles?.full_name?.charAt(0) || 'I'}
                </Avatar>
                <Box>
                  <Typography variant="body1">
                    {selectedCourse.profiles?.full_name || 'Instructor'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {selectedCourse.profiles?.email}
                  </Typography>
                </Box>
              </Box>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setCourseDialogOpen(false)}>
                Close
              </Button>
              {!isEnrolled(selectedCourse.id) && (
                <Button
                  variant="contained"
                  onClick={() => {
                    enrollInCourse(selectedCourse.id);
                    setCourseDialogOpen(false);
                  }}
                >
                  {selectedCourse?.price === 0 ? 'Enroll Free' : `Enroll - $${selectedCourse?.price}`}
                </Button>
              )}
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Review Dialog */}
      <Dialog
        open={reviewDialogOpen}
        onClose={() => setReviewDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Leave a Review</DialogTitle>
        <DialogContent>
          <Box mb={3}>
            <Typography component="legend">Rating</Typography>
            <Rating
              value={reviewData.rating}
              onChange={(event, newValue) => {
                setReviewData(prev => ({ ...prev, rating: newValue }));
              }}
            />
          </Box>
          
          <TextField
            fullWidth
            multiline
            rows={4}
            label="Your Review"
            value={reviewData.review_text}
            onChange={(e) => setReviewData(prev => ({ ...prev, review_text: e.target.value }))}
            placeholder="Share your experience with this course..."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReviewDialogOpen(false)}>
            Cancel
          </Button>
          <Button variant="contained" onClick={submitReview}>
            Submit Review
          </Button>
        </DialogActions>
      </Dialog>

      {/* Payment Gateway */}
      <PaymentGateway
        open={paymentDialogOpen}
        onClose={() => {
          setPaymentDialogOpen(false);
          setSelectedCourse(null);
        }}
        course={selectedCourse}
        onPaymentSuccess={handlePaymentSuccess}
      />
    </Container>
  );
};

export default EnhancedStudentDashboard;
