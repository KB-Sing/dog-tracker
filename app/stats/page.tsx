import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { ActivityStats } from "@/components/activity-stats"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export default async function StatsPage() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Fetch daily stats (last 14 days)
  const { data: dailyActivities, error: dailyError } = await supabase
    .from("activities")
    .select("*")
    .eq("user_id", data.user.id)
    .gte("start_time", new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString())
    .order("start_time", { ascending: false })

  // Process daily stats
  const dailyStats =
    dailyActivities?.reduce((acc: any[], activity) => {
      const date = new Date(activity.start_time).toDateString()
      const existing = acc.find((stat) => stat.date === date)

      if (existing) {
        existing.total_activities += 1
        existing.total_distance_km += Number(activity.total_distance) || 0
        existing.total_duration_seconds += activity.duration || 0
        existing[activity.activity_type] = (existing[activity.activity_type] || 0) + 1
      } else {
        acc.push({
          date,
          day_start: activity.start_time,
          total_activities: 1,
          total_distance_km: Number(activity.total_distance) || 0,
          total_duration_seconds: activity.duration || 0,
          walks: activity.activity_type === "walk" ? 1 : 0,
          runs: activity.activity_type === "run" ? 1 : 0,
          off_leash: activity.activity_type === "off_leash" ? 1 : 0,
          play: activity.activity_type === "play" ? 1 : 0,
        })
      }
      return acc
    }, []) || []

  // Fetch weekly stats
  const { data: weeklyStats, error: weeklyError } = await supabase
    .from("weekly_stats")
    .select("*")
    .eq("user_id", data.user.id)
    .order("week_start", { ascending: false })
    .limit(12)

  // Fetch monthly stats
  const { data: monthlyStats, error: monthlyError } = await supabase
    .from("monthly_stats")
    .select("*")
    .eq("user_id", data.user.id)
    .order("month_start", { ascending: false })
    .limit(12)

  if (dailyError) {
    console.error("Error fetching daily stats:", dailyError)
  }

  if (weeklyError) {
    console.error("Error fetching weekly stats:", weeklyError)
  }

  if (monthlyError) {
    console.error("Error fetching monthly stats:", monthlyError)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 p-4">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="p-6 rounded-2xl bg-gradient-to-br from-gray-100 to-gray-200 shadow-[8px_8px_16px_#b8b8b8,-8px_-8px_16px_#ffffff]">
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <button className="px-4 py-2 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 shadow-[4px_4px_8px_#b8b8b8,-4px_-4px_8px_#ffffff] text-sm text-gray-700 font-medium hover:shadow-[inset_2px_2px_4px_#b8b8b8,inset_-2px_-2px_4px_#ffffff] transition-all duration-200 flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                Back to Dashboard
              </button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-800 drop-shadow-sm">📊 Activity Statistics</h1>
              <p className="text-gray-600 drop-shadow-sm">Track your dog's progress over time</p>
            </div>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-gradient-to-br from-gray-100 to-gray-200 shadow-[8px_8px_16px_#b8b8b8,-8px_-8px_16px_#ffffff]">
          <ActivityStats
            dailyStats={dailyStats || []}
            weeklyStats={weeklyStats || []}
            monthlyStats={monthlyStats || []}
          />
        </div>
      </div>
    </div>
  )
}
