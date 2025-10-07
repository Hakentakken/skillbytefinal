# SkillByte Deployment Guide

This guide covers deploying the SkillByte education platform to both Render and Vercel.

## Prerequisites

1. **Supabase Project**: Set up a Supabase project and get your credentials
2. **GitHub Repository**: Push your code to a GitHub repository
3. **Domain (Optional)**: Have a custom domain ready if desired

## Supabase Setup

### 1. Create Supabase Project
1. Go to [supabase.com](https://supabase.com) and create a new project
2. Note down your project URL and anon key from Settings > API

### 2. Database Setup
1. Go to the SQL Editor in your Supabase dashboard
2. Copy and paste the contents of `database_setup.sql` into the editor
3. Run the SQL script to create all tables, policies, and functions

### 3. Authentication Setup
1. Go to Authentication > Settings in your Supabase dashboard
2. Configure your site URL (e.g., `https://your-app.vercel.app` for Vercel or `https://your-app.onrender.com` for Render)
3. Add redirect URLs for your authentication flows

## Frontend Deployment (Vercel)

### 1. Connect to Vercel
1. Go to [vercel.com](https://vercel.com) and sign in with GitHub
2. Click "New Project" and import your repository
3. Select the `frontend` folder as the root directory

### 2. Environment Variables
Add the following environment variables in Vercel:

```
REACT_APP_SUPABASE_URL=your_supabase_project_url
REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key
REACT_APP_ADMIN_EMAILS=admin@skillbyte.com,superadmin@skillbyte.com
```

### 3. Build Settings
- **Framework Preset**: Create React App
- **Build Command**: `npm run build`
- **Output Directory**: `build`
- **Install Command**: `npm install`

### 4. Deploy
1. Click "Deploy" and wait for the build to complete
2. Your app will be available at `https://your-app.vercel.app`

## Backend Deployment (Render)

### 1. Connect to Render
1. Go to [render.com](https://render.com) and sign in with GitHub
2. Click "New" > "Web Service"
3. Connect your repository

### 2. Service Configuration
- **Name**: `skillbyte-backend`
- **Environment**: `Node`
- **Build Command**: `cd backend && npm install`
- **Start Command**: `cd backend && npm start`
- **Root Directory**: `backend`

### 3. Environment Variables
Add the following environment variables in Render:

```
SUPABASE_URL=your_supabase_project_url
SUPABASE_KEY=your_supabase_service_role_key
ADMIN_EMAILS=admin@skillbyte.com,superadmin@skillbyte.com
PORT=5000
NODE_ENV=production
```

### 4. Deploy
1. Click "Create Web Service"
2. Wait for the deployment to complete
3. Your API will be available at `https://your-app.onrender.com`

## Full-Stack Deployment (Render)

### 1. Create Web Service
1. Go to [render.com](https://render.com) and create a new Web Service
2. Connect your GitHub repository

### 2. Service Configuration
- **Name**: `skillbyte-fullstack`
- **Environment**: `Node`
- **Build Command**: `npm install && cd frontend && npm install && npm run build`
- **Start Command**: `npm start`
- **Root Directory**: `/` (root of repository)

### 3. Environment Variables
Add all environment variables for both frontend and backend:

```
# Frontend
REACT_APP_SUPABASE_URL=your_supabase_project_url
REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key
REACT_APP_ADMIN_EMAILS=admin@skillbyte.com,superadmin@skillbyte.com

# Backend
SUPABASE_URL=your_supabase_project_url
SUPABASE_KEY=your_supabase_service_role_key
ADMIN_EMAILS=admin@skillbyte.com,superadmin@skillbyte.com
PORT=5000
NODE_ENV=production
```

### 4. Update Package.json
Add these scripts to your root `package.json`:

```json
{
  "scripts": {
    "start": "cd backend && npm start",
    "build": "cd frontend && npm run build",
    "install:all": "npm install && cd frontend && npm install && cd ../backend && npm install"
  }
}
```

## Environment Variables Reference

### Frontend (.env.local)
```bash
REACT_APP_SUPABASE_URL=https://your-project.supabase.co
REACT_APP_SUPABASE_ANON_KEY=your_anon_key
REACT_APP_ADMIN_EMAILS=admin@skillbyte.com,superadmin@skillbyte.com
```

### Backend (.env)
```bash
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=your_service_role_key
ADMIN_EMAILS=admin@skillbyte.com,superadmin@skillbyte.com
PORT=5000
NODE_ENV=production
```

## Post-Deployment Setup

### 1. Update Supabase Settings
1. Go to your Supabase project settings
2. Update the site URL to your deployed frontend URL
3. Add your backend URL to allowed origins if using CORS

### 2. Test Authentication
1. Visit your deployed frontend
2. Try signing up with a new account
3. Check if the user appears in your Supabase Auth dashboard

### 3. Set Up Admin Users
1. Sign up with an email listed in `ADMIN_EMAILS`
2. The user should automatically get admin privileges
3. Alternatively, manually update the user's role in the Supabase dashboard

## Troubleshooting

### Common Issues

1. **CORS Errors**: Make sure your Supabase project allows your frontend domain
2. **Environment Variables**: Double-check all environment variables are set correctly
3. **Build Failures**: Ensure all dependencies are properly installed
4. **Authentication Issues**: Verify Supabase project settings and redirect URLs

### Debugging

1. Check browser console for frontend errors
2. Check Render/Vercel logs for backend errors
3. Verify Supabase logs in the dashboard
4. Test API endpoints directly using tools like Postman

## Security Considerations

1. **Never commit `.env` files** to version control
2. **Use service role key** only on the backend
3. **Use anon key** only on the frontend
4. **Enable RLS** on all Supabase tables
5. **Regularly rotate** your API keys
6. **Monitor** your Supabase usage and costs

## Scaling Considerations

1. **Database**: Supabase automatically scales, but monitor usage
2. **CDN**: Vercel provides global CDN for frontend assets
3. **Caching**: Consider implementing Redis for session caching
4. **Monitoring**: Set up error tracking with services like Sentry

## Cost Optimization

1. **Supabase**: Monitor database usage and API calls
2. **Vercel**: Free tier includes 100GB bandwidth
3. **Render**: Free tier includes 750 hours/month
4. **Optimize images**: Use WebP format and proper sizing

## Support

For deployment issues:
1. Check the official documentation for [Vercel](https://vercel.com/docs) and [Render](https://render.com/docs)
2. Review [Supabase documentation](https://supabase.com/docs)
3. Check the project's GitHub issues
4. Contact support through the respective platforms
