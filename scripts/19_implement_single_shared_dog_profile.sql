-- Remove user-specific dog profiles and create single shared dog profile system
-- This ensures only one dog_profile row exists that all users can access

-- First, drop the problematic constraint and trigger
DROP TRIGGER IF EXISTS single_dog_profile_trigger ON dog_profile;
DROP FUNCTION IF EXISTS check_single_dog_profile();

-- Remove user_id column from dog_profile to make it truly shared
ALTER TABLE dog_profile DROP COLUMN IF EXISTS user_id;

-- Ensure we have exactly one dog profile row
DELETE FROM dog_profile WHERE id != (SELECT id FROM dog_profile LIMIT 1);

-- Create constraint to ensure only one row can exist
CREATE OR REPLACE FUNCTION ensure_single_dog_profile()
RETURNS TRIGGER AS $$
BEGIN
  -- If inserting and a row already exists, prevent the insert
  IF TG_OP = 'INSERT' AND EXISTS (SELECT 1 FROM dog_profile) THEN
    RAISE EXCEPTION 'Only one dog profile is allowed';
  END IF;
  
  -- If deleting the last row, prevent the delete
  IF TG_OP = 'DELETE' AND (SELECT COUNT(*) FROM dog_profile) <= 1 THEN
    RAISE EXCEPTION 'Cannot delete the only dog profile';
  END IF;
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Create trigger to enforce single row constraint
CREATE TRIGGER ensure_single_dog_profile_trigger
  BEFORE INSERT OR DELETE ON dog_profile
  FOR EACH ROW
  EXECUTE FUNCTION ensure_single_dog_profile();

-- Update RLS policies for shared access
DROP POLICY IF EXISTS "Users can view their dog profile" ON dog_profile;
DROP POLICY IF EXISTS "Users can update their dog profile" ON dog_profile;
DROP POLICY IF EXISTS "Allow all users to view/edit the dog" ON dog_profile;

-- Allow all authenticated users to view and edit the shared dog profile
CREATE POLICY "All users can access shared dog profile"
  ON dog_profile FOR ALL
  USING (auth.role() = 'authenticated');

-- Ensure we have a default dog profile if none exists
INSERT INTO dog_profile (name, image_url)
SELECT 'Your Dog''s Name', NULL
WHERE NOT EXISTS (SELECT 1 FROM dog_profile);

-- Clean up any orphaned dog_users table if it exists
DROP TABLE IF EXISTS dog_users;
