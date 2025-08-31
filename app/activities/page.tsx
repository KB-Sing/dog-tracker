import Link from "next/link"
import { ArrowLeft, Clock, Calendar } from "lucide-react"
import { ActivityReactions } from "@/components/activity-reactions"

export default async function ActivitiesPage() {
  // App now works in demo mode without requiring login

  const mockActivities: any[] = [
    {
      id: "550e8400-e29b-41d4-a716-446655440001",
      activity_type: "run",
      start_time: "2023-10-01T10:00:00Z",
      total_distance: 5.2,
      duration: 3600,
      user_id: "550e8400-e29b-41d4-a716-446655440011",
      user_profiles: { display_name: "John Doe" },
      kudosCount: 10,
      favoritesCount: 5,
      userKudos: true,
      userFavorite: false,
      notes: "A great run in the park!",
    },
    {
      id: "550e8400-e29b-41d4-a716-446655440002",
      activity_type: "walk",
      start_time: "2023-09-30T14:30:00Z",
      total_distance: 3.8,
      duration: 1800,
      user_id: "550e8400-e29b-41d4-a716-446655440012",
      user_profiles: { display_name: "Jane Smith" },
      kudosCount: 7,
      favoritesCount: 3,
      userKudos: false,
      userFavorite: true,
      notes: "Enjoyed a nice walk with the dog.",
    },
  ]

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      weekday: "short",
      year: "numeric",
      month: "short",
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

    if (hours > 0) {
      return `${hours}h ${minutes}m`
    }
    return `${minutes}m`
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 p-4">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="p-6 rounded-2xl bg-gradient-to-br from-gray-100 to-gray-200 shadow-[8px_8px_16px_#b8b8b8,-8px_-8px_16px_#ffffff]">
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <button className="px-4 py-2 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 shadow-[4px_4px_8px_#b8b8b8,-4px_-4px_8px_#ffffff] text-sm text-gray-700 font-medium hover:shadow-[inset_2px_2px_4px_#b8b8b8,inset_-2px_-2px_4px_#ffffff] transition-all duration-200 flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                Back to Dashboard
              </button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-800 drop-shadow-sm">🐕 Activity History</h1>
              <p className="text-gray-600 drop-shadow-sm">All dog adventures from the pack</p>
            </div>
          </div>
        </div>

        {!mockActivities || mockActivities.length === 0 ? (
          <div className="p-12 rounded-2xl bg-gradient-to-br from-gray-100 to-gray-200 shadow-[8px_8px_16px_#b8b8b8,-8px_-8px_16px_#ffffff]">
            <div className="flex flex-col items-center justify-center text-center">
              <div className="text-6xl mb-4 drop-shadow-sm">🐕</div>
              <h3 className="text-lg font-semibold mb-2 text-gray-800 drop-shadow-sm">No activities yet</h3>
              <p className="text-gray-600 mb-4 drop-shadow-sm">
                Start tracking your first walk to see your activity history here!
              </p>
              <Link href="/dashboard">
                <button className="px-6 py-3 rounded-full bg-gradient-to-br from-green-100 to-green-200 shadow-[4px_4px_8px_#a8c8a8,-4px_-4px_8px_#d8f8d8] text-green-800 font-medium hover:shadow-[inset_2px_2px_4px_#a8c8a8,inset_-2px_-2px_4px_#d8f8d8] transition-all duration-200">
                  Start First Walk
                </button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {mockActivities.map((activity) => (
              <div
                key={activity.id}
                className="p-6 rounded-2xl bg-gradient-to-br from-gray-100 to-gray-200 shadow-[8px_8px_16px_#b8b8b8,-8px_-8px_16px_#ffffff] hover:shadow-[12px_12px_24px_#b8b8b8,-12px_-12px_24px_#ffffff] transition-all duration-200"
              >
                <div className="flex items-center justify-between mb-4">
                  <Link href={`/activities/${activity.id}`} className="flex items-center gap-4 flex-1">
                    <div className="text-2xl drop-shadow-sm">{getActivityIcon(activity.activity_type)}</div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <div
                          className={`px-3 py-1 rounded-full text-xs font-medium ${getActivityColor(activity.activity_type)} shadow-[inset_2px_2px_4px_rgba(0,0,0,0.1),inset_-2px_-2px_4px_rgba(255,255,255,0.8)]`}
                        >
                          {activity.activity_type}
                        </div>
                        {activity.status === "active" && (
                          <div className="px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700 shadow-[inset_2px_2px_4px_rgba(0,0,0,0.1),inset_-2px_-2px_4px_rgba(255,255,255,0.8)]">
                            In Progress
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600 drop-shadow-sm">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {formatDate(activity.start_time)}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {formatTime(activity.start_time)}
                        </div>
                        <div className="text-xs text-gray-500">
                          by {activity.user_profiles?.display_name || "Unknown User"}
                        </div>
                      </div>
                    </div>
                  </Link>
                  <div className="text-right">
                    <div className="text-lg font-semibold text-gray-800 drop-shadow-sm">
                      {Number(activity.total_distance).toFixed(2)} km
                    </div>
                    <div className="text-sm text-gray-600 drop-shadow-sm">
                      {activity.duration ? formatDuration(activity.duration) : "In progress..."}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <ActivityReactions
                    activityId={activity.id}
                    initialKudosCount={activity.kudosCount}
                    initialFavoritesCount={activity.favoritesCount}
                    initialUserKudos={activity.userKudos}
                    initialUserFavorite={activity.userFavorite}
                    size="sm"
                  />
                  {activity.notes && (
                    <div className="text-sm text-gray-700 max-w-md truncate drop-shadow-sm">{activity.notes}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
