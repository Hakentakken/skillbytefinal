-- Storage Policies for course-materials bucket
-- Run these in Supabase Dashboard > Storage > course-materials > Policies

-- Policy 1: Allow authenticated users to upload files
CREATE POLICY "Authenticated users can upload course materials" ON storage.objects
FOR INSERT WITH CHECK (
    bucket_id = 'course-materials' 
    AND auth.role() = 'authenticated'
);

-- Policy 2: Allow public read access to course materials
CREATE POLICY "Public read access to course materials" ON storage.objects
FOR SELECT USING (bucket_id = 'course-materials');

-- Policy 3: Allow instructors to update their own course materials
CREATE POLICY "Instructors can update their course materials" ON storage.objects
FOR UPDATE USING (
    bucket_id = 'course-materials' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Policy 4: Allow instructors to delete their own course materials
CREATE POLICY "Instructors can delete their course materials" ON storage.objects
FOR DELETE USING (
    bucket_id = 'course-materials' 
    AND auth.uid()::text = (storage.foldername(name))[1]
);
