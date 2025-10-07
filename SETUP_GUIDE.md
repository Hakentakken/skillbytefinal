# SkillByte Setup Guide

## 🚀 Quick Start

This guide will help you set up the enhanced SkillByte educational platform with all the new features.

## 📋 Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Supabase account
- Git

## 🛠️ Installation Steps

### 1. Clone and Install Dependencies

```bash
# Clone the repository
git clone <your-repo-url>
cd skilbyte

# Install frontend dependencies
cd frontend
npm install

# Install backend dependencies
cd ../backend
npm install
```

### 2. Database Setup

#### Create Supabase Project
1. Go to [Supabase](https://supabase.com)
2. Create a new project
3. Note your project URL and anon key

#### Run Database Scripts
1. Go to your Supabase dashboard
2. Navigate to SQL Editor
3. Run the following scripts in order:

```sql
-- 1. First run the main database setup
-- Copy and paste the entire content of database_setup.sql

-- 2. Then run the enhancements
-- Copy and paste the entire content of database_enhancements.sql
```

### 3. Environment Configuration

#### Frontend Environment
Create `frontend/.env.local`:

```env
REACT_APP_SUPABASE_URL=your_supabase_project_url
REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key
REACT_APP_ADMIN_EMAILS=admin@skillbyte.com,superadmin@skillbyte.com
```

#### Backend Environment
Create `backend/.env`:

```env
SUPABASE_URL=your_supabase_project_url
SUPABASE_KEY=your_supabase_service_role_key
ADMIN_EMAILS=admin@skillbyte.com,superadmin@skillbyte.com
PORT=5000
NODE_ENV=development
```

### 4. Grant Admin Access

To make yourself an admin:

1. **Sign up** through the application first
2. **Get your User ID** from Supabase Dashboard → Authentication → Users
3. **Run this SQL** in Supabase SQL Editor:

```sql
-- Replace 'YOUR_USER_ID_HERE' with your actual user ID
UPDATE profiles 
SET role = 'admin' 
WHERE id = 'YOUR_USER_ID_HERE';
```

### 5. Start the Application

```bash
# Terminal 1 - Backend
cd backend
npm start

# Terminal 2 - Frontend
cd frontend
npm start
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend: http://localhost:5000

## 🎯 Features Overview

### Student Dashboard (`/student`)
- Course browsing with advanced filters
- Enrollment and progress tracking
- Assignment management
- Announcements and notifications
- Course reviews and ratings
- Instructor application form

### Instructor Dashboard (`/instructor`)
- Course creation and management
- Student enrollment tracking
- Revenue and analytics
- Assignment creation
- Material upload
- Student feedback

### Admin Dashboard (`/admin`)
- Platform analytics and statistics
- User management and role assignment
- Course approval workflow
- Instructor application review
- Content moderation
- System reports

## 🔐 User Roles and Access

### Student (Default)
- Browse and enroll in courses
- Track learning progress
- Submit assignments
- Leave course reviews
- Apply to become instructor

### Instructor
- Create and manage courses
- Upload course materials
- Create assignments
- View student progress
- Earn revenue from courses

### Admin
- Manage all users and roles
- Approve courses and instructors
- Monitor platform analytics
- Handle content moderation
- Generate reports

### Moderator
- Content moderation
- Handle user reports
- Assist with platform management

## 🎨 UI/UX Features

### Modern Design
- Material-UI components
- Gradient color schemes
- Smooth animations
- Responsive design
- Professional styling

### Interactive Elements
- Real-time search and filtering
- Dynamic progress tracking
- Hover effects and transitions
- Loading states
- Success/error notifications

### Mobile Responsive
- Mobile-first design
- Touch-friendly interface
- Optimized navigation
- Adaptive layouts

## 📊 Database Schema

### Core Tables
- `profiles` - User information and roles
- `courses` - Course data with ratings and stats
- `enrollments` - Student course enrollments
- `course_materials` - Course content files
- `course_reviews` - Student feedback and ratings

### New Tables
- `instructor_applications` - Instructor application process
- `announcements` - Platform communications
- `assignments` - Course assignments
- `assignment_submissions` - Student submissions
- `content_reports` - Content moderation
- `user_activity_logs` - User behavior tracking
- `system_metrics` - Platform analytics

## 🔧 Configuration Options

### Admin Emails
Add admin emails to environment variables to automatically grant admin access:

```env
ADMIN_EMAILS=admin1@example.com,admin2@example.com
```

### Course Categories
Default categories include:
- Web Development
- Data Science
- Mobile Development
- Design
- Business

Add more in the database or through admin interface.

### Difficulty Levels
- Beginner
- Intermediate
- Advanced

## 🚀 Deployment

### Frontend (Vercel/Netlify)
1. Build the project: `npm run build`
2. Deploy the `build` folder
3. Set environment variables in deployment platform

### Backend (Render/Heroku)
1. Push to Git repository
2. Connect to deployment platform
3. Set environment variables
4. Deploy

### Database (Supabase)
- Already hosted and managed
- Automatic backups
- Real-time capabilities
- Row Level Security enabled

## 🔍 Troubleshooting

### Common Issues

#### Authentication Not Working
- Check Supabase URL and keys
- Verify environment variables
- Check browser console for errors

#### Admin Access Denied
- Verify user role in database
- Check admin email configuration
- Ensure user is authenticated

#### Database Errors
- Verify all SQL scripts ran successfully
- Check Row Level Security policies
- Ensure proper permissions

#### Styling Issues
- Clear browser cache
- Check Material-UI installation
- Verify CSS imports

### Debug Mode
Enable debug logging:

```env
NODE_ENV=development
REACT_APP_DEBUG=true
```

## 📞 Support

### Getting Help
1. Check the troubleshooting section
2. Review browser console errors
3. Check Supabase logs
4. Verify environment configuration

### Development Tips
- Use React Developer Tools
- Monitor network requests
- Check Supabase real-time logs
- Test with different user roles

## 🔄 Updates and Maintenance

### Regular Tasks
- Monitor user feedback
- Update course categories
- Review instructor applications
- Check platform analytics
- Update dependencies

### Security
- Regular security audits
- Update authentication tokens
- Monitor user activity
- Backup database regularly

## 📈 Analytics and Monitoring

### Built-in Analytics
- User registration trends
- Course enrollment statistics
- Revenue tracking
- Platform engagement metrics

### External Tools
- Google Analytics (optional)
- Error monitoring (Sentry)
- Performance monitoring
- User behavior tracking

This setup guide should help you get the enhanced SkillByte platform running with all the professional features implemented.
