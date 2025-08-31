-- Ensure only one dog profile can exist
-- Add RLS policies for dog profile management

-- Enable RLS on dog_profile table
ALTER TABLE dog_profile ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can read the dog profile (since it's shared)
CREATE POLICY "Anyone can view dog profile" ON dog_profile
  FOR SELECT USING (true);

-- Policy: Any authenticated user can update the dog profile
CREATE POLICY "Authenticated users can update dog profile" ON dog_profile
  FOR UPDATE USING (auth.role() = 'authenticated');

-- Policy: Any authenticated user can insert the first dog profile
CREATE POLICY "Authenticated users can insert dog profile" ON dog_profile
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Create a function to ensure only one dog profile exists
CREATE OR REPLACE FUNCTION ensure_single_dog_profile()
RETURNS TRIGGER AS $$
BEGIN
  -- Check if a profile already exists when inserting
  IF TG_OP = 'INSERT' THEN
    IF EXISTS (SELECT 1 FROM dog_profile) THEN
      RAISE EXCEPTION 'Only one dog profile is allowed';
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to enforce single profile constraint
DROP TRIGGER IF EXISTS single_dog_profile_trigger ON dog_profile;
CREATE TRIGGER single_dog_profile_trigger
  BEFORE INSERT ON dog_profile
  FOR EACH ROW
  EXECUTE FUNCTION ensure_single_dog_profile();

-- Insert default dog profile if none exists
INSERT INTO dog_profile (name, profile_picture_url)
SELECT 'Buddy', null
WHERE NOT EXISTS (SELECT 1 FROM dog_profile);
