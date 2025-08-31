-- Create dog-images storage bucket for dog photos
-- Creating storage bucket and RLS policies for dog photo uploads

-- Create the dog-images bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('dog-images', 'dog-images', true)
ON CONFLICT (id) DO NOTHING;

-- Enable RLS on the bucket
UPDATE storage.buckets 
SET public = true 
WHERE id = 'dog-images';

-- Create RLS policies for the dog-images bucket
-- Allow authenticated users to insert (upload) images
CREATE POLICY "Allow authenticated users to upload dog images"
ON storage.objects FOR INSERT 
TO authenticated
WITH CHECK (bucket_id = 'dog-images');

-- Allow authenticated users to select (view) images
CREATE POLICY "Allow authenticated users to view dog images"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'dog-images');

-- Allow authenticated users to update images
CREATE POLICY "Allow authenticated users to update dog images"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'dog-images');

-- Allow authenticated users to delete images
CREATE POLICY "Allow authenticated users to delete dog images"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'dog-images');

-- Update the dog_profile table to ensure it has the image_url column
-- (This should already exist based on the schema, but ensuring it's there)
ALTER TABLE dog_profile 
ADD COLUMN IF NOT EXISTS image_url text;

-- Update existing records to use profile_picture_url if image_url is null
UPDATE dog_profile 
SET image_url = profile_picture_url 
WHERE image_url IS NULL AND profile_picture_url IS NOT NULL;
