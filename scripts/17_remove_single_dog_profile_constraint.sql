-- Remove the problematic single_dog_profile constraint that causes errors
-- even though operations succeed

-- Drop the constraint that prevents multiple dog profiles
ALTER TABLE dog_profile DROP CONSTRAINT IF EXISTS single_dog_profile;

-- Drop the trigger function that enforces single dog profile
DROP FUNCTION IF EXISTS prevent_multiple_dog_profiles() CASCADE;

-- Drop the trigger itself
DROP TRIGGER IF EXISTS single_dog_profile_trigger ON dog_profile;

-- Ensure RLS is enabled for dog_profile table
ALTER TABLE dog_profile ENABLE ROW LEVEL SECURITY;

-- Create policy to allow users to manage their own dog profiles
DROP POLICY IF EXISTS "Users can manage their own dog profile" ON dog_profile;
CREATE POLICY "Users can manage their own dog profile" ON dog_profile
  FOR ALL USING (auth.uid() = user_id);

-- Create policy to allow users to view all dog profiles (for shared viewing)
DROP POLICY IF EXISTS "Users can view all dog profiles" ON dog_profile;
CREATE POLICY "Users can view all dog profiles" ON dog_profile
  FOR SELECT USING (true);

-- Update any existing dog profiles to have proper user_id associations
-- This ensures existing data works with the new user-specific model
UPDATE dog_profile 
SET user_id = (
  SELECT id FROM auth.users 
  WHERE email = 'karinbarryap@gmail.com' 
  LIMIT 1
)
WHERE user_id IS NULL AND name = 'Artie';
