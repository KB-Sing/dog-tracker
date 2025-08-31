import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { ArrowLeft, Route } from "lucide-react"
import { notFound } from "next/navigation"
import { ActivityReactions } from "@/components/activity-reactions"

interface ActivityDetailPageProps {
  params: {
    id: string
  }
}

export default async function ActivityDetailPage({ params }: ActivityDetailPageProps) {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  console.log("[v0] Fetching activity with ID:", params.id)

  const { data: activity, error: activityError } = await supabase
    .from("activities")
    .select(`
      *,
      user_profiles(display_name)
    `)
    .eq("id", params.id)
    .single()

  console.log("[v0] Activity query result:", { activity, activityError })

  if (activityError || !activity) {
    console.log("[v0] Activity not found, calling notFound()")
    notFound()
  }

  const { data: gpsPoints, error: gpsError } = await supabase
    .from("gps_points")
    .select("*")
    .eq("activity_id", params.id)
    .order("timestamp", { ascending: true })

  const { data: reactionCounts } = await supabase.from("activity_reactions").select("type").eq("activity_id", params.id)

  const { data: userReactions } = await supabase
    .from("activity_reactions")
    .select("type")
    .eq("activity_id", params.id)
    .eq("user_id", data.user.id)

  const kudosCount = reactionCounts?.filter((r) => r.type === "kudos").length || 0
  const favoritesCount = reactionCounts?.filter((r) => r.type === "favorite").length || 0
  const userKudos = userReactions?.some((r) => r.type === "kudos") || false
  const userFavorite = userReactions?.some((r) => r.type === "favorite") || false

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const remainingSeconds = seconds % 60

    if (hours > 0) {
      return `${hours}h ${minutes}m ${remainingSeconds}s`
    }
    if (minutes > 0) {
      return `${minutes}m ${remainingSeconds}s`
    }
    return `${remainingSeconds}s`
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

  const getActivityColor = (type: string) => {
    switch (type) {
      case "run":
        return "bg-red-100 text-red-800"
      case "walk":
        return "bg-blue-100 text-blue-800"
      case "off-leash":
        return "bg-purple-100 text-purple-800"
      case "play":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const averageSpeed =
    activity.duration > 0 ? (Number(activity.total_distance) / (activity.duration / 3600)).toFixed(1) : "0.0"

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/activities">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Activities
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Activity Details</h1>
            <p className="text-gray-600">
              {formatDate(activity.start_time)} • Logged by {activity.user_profiles?.display_name || "Unknown User"}
            </p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="text-3xl">{getActivityIcon(activity.activity_type)}</div>
                <div className="flex-1">
                  <CardTitle className="flex items-center gap-2">
                    <Badge className={getActivityColor(activity.activity_type)}>{activity.activity_type}</Badge>
                    {activity.status === "active" && (
                      <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
                        In Progress
                      </Badge>
                    )}
                  </CardTitle>
                  <CardDescription>
                    Started at {formatTime(activity.start_time)}
                    {activity.end_time && ` • Ended at ${formatTime(activity.end_time)}`}
                  </CardDescription>
                </div>
              </div>
              <div className="pt-4">
                <ActivityReactions
                  activityId={activity.id}
                  initialKudosCount={kudosCount}
                  initialFavoritesCount={favoritesCount}
                  initialUserKudos={userKudos}
                  initialUserFavorite={userFavorite}
                />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{Number(activity.total_distance).toFixed(2)}</div>
                  <div className="text-sm text-blue-600">km</div>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    {activity.duration ? formatDuration(activity.duration) : "In progress..."}
                  </div>
                  <div className="text-sm text-green-600">duration</div>
                </div>
              </div>

              <div className="flex justify-between items-center py-2 border-t">
                <span className="text-sm text-gray-600">Average Speed:</span>
                <span className="font-medium">{averageSpeed} km/h</span>
              </div>

              <div className="flex justify-between items-center py-2">
                <span className="text-sm text-gray-600">GPS Points:</span>
                <span className="font-medium">{gpsPoints?.length || 0} points</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Route className="h-5 w-5" />
                Route Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              {activity.map_image_url && (
                <div className="mb-4">
                  <img
                    src={activity.map_image_url || "/placeholder.svg"}
                    alt="Route map"
                    className="w-full h-48 object-cover rounded-lg border"
                    onError={(e) => {
                      // Hide image if it fails to load
                      e.currentTarget.style.display = "none"
                    }}
                  />
                </div>
              )}

              {gpsPoints && gpsPoints.length > 0 ? (
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Start Location:</span>
                    <span className="text-sm font-mono">
                      {Number(gpsPoints[0].latitude).toFixed(6)}, {Number(gpsPoints[0].longitude).toFixed(6)}
                    </span>
                  </div>
                  {gpsPoints.length > 1 && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">End Location:</span>
                      <span className="text-sm font-mono">
                        {Number(gpsPoints[gpsPoints.length - 1].latitude).toFixed(6)},{" "}
                        {Number(gpsPoints[gpsPoints.length - 1].longitude).toFixed(6)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Best Accuracy:</span>
                    <span className="text-sm">{Math.min(...gpsPoints.map((p) => Number(p.accuracy))).toFixed(0)}m</span>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-gray-500">No GPS data available</p>
              )}
            </CardContent>
          </Card>
        </div>

        {activity.notes && (
          <Card>
            <CardHeader>
              <CardTitle>Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700">{activity.notes}</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
