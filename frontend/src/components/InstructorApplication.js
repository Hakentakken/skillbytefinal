import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import {
  Container,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Box,
  Grid,
  Alert,
  Stepper,
  Step,
  StepLabel,
  Paper,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider
} from '@mui/material';
import {
  Person as PersonIcon,
  School as SchoolIcon,
  Work as WorkIcon,
  Send as SendIcon,
  CheckCircle as CheckIcon,
  Star as StarIcon,
  TrendingUp as GrowthIcon,
  AttachMoney as MoneyIcon
} from '@mui/icons-material';
import './InstructorApplication.css';

const InstructorApplication = () => {
  const { user, profile } = useAuth();
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [formData, setFormData] = useState({
    full_name: profile?.full_name || '',
    email: user?.email || '',
    bio: '',
    qualifications: '',
    experience: '',
    portfolio_url: '',
    teaching_philosophy: '',
    subject_expertise: '',
    why_teach: ''
  });

  const steps = [
    'Personal Information',
    'Professional Background',
    'Teaching Experience',
    'Review & Submit'
  ];

  const benefits = [
    {
      icon: <MoneyIcon />,
      title: 'Earn Revenue',
      description: 'Set your own course prices and earn money from student enrollments'
    },
    {
      icon: <GrowthIcon />,
      title: 'Grow Your Audience',
      description: 'Reach thousands of students worldwide and build your personal brand'
    },
    {
      icon: <StarIcon />,
      title: 'Share Your Expertise',
      description: 'Help others learn new skills and advance their careers'
    },
    {
      icon: <SchoolIcon />,
      title: 'Professional Tools',
      description: 'Access our comprehensive course creation and management tools'
    }
  ];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleNext = () => {
    setActiveStep(prev => prev + 1);
  };

  const handleBack = () => {
    setActiveStep(prev => prev - 1);
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);

    try {
      const { error } = await supabase
        .from('instructor_applications')
        .insert({
          user_id: user.id,
          ...formData,
          status: 'pending'
        });

      if (error) throw error;

      setSuccess('Your instructor application has been submitted successfully! We will review it and get back to you within 3-5 business days.');
      setActiveStep(steps.length);
    } catch (error) {
      console.error('Error submitting application:', error);
      setError('Failed to submit application. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderPersonalInfo = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label="Full Name"
          value={formData.full_name}
          onChange={(e) => handleInputChange('full_name', e.target.value)}
          required
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label="Email"
          value={formData.email}
          disabled
        />
      </Grid>
      <Grid item xs={12}>
        <TextField
          fullWidth
          multiline
          rows={4}
          label="Professional Bio"
          value={formData.bio}
          onChange={(e) => handleInputChange('bio', e.target.value)}
          placeholder="Tell us about yourself, your background, and what makes you passionate about teaching..."
          required
        />
      </Grid>
      <Grid item xs={12}>
        <TextField
          fullWidth
          label="Portfolio/Website URL"
          value={formData.portfolio_url}
          onChange={(e) => handleInputChange('portfolio_url', e.target.value)}
          placeholder="https://yourwebsite.com"
        />
      </Grid>
    </Grid>
  );

  const renderProfessionalBackground = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <TextField
          fullWidth
          multiline
          rows={4}
          label="Educational Qualifications"
          value={formData.qualifications}
          onChange={(e) => handleInputChange('qualifications', e.target.value)}
          placeholder="List your degrees, certifications, and relevant educational background..."
          required
        />
      </Grid>
      <Grid item xs={12}>
        <TextField
          fullWidth
          multiline
          rows={4}
          label="Professional Experience"
          value={formData.experience}
          onChange={(e) => handleInputChange('experience', e.target.value)}
          placeholder="Describe your work experience, projects, and achievements in your field..."
          required
        />
      </Grid>
      <Grid item xs={12}>
        <TextField
          fullWidth
          multiline
          rows={3}
          label="Subject Expertise"
          value={formData.subject_expertise}
          onChange={(e) => handleInputChange('subject_expertise', e.target.value)}
          placeholder="What subjects or skills are you most qualified to teach?"
          required
        />
      </Grid>
    </Grid>
  );

  const renderTeachingExperience = () => (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <TextField
          fullWidth
          multiline
          rows={4}
          label="Teaching Philosophy"
          value={formData.teaching_philosophy}
          onChange={(e) => handleInputChange('teaching_philosophy', e.target.value)}
          placeholder="What is your approach to teaching? How do you engage students and ensure they learn effectively?"
          required
        />
      </Grid>
      <Grid item xs={12}>
        <TextField
          fullWidth
          multiline
          rows={4}
          label="Why Do You Want to Teach?"
          value={formData.why_teach}
          onChange={(e) => handleInputChange('why_teach', e.target.value)}
          placeholder="What motivates you to become an instructor on our platform?"
          required
        />
      </Grid>
    </Grid>
  );

  const renderReview = () => (
    <Box>
      <Typography variant="h6" gutterBottom>
        Review Your Application
      </Typography>
      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Full Name
            </Typography>
            <Typography variant="body1" gutterBottom>
              {formData.full_name}
            </Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Email
            </Typography>
            <Typography variant="body1" gutterBottom>
              {formData.email}
            </Typography>
          </Grid>
          <Grid item xs={12}>
            <Typography variant="subtitle2" color="text.secondary">
              Professional Bio
            </Typography>
            <Typography variant="body1" gutterBottom>
              {formData.bio}
            </Typography>
          </Grid>
          <Grid item xs={12}>
            <Typography variant="subtitle2" color="text.secondary">
              Qualifications
            </Typography>
            <Typography variant="body1" gutterBottom>
              {formData.qualifications}
            </Typography>
          </Grid>
          <Grid item xs={12}>
            <Typography variant="subtitle2" color="text.secondary">
              Experience
            </Typography>
            <Typography variant="body1" gutterBottom>
              {formData.experience}
            </Typography>
          </Grid>
          <Grid item xs={12}>
            <Typography variant="subtitle2" color="text.secondary">
              Subject Expertise
            </Typography>
            <Typography variant="body1" gutterBottom>
              {formData.subject_expertise}
            </Typography>
          </Grid>
          <Grid item xs={12}>
            <Typography variant="subtitle2" color="text.secondary">
              Teaching Philosophy
            </Typography>
            <Typography variant="body1" gutterBottom>
              {formData.teaching_philosophy}
            </Typography>
          </Grid>
          <Grid item xs={12}>
            <Typography variant="subtitle2" color="text.secondary">
              Why Teach
            </Typography>
            <Typography variant="body1" gutterBottom>
              {formData.why_teach}
            </Typography>
          </Grid>
          {formData.portfolio_url && (
            <Grid item xs={12}>
              <Typography variant="subtitle2" color="text.secondary">
                Portfolio URL
              </Typography>
              <Typography variant="body1" gutterBottom>
                {formData.portfolio_url}
              </Typography>
            </Grid>
          )}
        </Grid>
      </Paper>
    </Box>
  );

  const renderSuccess = () => (
    <Box textAlign="center" py={4}>
      <CheckIcon sx={{ fontSize: 80, color: 'success.main', mb: 2 }} />
      <Typography variant="h4" gutterBottom>
        Application Submitted!
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        Thank you for your interest in becoming an instructor on SkillByte. 
        We have received your application and will review it carefully.
      </Typography>
      <Typography variant="body1" color="text.secondary" paragraph>
        You will receive an email notification once your application has been reviewed. 
        This typically takes 3-5 business days.
      </Typography>
      <Button
        variant="contained"
        onClick={() => window.location.href = '/dashboard'}
        sx={{ mt: 2 }}
      >
        Return to Dashboard
      </Button>
    </Box>
  );

  const getStepContent = (step) => {
    switch (step) {
      case 0:
        return renderPersonalInfo();
      case 1:
        return renderProfessionalBackground();
      case 2:
        return renderTeachingExperience();
      case 3:
        return renderReview();
      default:
        return 'Unknown step';
    }
  };

  const isStepValid = (step) => {
    switch (step) {
      case 0:
        return formData.full_name && formData.bio;
      case 1:
        return formData.qualifications && formData.experience && formData.subject_expertise;
      case 2:
        return formData.teaching_philosophy && formData.why_teach;
      case 3:
        return true;
      default:
        return false;
    }
  };

  if (activeStep === steps.length) {
    return (
      <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
        <Card>
          <CardContent>
            {renderSuccess()}
          </CardContent>
        </Card>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* Header */}
      <Box textAlign="center" mb={6}>
        <Typography variant="h3" component="h1" gutterBottom fontWeight="bold">
          Become an Instructor
        </Typography>
        <Typography variant="h6" color="text.secondary" paragraph>
          Share your knowledge and earn money by teaching on SkillByte
        </Typography>
      </Box>

      {/* Benefits Section */}
      <Grid container spacing={3} mb={6}>
        {benefits.map((benefit, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card className="benefit-card" sx={{ height: '100%', textAlign: 'center' }}>
              <CardContent>
                <Box sx={{ color: 'primary.main', fontSize: '3rem', mb: 2 }}>
                  {benefit.icon}
                </Box>
                <Typography variant="h6" gutterBottom fontWeight="bold">
                  {benefit.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {benefit.description}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Application Form */}
      <Card>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h5" gutterBottom fontWeight="bold">
            Instructor Application
          </Typography>
          
          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          {success && (
            <Alert severity="success" sx={{ mb: 3 }}>
              {success}
            </Alert>
          )}

          <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          <Box sx={{ mb: 4 }}>
            {getStepContent(activeStep)}
          </Box>

          <Box display="flex" justifyContent="space-between">
            <Button
              disabled={activeStep === 0}
              onClick={handleBack}
              variant="outlined"
            >
              Back
            </Button>
            
            <Box>
              {activeStep === steps.length - 1 ? (
                <Button
                  variant="contained"
                  onClick={handleSubmit}
                  disabled={loading || !isStepValid(activeStep)}
                  startIcon={<SendIcon />}
                >
                  {loading ? 'Submitting...' : 'Submit Application'}
                </Button>
              ) : (
                <Button
                  variant="contained"
                  onClick={handleNext}
                  disabled={!isStepValid(activeStep)}
                >
                  Next
                </Button>
              )}
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Requirements Section */}
      <Card sx={{ mt: 4 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom fontWeight="bold">
            Application Requirements
          </Typography>
          <List>
            <ListItem>
              <ListItemIcon>
                <PersonIcon color="primary" />
              </ListItemIcon>
              <ListItemText
                primary="Professional Experience"
                secondary="Demonstrate relevant work experience or expertise in your field"
              />
            </ListItem>
            <Divider />
            <ListItem>
              <ListItemIcon>
                <SchoolIcon color="primary" />
              </ListItemIcon>
              <ListItemText
                primary="Educational Background"
                secondary="Provide details about your educational qualifications and certifications"
              />
            </ListItem>
            <Divider />
            <ListItem>
              <ListItemIcon>
                <WorkIcon color="primary" />
              </ListItemIcon>
              <ListItemText
                primary="Teaching Commitment"
                secondary="Show dedication to creating quality educational content for students"
              />
            </ListItem>
          </List>
        </CardContent>
      </Card>
    </Container>
  );
};

export default InstructorApplication;
