# SkillByte - Professional Educational Platform

A comprehensive, modern educational platform built with React, Node.js, and Supabase. Features advanced role-based access control, professional dashboards, course management, instructor tools, and admin analytics.

## 🚀 Features

### 🎓 Student Features (Enhanced Dashboard)
- **Advanced Course Browser**: Search, filter by category, price, rating, difficulty
- **Progress Tracking**: Visual progress bars and completion statistics
- **Course Reviews**: 5-star rating system with written feedback
- **Bookmarking System**: Save courses for later viewing
- **Assignment Management**: Track upcoming deadlines and submissions
- **Announcements**: Platform-wide and course-specific notifications
- **Instructor Application**: Apply to become an instructor with multi-step form

### 👨‍🏫 Instructor Features (Complete Dashboard)
- **Course Creation**: Professional course builder with rich content support
- **Student Management**: Track enrollments, progress, and engagement
- **Revenue Analytics**: Detailed earnings and financial insights
- **Assignment Tools**: Create and manage course assignments
- **Material Upload**: Support for videos, PDFs, and documents
- **Performance Metrics**: Course ratings, completion rates, and feedback

### 🛡️ Admin Features (Professional Dashboard)
- **Platform Analytics**: Comprehensive statistics and growth metrics
- **User Management**: Advanced user directory with role assignment
- **Course Approval**: Review and approve instructor-submitted courses
- **Instructor Applications**: Process and approve instructor applications
- **Content Moderation**: Handle reported content and maintain quality
- **System Reports**: Generate and export detailed platform reports

### 🔐 Authentication & Authorization
- **Multi-Role System**: Student, Instructor, Admin, Moderator roles
- **Dynamic Routing**: Automatic redirection based on user roles
- **Protected Routes**: Secure access to role-specific areas
- **Application Workflow**: Structured instructor application process

### 🎨 Modern UI/UX
- **Material-UI Integration**: Professional component library
- **Responsive Design**: Mobile-first approach with beautiful animations
- **Gradient Themes**: Modern color schemes and visual effects
- **Interactive Elements**: Smooth transitions and hover effects
- **Accessibility**: WCAG compliant design patterns

### 🗄️ Enhanced Database
- **Advanced Schema**: 12+ tables with comprehensive relationships
- **Real-time Functions**: Automated calculations and updates
- **Analytics Support**: Built-in metrics and reporting capabilities
- **Content Management**: Reviews, assignments, announcements, reports

## 🏗️ Architecture

### Frontend (React)
- **React 19** with functional components and hooks
- **React Router** for client-side routing
- **Context API** for state management
- **Supabase Client** for real-time database operations
- **CSS Modules** for component styling

### Backend (Node.js)
- **Express.js** server with RESTful API
- **Supabase Integration** for database operations
- **JWT Authentication** with Supabase Auth
- **Role-based Middleware** for admin access control

### Database (Supabase)
- **PostgreSQL** with Row Level Security
- **Real-time Subscriptions** for live updates
- **Built-in Authentication** with email/password
- **Automatic API Generation** from schema

## 📁 Project Structure

```
skillbyte/
├── frontend/                 # React frontend application
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   │   ├── AdminPanel.js
│   │   │   ├── StudentDashboard.js
│   │   │   ├── Login.js
│   │   │   ├── Signup.js
│   │   │   └── ...
│   │   ├── contexts/        # React Context providers
│   │   │   └── AuthContext.js
│   │   ├── lib/            # Utility libraries
│   │   │   └── supabase.js
│   │   └── App.js          # Main application component
│   ├── package.json
│   └── env.example         # Environment variables template
├── backend/                 # Node.js backend API
│   ├── src/
│   │   ├── config/         # Configuration files
│   │   │   ├── supabase.js
│   │   │   └── adminConfig.js
│   │   ├── controllers/    # Request handlers
│   │   ├── middleware/     # Custom middleware
│   │   └── routes/         # API routes
│   ├── package.json
│   └── env.example         # Environment variables template
├── database_setup.sql      # Database schema and policies
├── DEPLOYMENT.md          # Deployment instructions
└── README.md              # This file
```

## 🛠️ Setup Instructions

