import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Tabs,
  Tab,
  Button,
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
  LinearProgress
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  School as SchoolIcon,
  Assessment as AssessmentIcon,
  Flag as FlagIcon,
  Notifications as NotificationsIcon,
  TrendingUp as TrendingUpIcon,
  AttachMoney as MoneyIcon,
  PersonAdd as PersonAddIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
  Download as DownloadIcon,
  Add as AddIcon
} from '@mui/icons-material';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [instructorApplications, setInstructorApplications] = useState([]);
  const [reports, setReports] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogType, setDialogType] = useState('');
  const [formData, setFormData] = useState({});
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    loadDashboardData();
  }, [activeTab]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'overview') {
        await loadOverviewData();
      } else if (activeTab === 'users') {
        await loadUsersData();
      } else if (activeTab === 'courses') {
        await loadCoursesData();
      } else if (activeTab === 'instructors') {
        await loadInstructorApplications();
      } else if (activeTab === 'reports') {
        await loadReportsData();
      } else if (activeTab === 'announcements') {
        await loadAnnouncementsData();
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const loadOverviewData = async () => {
    try {
      // Get platform statistics
      const { data: statsData, error: statsError } = await supabase
        .rpc('get_platform_stats');

      if (statsError) throw statsError;
      setStats(statsData || {});

      // Get recent activities
      const { data: recentCourses } = await supabase
        .from('courses')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5);

      const { data: recentUsers } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5);

      setStats(prev => ({
        ...prev,
        recentCourses: recentCourses || [],
        recentUsers: recentUsers || []
      }));
    } catch (error) {
      console.error('Error loading overview data:', error);
    }
  };

  const loadUsersData = async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select(`
        *,
        enrollments(count)
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;
    setUsers(data || []);
  };

  const loadCoursesData = async () => {
    const { data, error } = await supabase
      .from('courses')
      .select(`
        *,
        profiles!courses_created_by_fkey(full_name, email),
        enrollments(count),
        course_reviews(rating)
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;
    setCourses(data || []);
  };

  const loadInstructorApplications = async () => {
    const { data, error } = await supabase
      .from('instructor_applications')
      .select(`
        *,
        profiles!instructor_applications_user_id_fkey(full_name, email, avatar_url)
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;
    setInstructorApplications(data || []);
  };

  const loadReportsData = async () => {
    const { data, error } = await supabase
      .from('content_reports')
      .select(`
        *,
        profiles!content_reports_reported_by_fkey(full_name, email)
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;
    setReports(data || []);
  };

  const loadAnnouncementsData = async () => {
    const { data, error } = await supabase
      .from('announcements')
      .select(`
        *,
        profiles!announcements_created_by_fkey(full_name, email)
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;
    setAnnouncements(data || []);
  };

  const handleUserAction = async (userId, action, value = null) => {
    try {
      if (action === 'changeRole') {
        const { error } = await supabase
          .from('profiles')
          .update({ role: value })
          .eq('id', userId);
        if (error) throw error;
        setSuccess('User role updated successfully');
      } else if (action === 'suspend') {
        // Add suspension logic here
        setSuccess('User suspended successfully');
      }
      await loadUsersData();
    } catch (error) {
      console.error('Error updating user:', error);
      setError('Failed to update user');
    }
  };

  const handleCourseAction = async (courseId, action, value = null) => {
    try {
      if (action === 'approve') {
        const { error } = await supabase
          .from('courses')
          .update({ is_approved: value })
          .eq('id', courseId);
        if (error) throw error;
        setSuccess('Course approval status updated');
      } else if (action === 'delete') {
        const { error } = await supabase
          .from('courses')
          .delete()
          .eq('id', courseId);
        if (error) throw error;
        setSuccess('Course deleted successfully');
      }
      await loadCoursesData();
    } catch (error) {
      console.error('Error updating course:', error);
      setError('Failed to update course');
    }
  };

  const handleInstructorApplication = async (applicationId, action) => {
    try {
      const application = instructorApplications.find(app => app.id === applicationId);
      
      if (action === 'approve') {
        // Update application status
        const { error: appError } = await supabase
          .from('instructor_applications')
          .update({ 
            status: 'approved', 
            reviewed_by: user.id, 
            reviewed_at: new Date().toISOString() 
          })
          .eq('id', applicationId);
        
        if (appError) throw appError;

        // Update user role to instructor
        const { error: roleError } = await supabase
          .from('profiles')
          .update({ role: 'instructor' })
          .eq('id', application.user_id);
        
        if (roleError) throw roleError;
        
        setSuccess('Instructor application approved');
      } else if (action === 'reject') {
        const { error } = await supabase
          .from('instructor_applications')
          .update({ 
            status: 'rejected', 
            reviewed_by: user.id, 
            reviewed_at: new Date().toISOString() 
          })
          .eq('id', applicationId);
        
        if (error) throw error;
        setSuccess('Instructor application rejected');
      }
      
      await loadInstructorApplications();
    } catch (error) {
      console.error('Error handling instructor application:', error);
      setError('Failed to process application');
    }
  };

  const handleReportAction = async (reportId, action) => {
    try {
      const { error } = await supabase
        .from('content_reports')
        .update({ 
          status: action, 
          reviewed_by: user.id, 
          reviewed_at: new Date().toISOString() 
        })
        .eq('id', reportId);
      
      if (error) throw error;
      setSuccess(`Report ${action} successfully`);
      await loadReportsData();
    } catch (error) {
      console.error('Error updating report:', error);
      setError('Failed to update report');
    }
  };

  const createAnnouncement = async () => {
    try {
      const { error } = await supabase
        .from('announcements')
        .insert({
          ...formData,
          created_by: user.id
        });
      
      if (error) throw error;
      setSuccess('Announcement created successfully');
      setDialogOpen(false);
      setFormData({});
      await loadAnnouncementsData();
    } catch (error) {
      console.error('Error creating announcement:', error);
      setError('Failed to create announcement');
    }
  };

  const exportReport = async (type) => {
    try {
      // This would typically call a backend endpoint to generate reports
      setSuccess(`${type} report export initiated`);
    } catch (error) {
      console.error('Error exporting report:', error);
      setError('Failed to export report');
    }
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
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Users"
            value={stats.total_users || 0}
            icon={<PeopleIcon />}
            color="#1976d2"
            subtitle={`+${stats.users_this_month || 0} this month`}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Courses"
            value={stats.total_courses || 0}
            icon={<SchoolIcon />}
            color="#2e7d32"
            subtitle={`+${stats.courses_this_month || 0} this month`}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Active Students"
            value={stats.active_students || 0}
            icon={<TrendingUpIcon />}
            color="#ed6c02"
            subtitle={`${stats.total_enrollments || 0} total enrollments`}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Revenue"
            value={`$${stats.total_revenue || 0}`}
            icon={<MoneyIcon />}
            color="#9c27b0"
            subtitle="Total platform revenue"
          />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent Courses
              </Typography>
              {stats.recentCourses?.map((course) => (
                <Box key={course.id} display="flex" alignItems="center" py={1}>
                  <Avatar sx={{ mr: 2, bgcolor: 'primary.main' }}>
                    <SchoolIcon />
                  </Avatar>
                  <Box flexGrow={1}>
                    <Typography variant="body1">{course.title}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {course.category} • ${course.price}
                    </Typography>
                  </Box>
                  <Chip 
                    label={course.is_approved ? 'Approved' : 'Pending'} 
                    color={course.is_approved ? 'success' : 'warning'}
                    size="small"
                  />
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent Users
              </Typography>
              {stats.recentUsers?.map((user) => (
                <Box key={user.id} display="flex" alignItems="center" py={1}>
                  <Avatar sx={{ mr: 2 }}>
                    {user.full_name?.charAt(0) || user.email.charAt(0)}
                  </Avatar>
                  <Box flexGrow={1}>
                    <Typography variant="body1">
                      {user.full_name || 'No Name'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {user.email}
                    </Typography>
                  </Box>
                  <Chip 
                    label={user.role} 
                    color="primary"
                    size="small"
                  />
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );

  const renderUsers = () => (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5">User Management</Typography>
        <Button
          variant="contained"
          startIcon={<DownloadIcon />}
          onClick={() => exportReport('Users')}
        >
          Export Users
        </Button>
      </Box>
      
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>User</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Role</TableCell>
              <TableCell>Enrollments</TableCell>
              <TableCell>Joined</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell>
                  <Box display="flex" alignItems="center">
                    <Avatar sx={{ mr: 2 }}>
                      {user.full_name?.charAt(0) || user.email.charAt(0)}
                    </Avatar>
                    <Box>
                      <Typography variant="body1">
                        {user.full_name || 'No Name'}
                      </Typography>
                    </Box>
                  </Box>
                </TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>
                  <Chip 
                    label={user.role} 
                    color={user.role === 'admin' ? 'error' : user.role === 'instructor' ? 'warning' : 'primary'}
                    size="small"
                  />
                </TableCell>
                <TableCell>{user.enrollments?.[0]?.count || 0}</TableCell>
                <TableCell>
                  {new Date(user.created_at).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  <FormControl size="small" sx={{ minWidth: 120 }}>
                    <Select
                      value={user.role}
                      onChange={(e) => handleUserAction(user.id, 'changeRole', e.target.value)}
                    >
                      <MenuItem value="student">Student</MenuItem>
                      <MenuItem value="instructor">Instructor</MenuItem>
                      <MenuItem value="moderator">Moderator</MenuItem>
                      <MenuItem value="admin">Admin</MenuItem>
                    </Select>
                  </FormControl>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );

  const renderCourses = () => (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h5">Course Management</Typography>
        <Button
          variant="contained"
          startIcon={<DownloadIcon />}
          onClick={() => exportReport('Courses')}
        >
          Export Courses
        </Button>
      </Box>
      
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Course</TableCell>
              <TableCell>Instructor</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Price</TableCell>
              <TableCell>Enrollments</TableCell>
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
                  {course.profiles?.full_name || course.profiles?.email || 'Unknown'}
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
                    <Typography variant="body2" mr={1}>
                      {course.rating?.toFixed(1) || '0.0'}
                    </Typography>
                    <LinearProgress 
                      variant="determinate" 
                      value={(course.rating || 0) * 20} 
                      sx={{ width: 60 }}
                    />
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
                    <Tooltip title={course.is_approved ? 'Unapprove' : 'Approve'}>
                      <IconButton
                        size="small"
                        onClick={() => handleCourseAction(course.id, 'approve', !course.is_approved)}
                        color={course.is_approved ? 'warning' : 'success'}
                      >
                        {course.is_approved ? <CancelIcon /> : <CheckCircleIcon />}
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete Course">
                      <IconButton
                        size="small"
                        onClick={() => handleCourseAction(course.id, 'delete')}
                        color="error"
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

  const renderInstructorApplications = () => (
    <Box>
      <Typography variant="h5" mb={3}>Instructor Applications</Typography>
      
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Applicant</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Experience</TableCell>
              <TableCell>Applied</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {instructorApplications.map((application) => (
              <TableRow key={application.id}>
                <TableCell>
                  <Box display="flex" alignItems="center">
                    <Avatar sx={{ mr: 2 }}>
                      {application.full_name?.charAt(0) || application.email.charAt(0)}
                    </Avatar>
                    <Box>
                      <Typography variant="body1">
                        {application.full_name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {application.bio?.substring(0, 50)}...
                      </Typography>
                    </Box>
                  </Box>
                </TableCell>
                <TableCell>{application.email}</TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {application.experience?.substring(0, 100)}...
                  </Typography>
                </TableCell>
                <TableCell>
                  {new Date(application.created_at).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  <Chip 
                    label={application.status} 
                    color={
                      application.status === 'approved' ? 'success' : 
                      application.status === 'rejected' ? 'error' : 'warning'
                    }
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  {application.status === 'pending' && (
                    <Box display="flex" gap={1}>
                      <Button
                        size="small"
                        variant="contained"
                        color="success"
                        onClick={() => handleInstructorApplication(application.id, 'approve')}
                      >
                        Approve
                      </Button>
                      <Button
                        size="small"
                        variant="outlined"
                        color="error"
                        onClick={() => handleInstructorApplication(application.id, 'reject')}
                      >
                        Reject
                      </Button>
                    </Box>
                  )}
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
          Admin Dashboard
        </Typography>
        <Typography variant="h6" color="text.secondary">
          Manage your educational platform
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
            icon={<DashboardIcon />} 
            iconPosition="start"
          />
          <Tab 
            label="Users" 
            value="users" 
            icon={<PeopleIcon />} 
            iconPosition="start"
          />
          <Tab 
            label="Courses" 
            value="courses" 
            icon={<SchoolIcon />} 
            iconPosition="start"
          />
          <Tab 
            label="Instructors" 
            value="instructors" 
            icon={<PersonAddIcon />} 
            iconPosition="start"
          />
          <Tab 
            label="Reports" 
            value="reports" 
            icon={<FlagIcon />} 
            iconPosition="start"
          />
          <Tab 
            label="Analytics" 
            value="analytics" 
            icon={<AssessmentIcon />} 
            iconPosition="start"
          />
        </Tabs>
      </Box>

      {activeTab === 'overview' && renderOverview()}
      {activeTab === 'users' && renderUsers()}
      {activeTab === 'courses' && renderCourses()}
      {activeTab === 'instructors' && renderInstructorApplications()}
      {activeTab === 'reports' && (
        <Typography variant="h5">Content Moderation - Coming Soon</Typography>
      )}
      {activeTab === 'analytics' && (
        <Typography variant="h5">Advanced Analytics - Coming Soon</Typography>
      )}
    </Container>
  );
};

export default AdminDashboard;
