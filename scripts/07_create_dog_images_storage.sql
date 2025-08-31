-- Create the dog-images storage bucket with proper RLS policies
-- This script must be run to enable image uploads for the dog profile

-- Create the storage bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'dog-images',
  'dog-images',
  true,
  5242880, -- 5MB limit
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO NOTHING;

-- Enable RLS on the storage.objects table (if not already enabled)
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist to avoid conflicts
DROP POLICY IF EXISTS "Allow authenticated users to upload dog images" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to view dog images" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to update dog images" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated users to delete dog images" ON storage.objects;
DROP POLICY IF EXISTS "Allow public access to view dog images" ON storage.objects;

-- Policy: Allow authenticated users to upload images to dog-images bucket
CREATE POLICY "Allow authenticated users to upload dog images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'dog-images');

-- Policy: Allow authenticated users to view images in dog-images bucket
CREATE POLICY "Allow authenticated users to view dog images"
ON storage.objects
FOR SELECT
TO authenticated
USING (bucket_id = 'dog-images');

-- Policy: Allow authenticated users to update images in dog-images bucket
CREATE POLICY "Allow authenticated users to update dog images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'dog-images')
WITH CHECK (bucket_id = 'dog-images');

-- Policy: Allow authenticated users to delete images in dog-images bucket
CREATE POLICY "Allow authenticated users to delete dog images"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'dog-images');

-- Policy: Allow public access to view images (since bucket is public)
CREATE POLICY "Allow public access to view dog images"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'dog-images');
