-- Add dog_users join table to link users to the shared dog profile
create table if not exists dog_users (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users,
  dog_id uuid references dog_profile(id),
  created_at timestamptz default now(),
  unique (user_id, dog_id)
);

-- Enable RLS on dog_users table
alter table dog_users enable row level security;

-- Policy: Users can only manage their own links to dogs
create policy "Users can link themselves to dog"
  on dog_users for all using (auth.uid() = user_id);

-- Remove user_id column from dog_profile since users are now linked via dog_users table
-- Remove user_id column to make dog_profile truly shared
alter table dog_profile drop column if exists user_id;

-- Update RLS policy for dog_profile to allow all authenticated users
drop policy if exists "Users can view their own dog profile" on dog_profile;
drop policy if exists "Users can edit their own dog profile" on dog_profile;
drop policy if exists "Allow all users to view/edit the dog" on dog_profile;

create policy "All authenticated users can access shared dog"
  on dog_profile for all using (auth.role() = 'authenticated');
