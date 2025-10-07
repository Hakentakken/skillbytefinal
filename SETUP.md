# SkillByte Setup Instructions

## Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a `.env` file in the backend directory with your Supabase credentials:
   ```
   SUPABASE_URL=your_supabase_project_url_here
   SUPABASE_ANON_KEY=your_supabase_anon_key_here
   PORT=5000
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Start the backend server:
   ```bash
   npm start
   ```

## Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the frontend development server:
   ```bash
   npm start
   ```

## Supabase Setup

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Settings > API to get your project URL and anon key
3. Add these credentials to your backend `.env` file
4. Enable email authentication in Supabase Auth settings

## Features

- **Landing Page**: Beautiful, responsive landing page with feature highlights
- **Authentication**: Complete login/signup flow with Supabase
- **Course-Based Learning**: Structured courses with PDF study materials
- **Student Dashboard**: Browse and access course materials
- **Admin Panel**: Create courses and upload PDF materials
- **Responsive Design**: Works on desktop, tablet, and mobile devices

## API Endpoints

- `POST /auth/signup` - User registration
- `POST /auth/login` - User login
- `GET /` - Server health check

## How It Works

### For Students:
1. **Sign Up/Login**: Create an account or sign in
2. **Browse Courses**: View available courses on the dashboard
3. **Access Materials**: Click on a course to view and download PDFs
4. **Study**: Download and study the materials at your own pace

### For Admin (You):
1. **Access Admin Panel**: Go to `/admin` after logging in
2. **Create Courses**: Add new courses with titles and descriptions
3. **Upload PDFs**: Upload PDF study materials for each course
4. **Manage Content**: View and organize your course materials

## Tech Stack

- **Backend**: Node.js, Express, Supabase
- **Frontend**: React, React Router, Axios
- **Styling**: Custom CSS with modern design patterns
- **Authentication**: Supabase Auth
- **File Storage**: Local file system (ready for cloud storage integration)
