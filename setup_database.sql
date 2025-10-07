-- SkillByte Course Management Database Setup
-- Run this script in your Supabase SQL Editor

-- First, ensure you have the basic tables from database_enhancements.sql
-- Then run this script to add course management features

-- Create course curriculum table
CREATE TABLE IF NOT EXISTS course_curriculum (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    order_index INTEGER NOT NULL DEFAULT 0,
    duration_minutes INTEGER DEFAULT 0,
    is_free_preview BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create course lessons table
CREATE TABLE IF NOT EXISTS course_lessons (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    curriculum_id UUID REFERENCES course_curriculum(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    content TEXT,
    video_url TEXT,
    order_index INTEGER NOT NULL DEFAULT 0,
    duration_minutes INTEGER DEFAULT 0,
    is_completed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enhance course_materials table
ALTER TABLE course_materials 
ADD COLUMN IF NOT EXISTS curriculum_id UUID REFERENCES course_curriculum(id) ON DELETE CASCADE,
ADD COLUMN IF NOT EXISTS lesson_id UUID REFERENCES course_lessons(id) ON DELETE CASCADE,
ADD COLUMN IF NOT EXISTS file_size BIGINT DEFAULT 0,
ADD COLUMN IF NOT EXISTS mime_type VARCHAR(100),
ADD COLUMN IF NOT EXISTS download_count INTEGER DEFAULT 0;

-- Create payments table
CREATE TABLE IF NOT EXISTS payments (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id),
    course_id UUID REFERENCES courses(id),
    amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    payment_method VARCHAR(50),
    payment_status VARCHAR(50) DEFAULT 'pending' CHECK (payment_status IN ('pending', 'completed', 'failed', 'refunded')),
    transaction_id VARCHAR(255),
    payment_gateway VARCHAR(50) DEFAULT 'stripe',
    gateway_response JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create course progress table
CREATE TABLE IF NOT EXISTS course_progress (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id),
    course_id UUID REFERENCES courses(id),
    lesson_id UUID REFERENCES course_lessons(id),
    progress_percentage DECIMAL(5,2) DEFAULT 0,
    completed_at TIMESTAMP WITH TIME ZONE,
    time_spent_minutes INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, course_id, lesson_id)
);

-- Create course categories table
CREATE TABLE IF NOT EXISTS course_categories (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    icon VARCHAR(50),
    color VARCHAR(7) DEFAULT '#667eea',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default categories
INSERT INTO course_categories (name, description, icon, color) VALUES
('Web Development', 'Frontend and backend web development courses', 'code', '#667eea'),
('Data Science', 'Data analysis, machine learning, and AI courses', 'analytics', '#2e7d32'),
('Mobile Development', 'iOS and Android app development', 'phone_android', '#ed6c02'),
('Design', 'UI/UX design and graphic design courses', 'palette', '#9c27b0'),
('Business', 'Business strategy, marketing, and entrepreneurship', 'business', '#d32f2f'),
('Photography', 'Photography techniques and photo editing', 'camera_alt', '#795548'),
('Music', 'Music theory, instruments, and production', 'music_note', '#ff5722'),
('Language', 'Foreign language learning courses', 'translate', '#607d8b')
ON CONFLICT (name) DO NOTHING;

-- Enable RLS for new tables
ALTER TABLE course_curriculum ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_categories ENABLE ROW LEVEL SECURITY;

-- RLS Policies for course_curriculum
CREATE POLICY "Anyone can view curriculum for published courses" ON course_curriculum
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM courses 
            WHERE id = course_curriculum.course_id AND is_approved = true
        )
    );

CREATE POLICY "Instructors can manage their course curriculum" ON course_curriculum
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM courses 
            WHERE id = course_curriculum.course_id AND created_by = auth.uid()
        ) OR
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role IN ('admin', 'moderator')
        )
    );

-- RLS Policies for course_lessons
CREATE POLICY "Enrolled users can view lessons" ON course_lessons
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM course_curriculum cc
            JOIN courses c ON cc.course_id = c.id
            JOIN enrollments e ON e.course_id = c.id
            WHERE cc.id = course_lessons.curriculum_id 
            AND e.user_id = auth.uid() 
            AND e.status = 'active'
        ) OR
        EXISTS (
            SELECT 1 FROM course_curriculum cc
            JOIN courses c ON cc.course_id = c.id
            WHERE cc.id = course_lessons.curriculum_id 
            AND c.created_by = auth.uid()
        ) OR
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role IN ('admin', 'moderator')
        )
    );

CREATE POLICY "Instructors can manage their course lessons" ON course_lessons
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM course_curriculum cc
            JOIN courses c ON cc.course_id = c.id
            WHERE cc.id = course_lessons.curriculum_id 
            AND c.created_by = auth.uid()
        ) OR
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role IN ('admin', 'moderator')
        )
    );

-- RLS Policies for payments
CREATE POLICY "Users can view their own payments" ON payments
    FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can create their own payments" ON payments
    FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins can view all payments" ON payments
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role IN ('admin', 'moderator')
        )
    );

-- RLS Policies for course_progress
CREATE POLICY "Users can manage their own progress" ON course_progress
    FOR ALL USING (user_id = auth.uid());

CREATE POLICY "Instructors can view progress for their courses" ON course_progress
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM courses 
            WHERE id = course_progress.course_id AND created_by = auth.uid()
        ) OR
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role IN ('admin', 'moderator')
        )
    );

-- RLS Policies for course_categories
CREATE POLICY "Anyone can view active categories" ON course_categories
    FOR SELECT USING (is_active = true);

