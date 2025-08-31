"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, LineChart, Line } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

interface DailyStats {
  date: string
  day_start: string
  total_activities: number
  total_distance_km: number
  total_duration_seconds: number
  walks: number
  runs: number
  off_leash: number
  play: number
}

interface WeeklyStats {
  week_start: string
  total_activities: number
  total_distance_km: number
  total_duration_seconds: number
  walks: number
  runs: number
  off_leash: number
  play: number
}

interface MonthlyStats {
  month_start: string
  total_activities: number
  total_distance_km: number
  total_duration_seconds: number
  walks: number
  runs: number
  off_leash: number
  play: number
}

interface ActivityStatsProps {
  dailyStats: DailyStats[]
  weeklyStats: WeeklyStats[]
  monthlyStats: MonthlyStats[]
}

export function ActivityStats({ dailyStats, weeklyStats, monthlyStats }: ActivityStatsProps) {
  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)

    if (hours > 0) {
      return `${hours}h ${minutes}m`
    }
    return `${minutes}m`
  }

  const formatDayLabel = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    })
  }

  const formatWeekLabel = (dateString: string) => {
    const date = new Date(dateString)
    const endDate = new Date(date)
    endDate.setDate(date.getDate() + 6)

    return `${date.toLocaleDateString("en-US", { month: "short", day: "numeric" })} - ${endDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`
  }

  const formatMonthLabel = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
    })
  }

  const currentDayStats = dailyStats[0] || {
    total_activities: 0,
    total_distance_km: 0,
    total_duration_seconds: 0,
    walks: 0,
    runs: 0,
    off_leash: 0,
    play: 0,
  }

  const currentWeekStats = weeklyStats[0] || {
    total_activities: 0,
    total_distance_km: 0,
    total_duration_seconds: 0,
    walks: 0,
    runs: 0,
    off_leash: 0,
    play: 0,
  }

  const currentMonthStats = monthlyStats[0] || {
    total_activities: 0,
    total_distance_km: 0,
    total_duration_seconds: 0,
    walks: 0,
    runs: 0,
    off_leash: 0,
    play: 0,
  }

  const dailyChartData = dailyStats
    .slice(0, 7)
    .reverse()
    .map((stat) => ({
      period: formatDayLabel(stat.day_start),
      distance: Number(stat.total_distance_km).toFixed(1),
      activities: stat.total_activities,
    }))

  const weeklyChartData = weeklyStats
    .slice(0, 8)
    .reverse()
    .map((stat) => ({
      period: formatWeekLabel(stat.week_start),
      distance: Number(stat.total_distance_km).toFixed(1),
      activities: stat.total_activities,
    }))

  const monthlyChartData = monthlyStats
    .slice(0, 6)
    .reverse()
    .map((stat) => ({
      period: formatMonthLabel(stat.month_start),
      distance: Number(stat.total_distance_km).toFixed(1),
      activities: stat.total_activities,
    }))

  return (
    <div className="space-y-6">
      <Tabs defaultValue="daily" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="daily">Daily Stats</TabsTrigger>
          <TabsTrigger value="weekly">Weekly Stats</TabsTrigger>
          <TabsTrigger value="monthly">Monthly Stats</TabsTrigger>
        </TabsList>

        <TabsContent value="daily" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Today</CardTitle>
              <CardDescription>Your dog's activity today</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">
                    {Number(currentDayStats.total_distance_km).toFixed(1)}
                  </div>
                  <div className="text-sm text-blue-600">km</div>
                </div>
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{currentDayStats.total_activities}</div>
                  <div className="text-sm text-green-600">activities</div>
                </div>
                <div className="text-center p-3 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">
                    {formatDuration(currentDayStats.total_duration_seconds)}
                  </div>
                  <div className="text-sm text-purple-600">time</div>
                </div>
                <div className="text-center p-3 bg-orange-50 rounded-lg">
                  <div className="flex justify-center gap-1 mb-1">
                    {currentDayStats.walks > 0 && (
                      <Badge variant="secondary" className="text-xs">
                        🚶‍♂️{currentDayStats.walks}
                      </Badge>
                    )}
                    {currentDayStats.runs > 0 && (
                      <Badge variant="secondary" className="text-xs">
                        🏃‍♂️{currentDayStats.runs}
                      </Badge>
                    )}
                    {currentDayStats.off_leash > 0 && (
                      <Badge variant="secondary" className="text-xs">
                        🐕‍🦺{currentDayStats.off_leash}
                      </Badge>
                    )}
                    {currentDayStats.play > 0 && (
                      <Badge variant="secondary" className="text-xs">
                        🎾{currentDayStats.play}
                      </Badge>
                    )}
                  </div>
                  <div className="text-sm text-orange-600">types</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {dailyChartData.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Daily Distance Trend</CardTitle>
                <CardDescription>Distance covered over the last 7 days</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer
                  config={{
                    distance: {
                      label: "Distance (km)",
                      color: "hsl(var(--chart-1))",
                    },
                  }}
                  className="h-[300px]"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={dailyChartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="period" fontSize={12} />
                      <YAxis />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar dataKey="distance" fill="var(--color-distance)" radius={4} />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="weekly" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>This Week</CardTitle>
              <CardDescription>Your dog's activity this week</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">
                    {Number(currentWeekStats.total_distance_km).toFixed(1)}
                  </div>
                  <div className="text-sm text-blue-600">km</div>
                </div>
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{currentWeekStats.total_activities}</div>
                  <div className="text-sm text-green-600">activities</div>
                </div>
                <div className="text-center p-3 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">
                    {formatDuration(currentWeekStats.total_duration_seconds)}
                  </div>
                  <div className="text-sm text-purple-600">time</div>
                </div>
                <div className="text-center p-3 bg-orange-50 rounded-lg">
                  <div className="flex justify-center gap-1 mb-1">
                    {currentWeekStats.walks > 0 && (
                      <Badge variant="secondary" className="text-xs">
                        🚶‍♂️{currentWeekStats.walks}
                      </Badge>
                    )}
                    {currentWeekStats.runs > 0 && (
                      <Badge variant="secondary" className="text-xs">
                        🏃‍♂️{currentWeekStats.runs}
                      </Badge>
                    )}
                    {currentWeekStats.off_leash > 0 && (
                      <Badge variant="secondary" className="text-xs">
                        🐕‍🦺{currentWeekStats.off_leash}
                      </Badge>
                    )}
                    {currentWeekStats.play > 0 && (
                      <Badge variant="secondary" className="text-xs">
                        🎾{currentWeekStats.play}
                      </Badge>
                    )}
                  </div>
                  <div className="text-sm text-orange-600">types</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {weeklyChartData.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Weekly Distance Trend</CardTitle>
                <CardDescription>Distance covered over the last 8 weeks</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer
                  config={{
                    distance: {
                      label: "Distance (km)",
                      color: "hsl(var(--chart-2))",
                    },
                  }}
                  className="h-[300px]"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={weeklyChartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="period" fontSize={12} angle={-45} textAnchor="end" height={80} />
                      <YAxis />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar dataKey="distance" fill="var(--color-distance)" radius={4} />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="monthly" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>This Month</CardTitle>
              <CardDescription>Your dog's activity this month</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">
                    {Number(currentMonthStats.total_distance_km).toFixed(1)}
                  </div>
                  <div className="text-sm text-blue-600">km</div>
                </div>
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{currentMonthStats.total_activities}</div>
                  <div className="text-sm text-green-600">activities</div>
                </div>
                <div className="text-center p-3 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">
                    {formatDuration(currentMonthStats.total_duration_seconds)}
                  </div>
                  <div className="text-sm text-purple-600">time</div>
                </div>
                <div className="text-center p-3 bg-orange-50 rounded-lg">
                  <div className="flex justify-center gap-1 mb-1">
                    {currentMonthStats.walks > 0 && (
                      <Badge variant="secondary" className="text-xs">
                        🚶‍♂️{currentMonthStats.walks}
                      </Badge>
                    )}
                    {currentMonthStats.runs > 0 && (
                      <Badge variant="secondary" className="text-xs">
                        🏃‍♂️{currentMonthStats.runs}
                      </Badge>
                    )}
                    {currentMonthStats.off_leash > 0 && (
                      <Badge variant="secondary" className="text-xs">
                        🐕‍🦺{currentMonthStats.off_leash}
                      </Badge>
                    )}
                    {currentMonthStats.play > 0 && (
                      <Badge variant="secondary" className="text-xs">
                        🎾{currentMonthStats.play}
                      </Badge>
                    )}
                  </div>
                  <div className="text-sm text-orange-600">types</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {monthlyChartData.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Monthly Distance Trend</CardTitle>
                <CardDescription>Distance covered over the last 6 months</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer
                  config={{
                    distance: {
                      label: "Distance (km)",
                      color: "hsl(var(--chart-3))",
                    },
                  }}
                  className="h-[300px]"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={monthlyChartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="period" fontSize={12} angle={-45} textAnchor="end" height={80} />
                      <YAxis />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Line
                        type="monotone"
                        dataKey="distance"
                        stroke="var(--color-distance)"
                        strokeWidth={3}
                        dot={{ fill: "var(--color-distance)", strokeWidth: 2, r: 4 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </ChartContainer>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
