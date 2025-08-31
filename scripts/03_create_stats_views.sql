-- Create views for weekly and monthly statistics aggregation
-- Weekly stats view (current week and previous weeks)
CREATE OR REPLACE VIEW weekly_stats AS
SELECT 
  user_id,
  DATE_TRUNC('week', start_time) as week_start,
  COUNT(*) as total_activities,
  COALESCE(SUM(total_distance), 0) as total_distance_km,
  COALESCE(SUM(duration), 0) as total_duration_seconds,
  COUNT(CASE WHEN activity_type = 'walk' THEN 1 END) as walks,
  COUNT(CASE WHEN activity_type = 'run' THEN 1 END) as runs,
  -- replaced hikes with off-leash and play counts
  COUNT(CASE WHEN activity_type = 'off-leash' THEN 1 END) as off_leash,
  COUNT(CASE WHEN activity_type = 'play' THEN 1 END) as play
FROM activities 
WHERE status = 'completed' 
  AND start_time IS NOT NULL 
  AND end_time IS NOT NULL
GROUP BY user_id, DATE_TRUNC('week', start_time)
ORDER BY week_start DESC;

-- Monthly stats view (current month and previous months)
CREATE OR REPLACE VIEW monthly_stats AS
SELECT 
  user_id,
  DATE_TRUNC('month', start_time) as month_start,
  COUNT(*) as total_activities,
  COALESCE(SUM(total_distance), 0) as total_distance_km,
  COALESCE(SUM(duration), 0) as total_duration_seconds,
  COUNT(CASE WHEN activity_type = 'walk' THEN 1 END) as walks,
  COUNT(CASE WHEN activity_type = 'run' THEN 1 END) as runs,
  -- replaced hikes with off-leash and play counts
  COUNT(CASE WHEN activity_type = 'off-leash' THEN 1 END) as off_leash,
  COUNT(CASE WHEN activity_type = 'play' THEN 1 END) as play
FROM activities 
WHERE status = 'completed' 
  AND start_time IS NOT NULL 
  AND end_time IS NOT NULL
GROUP BY user_id, DATE_TRUNC('month', start_time)
ORDER BY month_start DESC;
