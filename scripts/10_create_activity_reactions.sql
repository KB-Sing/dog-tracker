-- Create activity_reactions table for kudos and favorites
create table activity_reactions (
  id uuid primary key default gen_random_uuid(),
  activity_id uuid references activities on delete cascade,
  user_id uuid references auth.users on delete cascade,
  type text check (type in ('kudos', 'favorite')),
  created_at timestamptz default now(),
  unique (activity_id, user_id, type)
);

-- Enable RLS
alter table activity_reactions enable row level security;

-- Create policies
create policy "Users can view all reactions"
  on activity_reactions for select using (true);

create policy "Users can manage their own reactions"
  on activity_reactions for all using (auth.uid() = user_id);

-- Create indexes for better performance
create index idx_activity_reactions_activity_id on activity_reactions(activity_id);
create index idx_activity_reactions_user_id on activity_reactions(user_id);
create index idx_activity_reactions_type on activity_reactions(type);
