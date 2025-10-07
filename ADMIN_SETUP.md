# Admin Panel Setup Guide

## 🎯 **Admin System Overview**

Your SkillByte platform now has a comprehensive admin system with:

- **Restricted Access**: Only specific user IDs can access admin panel
- **Course Management**: Create, edit, and manage courses
- **Material Upload**: Upload PDFs and other course materials
- **User Tracking**: View all registered users and their enrollments
- **Analytics Dashboard**: Track course statistics and user activity

## 🚀 **Setup Instructions**

### 1. Database Setup

1. **Go to your Supabase Dashboard**
2. **Navigate to SQL Editor**
3. **Run the database setup script** (`database_setup.sql`):
   ```sql
   -- Copy and paste the entire content of database_setup.sql
   ```

### 2. Grant Admin Access

To make yourself an admin:

1. **Get your User ID**:
   - Go to Supabase Dashboard → Authentication → Users
   - Find your user account and copy the UUID

2. **Add yourself as admin**:
   ```sql
   INSERT INTO admin_users (user_id, granted_by, is_active)
   VALUES ('YOUR_USER_ID_HERE', 'YOUR_USER_ID_HERE', true);
   ```

### 3. Start the Servers

```bash
# Backend (Terminal 1)
cd backend
npm start

# Frontend (Terminal 2)
cd frontend
npm start
```

## 🎛️ **Admin Panel Features**

### Dashboard Tab
- **Statistics**: Total courses, users, enrollments
- **Recent Activity**: Latest course creations, user registrations, enrollments
- **Quick Overview**: Platform health and activity

### Courses Tab
- **Create Courses**: Add new courses with title, description, price, category
- **Upload Materials**: Upload PDFs and documents for each course
- **Course Management**: Edit, delete, and organize courses
- **Enrollment Tracking**: See how many students enrolled in each course

### Users Tab
- **User List**: View all registered users
- **Enrollment Data**: See which courses each user has enrolled in
- **User Status**: Track active users and their activity
- **User Management**: View user details and activity

## 🔐 **Admin Access Control**

### How It Works
- **Database-Based**: Admin status is stored in `admin_users` table
- **Secure**: Only authenticated users with admin privileges can access
- **Flexible**: Easy to add/remove admin users

### Adding More Admins
```sql
INSERT INTO admin_users (user_id, granted_by, is_active)
VALUES ('NEW_USER_ID', 'YOUR_USER_ID', true);
```

### Removing Admin Access
```sql
UPDATE admin_users 
SET is_active = false 
WHERE user_id = 'USER_ID_TO_REMOVE';
```

## 📊 **Database Schema**

### Tables Created
- **courses**: Store course information
- **course_materials**: Store uploaded materials (PDFs, etc.)
- **enrollments**: Track user course enrollments
- **users**: Extended user profiles
- **admin_users**: Admin access control

### Security Features
- **Row Level Security (RLS)**: Enabled on all tables
- **Policies**: Proper access control for different user types
- **Triggers**: Automatic user profile creation and timestamp updates

## 🎨 **Admin Panel Design**

### Features
- **Modern UI**: Clean, professional interface
- **Responsive**: Works on desktop, tablet, and mobile
- **Tabbed Interface**: Easy navigation between sections
- **Real-time Data**: Live statistics and user information
- **File Upload**: Drag-and-drop material upload

### Color Scheme
- **Primary**: Blue (#1976D2)
- **Background**: Light gray (#f8fafc)
- **Cards**: White with subtle shadows
- **Accents**: Green for success, red for danger

## 🔧 **API Endpoints**

### Admin Routes (Protected)
- `GET /admin/stats` - Dashboard statistics
- `GET /admin/courses` - All courses with enrollment data
- `POST /admin/courses` - Create new course
- `PUT /admin/courses/:id` - Update course
- `DELETE /admin/courses/:id` - Delete course
- `POST /admin/courses/:id/materials` - Upload course material
- `GET /admin/courses/:id/enrollments` - Course enrollments
- `GET /admin/users` - All users with enrollment data

## 🚨 **Important Notes**

1. **First Setup**: You need to manually add yourself as admin in the database
2. **File Storage**: Currently simulated - integrate with cloud storage for production
3. **Authentication**: Uses Supabase JWT tokens for secure access
4. **Permissions**: All admin routes require valid admin status

## 🎯 **Next Steps**

1. **Set up database** using the SQL script
2. **Add yourself as admin** using the SQL command
3. **Test admin panel** by logging in and accessing `/admin`
4. **Create your first course** and upload materials
5. **Invite users** to test the enrollment system

Your admin system is now ready! You have full control over your educational platform with professional course management capabilities. 🎓✨




