-- Fix the single_dog_profile constraint that's blocking user profile creation
-- This script removes the problematic constraint and allows proper user profile management

-- Drop the trigger that's causing issues
DROP TRIGGER IF EXISTS single_dog_profile_trigger ON dog_profile;

-- Drop the function that enforces single profile
DROP FUNCTION IF EXISTS ensure_single_dog_profile();

-- Remove the constraint name if it exists as a table constraint
ALTER TABLE dog_profile DROP CONSTRAINT IF EXISTS single_dog_profile;

-- Ensure user_profiles table exists and has proper structure
CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text,
  avatar_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id)
);

-- Enable RLS on user_profiles
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- Create policies for user_profiles
DROP POLICY IF EXISTS "Users can manage their own profile" ON user_profiles;
CREATE POLICY "Users can manage their own profile" ON user_profiles
  FOR ALL USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can view all profiles" ON user_profiles;
CREATE POLICY "Users can view all profiles" ON user_profiles
  FOR SELECT USING (true);

-- Ensure dog_profile table has user_id column for user-specific profiles
ALTER TABLE dog_profile ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;

-- Update RLS policies for dog_profile to be user-specific
DROP POLICY IF EXISTS "Anyone can view dog profile" ON dog_profile;
DROP POLICY IF EXISTS "Authenticated users can update dog profile" ON dog_profile;
DROP POLICY IF EXISTS "Authenticated users can insert dog profile" ON dog_profile;

-- New user-specific dog profile policies
CREATE POLICY "Users can view their own dog profile" ON dog_profile
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their own dog profile" ON dog_profile
  FOR ALL USING (auth.uid() = user_id);

-- Create a function to automatically create user profiles
CREATE OR REPLACE FUNCTION create_user_profile()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO user_profiles (user_id, display_name, created_at, updated_at)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, 'New User'),
    now(),
    now()
  )
  ON CONFLICT (user_id) DO NOTHING;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to auto-create user profiles on user signup
DROP TRIGGER IF EXISTS create_user_profile_trigger ON auth.users;
CREATE TRIGGER create_user_profile_trigger
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION create_user_profile();
