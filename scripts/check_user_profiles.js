const { createClient } = require('@supabase/supabase-js')
const path = require('path')
require('dotenv').config({ path: path.join(__dirname, '..', '.env.local') })

async function checkUserProfiles() {
  // Check if Supabase is configured
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseKey) {
    console.log('❌ Supabase not configured. Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY environment variables.')
    console.log('\nTo check user profiles, you need to:')
    console.log('1. Set up your Supabase project')
    console.log('2. Add environment variables to .env.local:')
    console.log('   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url')
    console.log('   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key')
    return
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseKey)
    
    console.log('🔍 Checking for existing user profiles...\n')
    
    // Query user_profiles table
    const { data: profiles, error } = await supabase
      .from('user_profiles')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('❌ Error querying user profiles:', error.message)
      return
    }

    if (profiles && profiles.length > 0) {
      console.log(`✅ Found ${profiles.length} user profile(s):\n`)
      
      profiles.forEach((profile, index) => {
        console.log(`${index + 1}. User ID: ${profile.user_id}`)
        console.log(`   Display Name: ${profile.display_name}`)
        console.log(`   Created: ${new Date(profile.created_at).toLocaleString()}`)
        console.log(`   Updated: ${new Date(profile.updated_at).toLocaleString()}`)
        console.log('')
      })
    } else {
      console.log('ℹ️  No user profiles found in the database.')
      console.log('\nThis could mean:')
      console.log('- No users have signed up yet')
      console.log('- The user_profiles table hasn\'t been created')
      console.log('- The database connection isn\'t working')
    }

    // Also check auth.users table if accessible
    console.log('🔍 Checking auth.users table...\n')
    
    const { data: authUsers, error: authError } = await supabase.auth.admin.listUsers()
    
    if (authError) {
      console.log('ℹ️  Cannot access auth.users (requires service role key)')
      console.log('   This is normal for client-side access')
    } else if (authUsers && authUsers.users.length > 0) {
      console.log(`✅ Found ${authUsers.users.length} auth user(s):\n`)
      
      authUsers.users.forEach((user, index) => {
        console.log(`${index + 1}. User ID: ${user.id}`)
        console.log(`   Email: ${user.email}`)
        console.log(`   Created: ${new Date(user.created_at).toLocaleString()}`)
        console.log(`   Last Sign In: ${user.last_sign_in_at ? new Date(user.last_sign_in_at).toLocaleString() : 'Never'}`)
        console.log('')
      })
    }

    // Check for dog profiles
    console.log('🔍 Checking for dog profiles...\n')
    
    const { data: dogProfiles, error: dogError } = await supabase
      .from('dog_profiles')
      .select('*')
      .order('created_at', { ascending: false })

    if (dogError) {
      console.error('❌ Error querying dog profiles:', dogError.message)
    } else if (dogProfiles && dogProfiles.length > 0) {
      console.log(`✅ Found ${dogProfiles.length} dog profile(s):\n`)
      
      dogProfiles.forEach((dog, index) => {
        console.log(`${index + 1}. Dog ID: ${dog.id}`)
        console.log(`   Name: ${dog.name}`)
        console.log(`   Breed: ${dog.breed || 'Not specified'}`)
        console.log(`   Owner ID: ${dog.owner_id}`)
        console.log(`   Created: ${new Date(dog.created_at).toLocaleString()}`)
        console.log('')
      })
    } else {
      console.log('ℹ️  No dog profiles found in the database.')
    }

    // Check for activities
    console.log('🔍 Checking for activities...\n')
    
    const { data: activities, error: activityError } = await supabase
      .from('activities')
      .select('*')
      .order('created_at', { ascending: false })

    if (activityError) {
      console.error('❌ Error querying activities:', activityError.message)
    } else if (activities && activities.length > 0) {
      console.log(`✅ Found ${activities.length} activity(ies):\n`)
      
      activities.forEach((activity, index) => {
        console.log(`${index + 1}. Activity ID: ${activity.id}`)
        console.log(`   Type: ${activity.activity_type}`)
        console.log(`   User ID: ${activity.user_id}`)
        console.log(`   Dog ID: ${activity.dog_id || 'Not specified'}`)
        console.log(`   Created: ${new Date(activity.created_at).toLocaleString()}`)
        console.log('')
      })
    } else {
      console.log('ℹ️  No activities found in the database.')
    }

  } catch (error) {
    console.error('❌ Unexpected error:', error.message)
  }
}

// Run the check
checkUserProfiles()
