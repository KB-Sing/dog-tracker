-- Create storage bucket for dog profile images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'dog-profiles',
  'dog-profiles', 
  true,
  5242880, -- 5MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
);

-- Enable RLS on the bucket
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Policy to allow authenticated users to upload images to dog-profiles bucket
CREATE POLICY "Allow authenticated users to upload dog profile images" ON storage.objects
FOR INSERT 
TO authenticated
WITH CHECK (bucket_id = 'dog-profiles');

-- Policy to allow everyone to view dog profile images (since it's a shared dog)
CREATE POLICY "Allow public access to dog profile images" ON storage.objects
FOR SELECT 
TO public
USING (bucket_id = 'dog-profiles');

-- Policy to allow authenticated users to update dog profile images
CREATE POLICY "Allow authenticated users to update dog profile images" ON storage.objects
FOR UPDATE 
TO authenticated
USING (bucket_id = 'dog-profiles');

-- Policy to allow authenticated users to delete dog profile images
CREATE POLICY "Allow authenticated users to delete dog profile images" ON storage.objects
FOR DELETE 
TO authenticated
USING (bucket_id = 'dog-profiles');