CREATE POLICY "Admins can manage categories" ON course_categories
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM profiles 
            WHERE id = auth.uid() AND role IN ('admin', 'moderator')
        )
    );

-- Function to process payment and enroll user
CREATE OR REPLACE FUNCTION process_course_payment(
    user_uuid UUID,
    course_uuid UUID,
    payment_amount DECIMAL,
    payment_method_param VARCHAR,
    transaction_id_param VARCHAR
)
RETURNS JSON AS $$
DECLARE
    payment_id UUID;
    enrollment_id UUID;
    result JSON;
BEGIN
    -- Create payment record
    INSERT INTO payments (user_id, course_id, amount, payment_method, payment_status, transaction_id)
    VALUES (user_uuid, course_uuid, payment_amount, payment_method_param, 'completed', transaction_id_param)
    RETURNING id INTO payment_id;
    
    -- Create enrollment
    INSERT INTO enrollments (user_id, course_id, status)
    VALUES (user_uuid, course_uuid, 'active')
    ON CONFLICT (user_id, course_id) DO UPDATE SET status = 'active'
    RETURNING id INTO enrollment_id;
    
    -- Update course enrollment count
    UPDATE courses 
    SET enrollment_count = enrollment_count + 1 
    WHERE id = course_uuid;
    
    SELECT json_build_object(
        'success', true,
        'payment_id', payment_id,
        'enrollment_id', enrollment_id,
        'message', 'Payment processed and enrollment completed successfully'
    ) INTO result;
    
    RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to calculate course progress
CREATE OR REPLACE FUNCTION calculate_course_progress(user_uuid UUID, course_uuid UUID)
RETURNS DECIMAL AS $$
DECLARE
    total_lessons INTEGER;
    completed_lessons INTEGER;
    progress_percentage DECIMAL;
BEGIN
    -- Count total lessons in the course
    SELECT COUNT(*) INTO total_lessons
    FROM course_lessons cl
    JOIN course_curriculum cc ON cl.curriculum_id = cc.id
    WHERE cc.course_id = course_uuid;
    
    -- Count completed lessons by user
    SELECT COUNT(*) INTO completed_lessons
    FROM course_progress cp
    JOIN course_lessons cl ON cp.lesson_id = cl.id
    JOIN course_curriculum cc ON cl.curriculum_id = cc.id
    WHERE cp.user_id = user_uuid 
    AND cc.course_id = course_uuid 
    AND cp.completed_at IS NOT NULL;
    
    -- Calculate percentage
    IF total_lessons > 0 THEN
        progress_percentage := (completed_lessons::DECIMAL / total_lessons::DECIMAL) * 100;
    ELSE
        progress_percentage := 0;
    END IF;
    
    RETURN ROUND(progress_percentage, 2);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get course with full curriculum
CREATE OR REPLACE FUNCTION get_course_with_curriculum(course_uuid UUID)
RETURNS JSON AS $$
DECLARE
    result JSON;
BEGIN
    SELECT json_build_object(
        'course', row_to_json(c.*),
        'curriculum', COALESCE(
            (SELECT json_agg(
                json_build_object(
                    'id', cc.id,
                    'title', cc.title,
                    'description', cc.description,
                    'order_index', cc.order_index,
                    'duration_minutes', cc.duration_minutes,
                    'is_free_preview', cc.is_free_preview,
                    'lessons', COALESCE(
                        (SELECT json_agg(
                            json_build_object(
                                'id', cl.id,
                                'title', cl.title,
                                'content', cl.content,
                                'video_url', cl.video_url,
                                'order_index', cl.order_index,
                                'duration_minutes', cl.duration_minutes
                            ) ORDER BY cl.order_index
                        ) FROM course_lessons cl WHERE cl.curriculum_id = cc.id),
                        '[]'::json
                    ),
                    'materials', COALESCE(
                        (SELECT json_agg(
                            json_build_object(
                                'id', cm.id,
                                'name', cm.name,
                                'type', cm.type,
                                'url', cm.url,
                                'file_size', cm.file_size,
                                'mime_type', cm.mime_type
                            )
                        ) FROM course_materials cm WHERE cm.curriculum_id = cc.id),
                        '[]'::json
                    )
                ) ORDER BY cc.order_index
            ) FROM course_curriculum cc WHERE cc.course_id = course_uuid),
            '[]'::json
        )
    ) INTO result
    FROM courses c
    WHERE c.id = course_uuid;
    
    RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to increment enrollment count
CREATE OR REPLACE FUNCTION increment_enrollment_count(course_uuid UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE courses 
    SET enrollment_count = COALESCE(enrollment_count, 0) + 1 
    WHERE id = course_uuid;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create updated_at trigger function if it doesn't exist
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at timestamps
DROP TRIGGER IF EXISTS update_course_curriculum_updated_at ON course_curriculum;
CREATE TRIGGER update_course_curriculum_updated_at
    BEFORE UPDATE ON course_curriculum
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_course_lessons_updated_at ON course_lessons;
CREATE TRIGGER update_course_lessons_updated_at
    BEFORE UPDATE ON course_lessons
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_payments_updated_at ON payments;
CREATE TRIGGER update_payments_updated_at
    BEFORE UPDATE ON payments
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_course_progress_updated_at ON course_progress;
CREATE TRIGGER update_course_progress_updated_at
    BEFORE UPDATE ON course_progress
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Grant permissions
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated;

-- Success message
SELECT 'Course Management Database Setup Complete! 🎉' as status;
