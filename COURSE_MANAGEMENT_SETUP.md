# Course Management & Payment System Setup Guide

This guide explains how to set up and use the new course management, enrollment, and payment features in SkillByte.

## 🚀 New Features Added

### 1. Complete Course CRUD Operations
- **Create Course**: Instructors can create new courses with curriculum
- **Read Course**: View course details with full curriculum structure
- **Update Course**: Edit course information and content
- **Delete Course**: Remove courses (with confirmation)

### 2. Advanced Enrollment System
- **Free Courses**: Direct enrollment for free courses
- **Paid Courses**: Payment gateway integration for paid courses
- **Enrollment Tracking**: Track enrollment status and progress
- **Course Progress**: Calculate and display learning progress

### 3. Payment Gateway Integration
- **Demo Payment System**: Secure payment processing simulation
- **Multiple Payment Methods**: Credit/Debit cards (more coming soon)
- **Transaction Management**: Track payments and transaction history
- **Security Features**: Encrypted payment information

### 4. PDF & File Upload System
- **Course Materials**: Upload PDFs, documents, videos
- **Curriculum Organization**: Attach materials to specific lessons
- **File Management**: Track file sizes, types, and download counts
- **Storage Integration**: Supabase Storage for file hosting

### 5. Course Curriculum Management
- **Structured Learning**: Organize courses into sections and lessons
- **Progress Tracking**: Monitor student progress through curriculum
- **Material Organization**: Attach resources to specific lessons
- **Duration Tracking**: Track time spent on each lesson

## 🛠️ Database Setup

### 1. Run the Enhanced Database Schema

Execute the following SQL files in your Supabase SQL Editor:

```sql
-- First, run the original database setup
-- Then run the course management enhancements:
```

Copy and execute the contents of `course_management_enhancements.sql` in your Supabase dashboard.

### 2. Set Up Storage Bucket

1. Go to Supabase Dashboard → Storage
2. Create a new bucket named `course-materials`
3. Set the bucket to public access
4. Configure RLS policies for secure access

### 3. Enable Required Functions

The following database functions are automatically created:
- `get_course_with_curriculum()` - Fetch course with full curriculum
- `calculate_course_progress()` - Calculate student progress
- `process_course_payment()` - Handle payment and enrollment

## 🎯 How to Use the New Features

### For Students

#### 1. Browse and Enroll in Courses
- Navigate to the Student Dashboard
- Browse available courses with filters (category, difficulty, price)
- Click "Enroll Free" for free courses or "Enroll - $XX" for paid courses
- Complete payment process for paid courses

#### 2. Track Learning Progress
- View enrolled courses in "My Courses" tab
- See progress bars for each course
- Access course materials and lessons
- Submit reviews and ratings

#### 3. Payment Process
- Select a paid course and click "Enroll"
- Fill in payment information (demo mode)
- Complete purchase and get instant access
- View payment history in profile

### For Instructors

#### 1. Create and Manage Courses
- Go to Instructor Dashboard → Course Management
- Click "Create New Course" to start
- Fill in course details (title, description, price, category)
- Add curriculum sections and lessons
- Upload course materials (PDFs, videos, documents)

#### 2. Course Curriculum Structure
```
Course
├── Section 1: Introduction
│   ├── Lesson 1.1: Welcome
│   ├── Lesson 1.2: Overview
│   └── Materials: PDF guides, videos
├── Section 2: Core Concepts
│   ├── Lesson 2.1: Fundamentals
│   ├── Lesson 2.2: Advanced Topics
│   └── Materials: Assignments, resources
└── Section 3: Practical Application
    ├── Lesson 3.1: Hands-on Project
    └── Materials: Project files, templates
```

#### 3. Upload Course Materials
- Click "Upload" on any course card
- Select file type (PDF, Video, Document, Presentation)
- Add description and metadata
- Files are stored securely in Supabase Storage

#### 4. Monitor Student Progress
- View enrollment statistics
- Track student progress through curriculum
- Receive feedback and reviews
- Analyze course performance

### For Admins

#### 1. Course Approval Workflow
- Review submitted courses in Admin Dashboard
- Approve or reject course submissions
- Manage course categories and tags
- Monitor platform-wide course quality

#### 2. Payment and Revenue Tracking
- View all payment transactions
- Track platform revenue
- Monitor enrollment trends
- Generate financial reports