### Prerequisites
- Node.js 18+ and npm
- Supabase account and project
- Git

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd skillbyte
```

### 2. Set Up Supabase
1. Create a new project at [supabase.com](https://supabase.com)
2. Go to SQL Editor and run the contents of `database_setup.sql`
3. Note your project URL and anon key from Settings > API

### 3. Configure Environment Variables

#### Frontend
```bash
cd frontend
cp env.example .env.local
```

Edit `.env.local`:
```bash
REACT_APP_SUPABASE_URL=your_supabase_project_url
REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key
REACT_APP_ADMIN_EMAILS=admin@skillbyte.com,superadmin@skillbyte.com
```

#### Backend
```bash
cd backend
cp env.example .env
```

Edit `.env`:
```bash
SUPABASE_URL=your_supabase_project_url
SUPABASE_KEY=your_supabase_service_role_key
ADMIN_EMAILS=admin@skillbyte.com,superadmin@skillbyte.com
PORT=5000
NODE_ENV=development
```

### 4. Install Dependencies
```bash
# Frontend
cd frontend
npm install

# Backend
cd ../backend
npm install
```

### 5. Run the Application
```bash
# Start backend (from backend directory)
npm start

# Start frontend (from frontend directory, new terminal)
npm start
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend: http://localhost:5000

## 🔐 Authentication & Authorization

### How Role Checking Works

The system supports two methods for admin access:

1. **Database Role**: Users with `role='admin'` in the profiles table
2. **Email-Based**: Users with emails listed in `ADMIN_EMAILS` environment variable

#### Role Checking Flow:
1. User signs in with Supabase Auth
2. System fetches user profile from `profiles` table
3. Checks if `role='admin'` in database
4. If not admin, checks if email is in `ADMIN_EMAILS`
5. If email matches, automatically promotes user to admin
6. User gets appropriate access based on role

#### Extending the System:
- Add new roles in the database schema
- Update RLS policies for new roles
- Modify role checking logic in `AuthContext.js`
- Add role-specific UI components

### Security Features

- **Row Level Security (RLS)**: Database-level access control
- **JWT Tokens**: Secure session management
- **Protected Routes**: Component-level access control
- **Environment Variables**: Secure configuration management

## 🎨 UI Components

### Student Dashboard
- Course browsing and enrollment
- Personal course management
- Responsive grid layout
- Real-time updates

### Admin Panel
- Tabbed interface (Courses, Users, Analytics)
- Course CRUD operations
- User role management
- Modal forms for data entry

### Authentication
- Clean, modern login/signup forms
- Form validation and error handling
- Loading states and user feedback

## 🚀 Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed deployment instructions for:
- **Vercel** (Frontend)
- **Render** (Backend)
- **Full-stack deployment**

## 🔧 Development

### Adding New Features

1. **Database Changes**: Update `database_setup.sql` and run in Supabase
2. **Backend API**: Add routes in `backend/src/routes/`
3. **Frontend Components**: Create components in `frontend/src/components/`
4. **State Management**: Use React Context for global state
5. **Styling**: Follow existing CSS patterns and responsive design

### Code Style Guidelines

- Use functional components with hooks
- Implement proper error handling
- Add loading states for async operations
- Follow responsive design principles
- Use semantic HTML and accessibility best practices

## 📊 Database Schema

### Tables
- **profiles**: User information and roles
- **courses**: Course details and metadata
- **enrollments**: User-course relationships
- **course_materials**: Course content and resources

### Key Features
- **Automatic Timestamps**: Created/updated timestamps
- **Foreign Key Constraints**: Data integrity
- **RLS Policies**: Security at database level
- **Triggers**: Automatic profile creation on signup

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
1. Check the documentation
2. Review the deployment guide
3. Open an issue on GitHub
4. Contact the development team

## 🔮 Future Enhancements

- **Payment Integration**: Stripe/PayPal for paid courses
- **Video Streaming**: Integrated video player for course content
- **Progress Tracking**: Detailed learning progress and analytics
- **Discussion Forums**: Course-specific discussion boards
- **Mobile App**: React Native mobile application
- **Advanced Analytics**: Detailed platform insights and reporting
- **Multi-language Support**: Internationalization
- **Course Certificates**: Automated certificate generation

---

Built with ❤️ using React, Node.js, and Supabase
