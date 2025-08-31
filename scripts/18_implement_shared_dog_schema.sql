-- Implement shared dog profile with user join table
-- This fixes the constraint violations by using proper relational design

-- Create the join table for users connected to the shared dog
CREATE TABLE IF NOT EXISTS dog_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users,
  dog_id uuid REFERENCES dog_profile(id),
  created_at timestamptz DEFAULT now(),
  UNIQUE (user_id, dog_id)
);

-- Remove the user_id column from dog_profile since it's now shared
ALTER TABLE dog_profile DROP COLUMN IF EXISTS user_id;

-- Enable RLS on the join table
ALTER TABLE dog_users ENABLE ROW LEVEL SECURITY;

-- Policy: Users can link themselves to a dog
CREATE POLICY "Users can link to a dog"
  ON dog_users FOR ALL USING (auth.uid() = user_id);

-- Update dog_profile RLS to allow all authenticated users to view/edit
DROP POLICY IF EXISTS "Allow users to manage their own dog profile" ON dog_profile;
CREATE POLICY "Allow all users to view/edit the shared dog"
  ON dog_profile FOR ALL USING (auth.uid() IS NOT NULL);

-- Connect existing users to the existing dog profile
INSERT INTO dog_users (user_id, dog_id)
SELECT DISTINCT u.id, d.id
FROM auth.users u
CROSS JOIN dog_profile d
ON CONFLICT (user_id, dog_id) DO NOTHING;

-- Remove the problematic constraint and trigger that was causing errors
DROP TRIGGER IF EXISTS single_dog_profile_trigger ON dog_profile;
DROP FUNCTION IF EXISTS prevent_multiple_dog_profiles();

COMMENT ON TABLE dog_users IS 'Join table connecting users to the shared dog profile';
COMMENT ON TABLE dog_profile IS 'Single shared dog profile that all users can access';
