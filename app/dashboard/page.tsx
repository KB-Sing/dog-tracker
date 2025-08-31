"use client"
import { GPSTracker } from "@/components/gps-tracker"
import type React from "react"

import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { useEffect, useState } from "react"

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null)
  const [userProfile, setUserProfile] = useState<any>(null)
  const [dogProfile, setDogProfile] = useState<any>(null)
  const [recentActivities, setRecentActivities] = useState<any[]>([])
  const [currentDayStats, setCurrentDayStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [userProfileLoading, setUserProfileLoading] = useState(true)

  useEffect(() => {
    async function loadDashboardData() {
      try {
        const supabase = createClient()

        if (!supabase) {
          console.error("[v0] Supabase client not available")
          setLoading(false)
          setUserProfileLoading(false)
          return
        }

        // Get current user
        const {
          data: { user: currentUser },
          error: userError,
        } = await supabase.auth.getUser()

        console.log("[v0] Dashboard user check:", { user: currentUser, error: userError })
        setUser(currentUser)

        if (currentUser && !userError) {
          setUserProfileLoading(true)

          let { data: userProfileData, error: profileError } = await supabase
            .from("user_profiles")
            .select("*")
            .eq("user_id", currentUser.id)
            .maybeSingle()

          if (!userProfileData && !profileError) {
            console.log("[v0] Creating new user profile for:", currentUser.id)
            try {
              const { data: newProfile, error: createError } = await supabase
                .from("user_profiles")
                .insert({
                  user_id: currentUser.id,
                  display_name: currentUser.email?.split("@")[0] || "New User",
                  created_at: new Date().toISOString(),
                  updated_at: new Date().toISOString(),
                })
                .select()
                .single()

              if (createError) {
                console.error("[v0] Error creating user profile:", createError.message)
                userProfileData = {
                  user_id: currentUser.id,
                  display_name: currentUser.email?.split("@")[0] || "New User",
                  created_at: new Date().toISOString(),
                  updated_at: new Date().toISOString(),
                }
              } else {
                userProfileData = newProfile
                console.log("[v0] Created new user profile:", userProfileData)
              }
            } catch (error) {
              console.error("[v0] User profile creation failed:", error)
              userProfileData = {
                user_id: currentUser.id,
                display_name: currentUser.email?.split("@")[0] || "New User",
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
              }
            }
          } else if (profileError) {
            console.error("[v0] Error fetching user profile:", profileError.message)
          } else {
            console.log("[v0] Found existing user profile:", userProfileData)
          }

          setUserProfile(userProfileData)
          setUserProfileLoading(false)
          console.log("[v0] Dashboard userProfile state set to:", userProfileData)

          let dogProfileData = null
          try {
            // First, try to get the existing shared dog profile
            const { data: existingDog, error } = await supabase.from("dog_profile").select("*").limit(1).maybeSingle()

            if (!existingDog && !error) {
              // No dog profile exists, create the single shared one
              console.log("[v0] No dog profile found, creating shared dog profile")
              const { data: newDog, error: createError } = await supabase
                .from("dog_profile")
                .insert({ name: "Your Dog's Name", image_url: null })
                .select()
                .single()

              if (createError) {
                console.error("[v0] Error creating shared dog profile:", createError.message)
                // Use fallback data if creation fails
                dogProfileData = { name: "Your Dog's Name", image_url: null }
              } else {
                dogProfileData = newDog
                console.log("[v0] Created shared dog profile:", dogProfileData)
              }
            } else if (error) {
              console.error("[v0] Error fetching dog profile:", error.message)
              // Use fallback data if fetch fails
              dogProfileData = { name: "Your Dog's Name", image_url: null }
            } else {
              // Found existing shared dog profile
              dogProfileData = existingDog
              console.log("[v0] Found existing shared dog profile:", dogProfileData)
            }
          } catch (error) {
            console.error("[v0] Dog profile operation failed:", error)
            // Final fallback
            dogProfileData = { name: "Your Dog's Name", image_url: null }
          }

          console.log("[v0] Dashboard fetched dog profile:", dogProfileData)
          setDogProfile(dogProfileData)

          if (dogProfileData && dogProfileData.id) {
            try {
              console.log("[v0] Linking user to shared dog:", { userId: currentUser.id, dogId: dogProfileData.id })

              const { error: linkError } = await supabase
                .from("dog_users")
                .upsert({ user_id: currentUser.id, dog_id: dogProfileData.id }, { onConflict: "user_id,dog_id" })

              if (linkError) {
                console.error("[v0] Error linking user to dog:", linkError.message)
              } else {
                console.log("[v0] Successfully linked user to shared dog")
              }
            } catch (error) {
              console.error("[v0] User linking failed:", error)
            }
          }

          // Fetch recent activities
          const { data: activitiesData } = await supabase
            .from("activities")
            .select("*")
            .eq("user_id", currentUser.id)
            .order("start_time", { ascending: false })
            .limit(3)
          setRecentActivities(activitiesData || [])

          // Fetch current day stats
          const startOfDay = new Date()
          startOfDay.setHours(0, 0, 0, 0)
          const endOfDay = new Date()
          endOfDay.setHours(23, 59, 59, 999)

          const { data: activitiesToday } = await supabase
            .from("activities")
            .select("total_distance, duration_seconds, activity_type")
            .eq("user_id", currentUser.id)
            .gte("start_time", startOfDay.toISOString())
            .lte("start_time", endOfDay.toISOString())
            .eq("status", "completed")

          // Calculate daily stats
          if (activitiesToday && activitiesToday.length > 0) {
            const totalDistance = activitiesToday.reduce(
              (sum, activity) => sum + (Number(activity.total_distance) || 0),
              0,
            )
            const totalDuration = activitiesToday.reduce(
              (sum, activity) => sum + (Number(activity.duration_seconds) || 0),
              0,
            )
            const totalActivities = activitiesToday.length

            setCurrentDayStats({
              total_distance_km: totalDistance,
              total_duration_seconds: totalDuration,
              total_activities: totalActivities,
            })
          } else {
            setCurrentDayStats({
              total_distance_km: 0,
              total_duration_seconds: 0,
              total_activities: 0,
            })
          }
        }
      } catch (error) {
        console.error("[v0] Dashboard data loading error:", error)
      } finally {
        setLoading(false)
        setUserProfileLoading(false)
      }
    }

    loadDashboardData()
  }, [])

  const displayUserProfile = userProfileLoading
    ? { display_name: "Loading..." }
    : userProfile || { display_name: `${user?.email?.split("@")[0] || "New User"}` }

  const displayDogProfile = dogProfile || { name: "Demo Dog", image_url: null }
  console.log("[v0] Dashboard displayDogProfile:", displayDogProfile, "dogProfile state:", dogProfile)
  console.log("[v0] Dashboard displayUserProfile:", displayUserProfile, "userProfile state:", userProfile)
  console.log("[v0] Dashboard user email:", user?.email, "user ID:", user?.id)
  console.log("[v0] Dashboard userProfileLoading:", userProfileLoading)

  const displayRecentActivities = recentActivities
  const displayCurrentDayStats = currentDayStats

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    })
  }

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "run":
        return "🏃‍♂️"
      case "walk":
        return "🚶‍♂️"
      case "off-leash":
        return "🐕‍🦺"
      case "play":
        return "🎾"
      default:
        return "🐕"
    }
  }

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)

    if (hours > 0) {
      return `${hours}h ${minutes}m`
    }
    return `${minutes}m`
  }

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file || !dogProfile) return

    setUploading(true)
    try {
      const supabase = createClient()
      if (!supabase) {
        throw new Error("Supabase client not available")
      }

      // Upload to storage bucket
      const fileExt = file.name.split(".").pop()
      const fileName = `${dogProfile.id}.${fileExt}`

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("dog-images")
        .upload(fileName, file, { upsert: true })

      if (uploadError) {
        throw uploadError
      }

      // Get public URL
      const {
        data: { publicUrl },
      } = supabase.storage.from("dog-images").getPublicUrl(fileName)

      // Update database
      const { error: updateError } = await supabase
        .from("dog_profile")
        .update({ image_url: publicUrl })
        .eq("id", dogProfile.id)

      if (updateError) {
        throw updateError
      }

      setDogProfile((prev) => ({ ...prev, image_url: publicUrl }))
    } catch (error) {
      console.error("[v0] Photo upload error:", error)
      alert("Failed to upload photo. Please try again.")
    } finally {
      setUploading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen neu-bg p-4 flex items-center justify-center">
        <div className="text-center p-8 neu-card-elevated">
          <div className="text-lg font-medium text-foreground">Loading dashboard...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen neu-bg p-4">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header Card */}
        <div className="neu-card-elevated neu-glow-primary p-6 bg-gradient-to-br from-primary to-primary/80">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 neu-card-inset bg-gradient-to-br from-neu-light to-neu-dark flex items-center justify-center overflow-hidden">
                {displayDogProfile?.image_url ? (
                  <img
                    src={displayDogProfile.image_url || "/placeholder.svg"}
                    alt={displayDogProfile.name || "Dog"}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-2xl">🐕</span>
                )}
              </div>
              <div>
                <h1 className="text-3xl font-bold text-primary-foreground">Dogga Dashboard</h1>
                <p className="text-primary-foreground/80">
                  Welcome back, {displayUserProfile.display_name}!
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <Link href="/neu-demo">
                <button className="neu-button-secondary text-sm">
                  🎨 Design Demo
                </button>
              </Link>
              {!user && (
                <button className="neu-button-secondary">
                  Demo Mode
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {/* GPS Tracker */}
          <div className="md:col-span-2 lg:col-span-1 neu-card p-6">
            <GPSTracker />
          </div>

          {/* Recent Activities */}
          <div className="neu-card p-6">
            <div className="flex flex-row items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-foreground">Recent Activities</h3>
                <p className="text-sm text-muted-foreground">Your dog's latest adventures</p>
              </div>
              <Link href="/activities">
                <button className="neu-button-secondary text-sm">
                  View All
                </button>
              </Link>
            </div>
            {!displayRecentActivities || displayRecentActivities.length === 0 ? (
              <p className="text-sm text-muted-foreground">No activities yet. Start your first walk!</p>
            ) : (
              <div className="space-y-3">
                {displayRecentActivities.map((activity) => (
                  <Link key={activity.id} href={`/activities/${activity.id}`}>
                    <div className="neu-card-inset p-3 hover:neu-shadow-pressed cursor-pointer transition-all duration-200">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{getActivityIcon(activity.activity_type)}</span>
                          <div>
                            <div className="text-sm font-medium capitalize text-foreground">
                              {activity.activity_type}
                            </div>
                            <div className="text-xs text-muted-foreground">{formatDate(activity.start_time)}</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-medium text-foreground">
                            {Number(activity.total_distance).toFixed(1)} km
                          </div>
                          {activity.status === "active" && (
                            <div className="text-xs text-yellow-600">In progress</div>
                          )}
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Daily Stats */}
          <div className="neu-card p-6">
            <div className="flex flex-row items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-foreground">Daily Stats</h3>
                <p className="text-sm text-muted-foreground">Today's progress</p>
              </div>
              <Link href="/stats">
                <button className="neu-button-secondary text-sm">
                  View Charts
                </button>
              </Link>
            </div>
            <div className="space-y-3">
              <div className="neu-card-inset p-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Distance:</span>
                  <span className="text-sm font-medium text-foreground">
                    {displayCurrentDayStats ? Number(displayCurrentDayStats.total_distance_km).toFixed(1) : "0.0"} km
                  </span>
                </div>
              </div>
              <div className="neu-card-inset p-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Activities:</span>
                  <span className="text-sm font-medium text-foreground">
                    {displayCurrentDayStats?.total_activities || 0}
                  </span>
                </div>
              </div>
              <div className="neu-card-inset p-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Time:</span>
                  <span className="text-sm font-medium text-foreground">
                    {displayCurrentDayStats
                      ? formatDuration(displayCurrentDayStats.total_duration_seconds || 0)
                      : "0 min"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* User Profile */}
          <div className="neu-card p-6">
            <div className="flex flex-row items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-foreground">User Profile</h3>
                <p className="text-sm text-muted-foreground">Your account information</p>
              </div>
              <Link href="/user-profile">
                <button
                  className="neu-button-secondary text-sm"
                  onClick={() => console.log("[v0] Edit Profile button clicked, userProfile:", userProfile)}
                  disabled={userProfileLoading}
                >
                  Edit Profile
                </button>
              </Link>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 neu-card-inset bg-gradient-to-br from-accent to-accent/80 flex items-center justify-center text-lg font-semibold text-accent-foreground">
                {userProfileLoading ? "..." : displayUserProfile.display_name.charAt(0).toUpperCase()}
              </div>
              <div>
                <div
                  className="font-medium text-foreground"
                  onClick={() => console.log("[v0] User name clicked, displayUserProfile:", displayUserProfile)}
                  key={userProfile?.user_id || "loading"}
                >
                  {displayUserProfile.display_name}
                </div>
                <div className="text-sm text-muted-foreground">
                  {user?.email ? `${user.email} • Dogga Member` : "Dogga Member"}
                </div>
              </div>
            </div>
          </div>

          {/* Dog Profile */}
          <div className="neu-card p-6">
            <div className="flex flex-row items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-foreground">Dog Profile</h3>
                <p className="text-sm text-muted-foreground">Our furry friend</p>
              </div>
              <Link href="/profile">
                <button className="neu-button-secondary text-sm">
                  Edit Profile
                </button>
              </Link>
            </div>
            {displayDogProfile ? (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className="w-20 h-20 neu-card-inset bg-gradient-to-br from-muted to-muted/80 flex items-center justify-center overflow-hidden">
                      {displayDogProfile.image_url ? (
                        <img
                          src={displayDogProfile.image_url || "/placeholder.svg"}
                          alt={displayDogProfile.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-2xl text-muted-foreground font-semibold">
                          {displayDogProfile.name.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>
                    {uploading && (
                      <div className="absolute inset-0 bg-black/50 rounded-2xl flex items-center justify-center">
                        <div className="text-white text-xs">Uploading...</div>
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-foreground text-lg">{displayDogProfile.name}</div>
                    <div className="text-sm text-muted-foreground mb-2">Ready for adventure!</div>
                    <div className="relative">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        disabled={uploading}
                      />
                      <button
                        className="neu-button-secondary text-xs"
                        disabled={uploading}
                      >
                        {uploading ? "Uploading..." : "Change Photo"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No profile found</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
