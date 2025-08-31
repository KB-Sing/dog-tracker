-- Remove the problematic single_dog_profile constraint and trigger
-- This constraint is preventing user profile creation

-- Drop the trigger that enforces single dog profile
DROP TRIGGER IF EXISTS single_dog_profile_trigger ON dog_profile;

-- Drop the function that was used by the trigger
DROP FUNCTION IF EXISTS prevent_multiple_dog_profiles();

-- Add user_id column to dog_profile if it doesn't exist
ALTER TABLE dog_profile 
ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id);

-- Update RLS policies for dog_profile to be user-specific
DROP POLICY IF EXISTS "Allow all users to access/edit dog profile" ON dog_profile;

CREATE POLICY "Users can manage their own dog profile"
ON dog_profile FOR ALL
USING (auth.uid() = user_id);

-- Ensure existing dog profile has a user_id (assign to first user if needed)
UPDATE dog_profile 
SET user_id = (SELECT id FROM auth.users LIMIT 1)
WHERE user_id IS NULL;
