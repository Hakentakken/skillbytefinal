#!/bin/bash

# SkillByte Database Setup Script
# Run this script to set up your database in the correct order

echo "🚀 Starting SkillByte Database Setup..."

# Check if supabase CLI is installed
if ! command -v supabase &> /dev/null; then
    echo "❌ Supabase CLI not found. Please install it or use the dashboard method."
    echo "Install with: npm install -g supabase"
    exit 1
fi

# Check if we're in a Supabase project
if [ ! -f "supabase/config.toml" ]; then
    echo "❌ Not in a Supabase project directory. Please run 'supabase init' first."
    exit 1
fi

echo "📋 Running database scripts in correct order..."

echo "1️⃣ Setting up basic database structure..."
supabase db reset --db-url "https://ftaejyoklluodrdxbrmg.supabase.co" < database_setup.sql
if [ $? -eq 0 ]; then
    echo "✅ Basic database setup completed"
else
    echo "❌ Basic database setup failed"
    exit 1
fi

echo "2️⃣ Adding enhanced features..."
supabase db reset --db-url "https://ftaejyoklluodrdxbrmg.supabase.co" < database_enhancements.sql
if [ $? -eq 0 ]; then
    echo "✅ Enhanced features added"
else
    echo "❌ Enhanced features setup failed"
    exit 1
fi

echo "3️⃣ Adding course management features..."
supabase db reset --db-url "https://ftaejyoklluodrdxbrmg.supabase.co" < setup_database.sql
if [ $? -eq 0 ]; then
    echo "✅ Course management features added"
else
    echo "❌ Course management setup failed"
    exit 1
fi

echo "🎉 Database setup completed successfully!"
echo ""
echo "Next steps:"
echo "1. Create storage bucket for course materials"
echo "2. Set up RLS policies"
echo "3. Test the application"