## 🔧 Technical Implementation

### Frontend Components

#### 1. CourseManagement.js
- Complete CRUD interface for courses
- Curriculum management with drag-and-drop
- File upload with progress tracking
- Material organization and preview

#### 2. PaymentGateway.js
- Secure payment form with validation
- Multiple payment method support
- Transaction processing simulation
- Success/failure handling

#### 3. Enhanced Student Dashboard
- Course browsing with advanced filters
- Enrollment management
- Progress tracking visualization
- Payment integration

### Backend API Endpoints

#### Course Management
```
GET    /api/courses              - List all courses
GET    /api/courses/:id          - Get course details
POST   /api/courses              - Create new course
PUT    /api/courses/:id          - Update course
DELETE /api/courses/:id          - Delete course
```

#### Curriculum Management
```
POST   /api/courses/:id/curriculum           - Add curriculum section
POST   /api/courses/curriculum/:id/lessons   - Add lesson to section
POST   /api/courses/:id/materials            - Upload course material
```

#### Enrollment & Payments
```
POST   /api/courses/:id/enroll    - Enroll in free course
POST   /api/courses/:id/purchase  - Purchase and enroll in paid course
GET    /api/courses/user/:id/enrolled - Get user's enrolled courses
GET    /api/courses/:id/progress/:user_id - Get course progress
```

### Database Schema

#### New Tables
- `course_curriculum` - Course sections/modules
- `course_lessons` - Individual lessons within sections
- `payments` - Payment transaction records
- `course_progress` - Student progress tracking
- `course_categories` - Course categorization

#### Enhanced Tables
- `course_materials` - Extended with curriculum/lesson references
- `courses` - Added pricing and approval workflow
- `enrollments` - Enhanced with status tracking

## 🔐 Security Features

### Payment Security
- No real payment processing (demo mode)
- Encrypted form data transmission
- Secure transaction ID generation
- PCI DSS compliance ready structure

### File Upload Security
- File type validation
- Size limit enforcement
- Secure storage in Supabase
- Access control via RLS policies

### Data Protection
- Row Level Security (RLS) on all tables
- User-specific data access
- Admin-only sensitive operations
- Encrypted sensitive information

## 🚀 Deployment Notes

### Environment Variables
Ensure these are set in your `.env` files:

#### Backend (.env)
```
SUPABASE_URL=your_supabase_url
SUPABASE_KEY=your_service_role_key
ADMIN_EMAILS=vivekganwal2004@gmail.com,skillbytesystemspvtltd@gmail.com
```

#### Frontend (.env.local)
```
REACT_APP_SUPABASE_URL=your_supabase_url
REACT_APP_SUPABASE_ANON_KEY=your_anon_key
REACT_APP_ADMIN_EMAILS=vivekganwal2004@gmail.com,skillbytesystemspvtltd@gmail.com
```

### Storage Configuration
1. Create `course-materials` bucket in Supabase Storage
2. Set appropriate RLS policies
3. Configure CORS for file uploads

### Production Considerations
- Replace demo payment gateway with real payment processor (Stripe, PayPal)
- Implement proper file upload limits and validation
- Add comprehensive error logging
- Set up monitoring and analytics
- Configure CDN for file delivery

## 🎉 Success! Your Platform is Ready

Your SkillByte platform now includes:
- ✅ Complete course management system
- ✅ Advanced enrollment workflow
- ✅ Payment gateway integration
- ✅ File upload and material management
- ✅ Progress tracking and analytics
- ✅ Professional UI/UX design

Students can now browse, purchase, and learn from courses while instructors can create comprehensive learning experiences with rich multimedia content.

## 🆘 Troubleshooting

### Common Issues

1. **Payment Gateway Not Working**
   - Check environment variables
   - Verify Supabase functions are deployed
   - Ensure RLS policies allow payment operations

2. **File Upload Failures**
   - Verify Storage bucket exists and is public
   - Check file size limits
   - Ensure proper CORS configuration

3. **Course Creation Issues**
   - Verify user has instructor role
   - Check required fields are filled
   - Ensure database functions are available

4. **Enrollment Problems**
   - Check user authentication
   - Verify course exists and is approved
   - Ensure enrollment table has proper RLS policies

For additional support, check the console logs and Supabase dashboard for detailed error messages.
