-- Create GPS points table for storing location data
CREATE TABLE IF NOT EXISTS gps_points (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  activity_id UUID REFERENCES activities(id) ON DELETE CASCADE NOT NULL,
  latitude DECIMAL(10, 8) NOT NULL,
  longitude DECIMAL(11, 8) NOT NULL,
  altitude DECIMAL(8, 2), -- in meters
  accuracy DECIMAL(8, 2), -- in meters
  speed DECIMAL(8, 2), -- in m/s
  heading DECIMAL(5, 2), -- in degrees
  timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_gps_points_activity_id ON gps_points(activity_id);
CREATE INDEX IF NOT EXISTS idx_gps_points_timestamp ON gps_points(timestamp);

-- Enable Row Level Security
ALTER TABLE gps_points ENABLE ROW LEVEL SECURITY;

-- Create policy to allow users to only see GPS points for their own activities
CREATE POLICY "Users can view GPS points for their own activities" ON gps_points
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM activities 
      WHERE activities.id = gps_points.activity_id 
      AND activities.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert GPS points for their own activities" ON gps_points
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM activities 
      WHERE activities.id = gps_points.activity_id 
      AND activities.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update GPS points for their own activities" ON gps_points
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM activities 
      WHERE activities.id = gps_points.activity_id 
      AND activities.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete GPS points for their own activities" ON gps_points
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM activities 
      WHERE activities.id = gps_points.activity_id 
      AND activities.user_id = auth.uid()
    )
  );
