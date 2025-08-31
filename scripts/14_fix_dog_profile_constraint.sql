-- Fix the single dog profile constraint to allow user-specific dog profiles
-- Remove the constraint that prevents multiple dog profiles

-- Drop the existing trigger and function that enforces single dog profile
DROP TRIGGER IF EXISTS single_dog_profile_trigger ON dog_profile;
DROP FUNCTION IF EXISTS ensure_single_dog_profile();

-- Update RLS policies to be user-specific instead of global
DROP POLICY IF EXISTS "Anyone can view dog profile" ON dog_profile;
DROP POLICY IF EXISTS "Authenticated users can update dog profile" ON dog_profile;
DROP POLICY IF EXISTS "Authenticated users can insert dog profile" ON dog_profile;

-- Create new user-specific RLS policies
CREATE POLICY "Users can view their own dog profile" ON dog_profile
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own dog profile" ON dog_profile
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own dog profile" ON dog_profile
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Create a function to automatically create dog profiles for new users
CREATE OR REPLACE FUNCTION create_user_dog_profile()
RETURNS TRIGGER AS $$
BEGIN
  -- Create a default dog profile for new users
  INSERT INTO dog_profile (user_id, name, profile_picture_url)
  VALUES (NEW.user_id, 'My Dog', null)
  ON CONFLICT (user_id) DO NOTHING;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically create dog profiles when user profiles are created
DROP TRIGGER IF EXISTS create_dog_profile_trigger ON user_profiles;
CREATE TRIGGER create_dog_profile_trigger
  AFTER INSERT ON user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION create_user_dog_profile();

-- Add unique constraint to ensure one dog profile per user
ALTER TABLE dog_profile DROP CONSTRAINT IF EXISTS unique_user_dog_profile;
ALTER TABLE dog_profile ADD CONSTRAINT unique_user_dog_profile UNIQUE (user_id);
