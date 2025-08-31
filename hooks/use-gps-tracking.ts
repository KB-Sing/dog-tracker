"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { createClient } from "@/lib/supabase/client"
import { generateStaticMapUrl } from "@/lib/generate-map-url"

interface GPSPoint {
  latitude: number
  longitude: number
  altitude?: number
  accuracy?: number
  speed?: number
  heading?: number
  timestamp: Date
}

interface Activity {
  id: string
  activity_type: string
  start_time: string
  status: string
  total_distance: number
  duration: number
  notes?: string
  map_image_url?: string
}

export function useGPSTracking() {
  const [isTracking, setIsTracking] = useState(false)
  const [currentActivity, setCurrentActivity] = useState<Activity | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [permission, setPermission] = useState<PermissionState | null>(null)
  const [currentPosition, setCurrentPosition] = useState<GPSPoint | null>(null)
  const [gpsPoints, setGpsPoints] = useState<GPSPoint[]>([])
  const [realTimeDistance, setRealTimeDistance] = useState(0)
  const [realTimeDuration, setRealTimeDuration] = useState(0)

  const watchIdRef = useRef<number | null>(null)
  const lastPointRef = useRef<GPSPoint | null>(null)
  const supabase = createClient()

  // Check geolocation permission
  useEffect(() => {
    if ("permissions" in navigator) {
      navigator.permissions.query({ name: "geolocation" }).then((result) => {
        setPermission(result.state)
        result.addEventListener("change", () => setPermission(result.state))
      })
    }
  }, [])

  // Calculate distance between two GPS points using Haversine formula
  const calculateDistance = useCallback((point1: GPSPoint, point2: GPSPoint): number => {
    const R = 6371 // Earth's radius in kilometers
    const dLat = ((point2.latitude - point1.latitude) * Math.PI) / 180
    const dLon = ((point2.longitude - point1.longitude) * Math.PI) / 180
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((point1.latitude * Math.PI) / 180) *
        Math.cos((point2.latitude * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return R * c // Distance in kilometers
  }, [])

  const calculateTotalDistance = useCallback(
    (points: GPSPoint[]): number => {
      if (points.length < 2) return 0

      let totalDistance = 0
      for (let i = 1; i < points.length; i++) {
        totalDistance += calculateDistance(points[i - 1], points[i])
      }
      return totalDistance
    },
    [calculateDistance],
  )

  // Save GPS point to database
  const saveGPSPoint = useCallback(
    async (activityId: string, point: GPSPoint) => {
      try {
        const { error } = await supabase.from("gps_points").insert({
          activity_id: activityId,
          latitude: point.latitude,
          longitude: point.longitude,
          altitude: point.altitude,
          accuracy: point.accuracy,
          speed: point.speed,
          heading: point.heading,
          timestamp: point.timestamp.toISOString(),
        })

        if (error) throw error
      } catch (err) {
        console.error("Error saving GPS point:", err)
        setError("Failed to save GPS data")
      }
    },
    [supabase],
  )

  // Update activity distance and duration
  const updateActivity = useCallback(
    async (activityId: string, distance: number, duration: number) => {
      try {
        const { error } = await supabase
          .from("activities")
          .update({
            total_distance: distance,
            duration: duration,
            updated_at: new Date().toISOString(),
          })
          .eq("id", activityId)

        if (error) throw error
      } catch (err) {
        console.error("Error updating activity:", err)
      }
    },
    [supabase],
  )

  // Start GPS tracking
  const startTracking = useCallback(
    async (activityType = "walk") => {
      console.log("[v0] Starting GPS tracking with activity type:", activityType)

      if (!navigator.geolocation) {
        setError("Geolocation is not supported by this browser")
        return null
      }

      try {
        const { data: user, error: userError } = await supabase.auth.getUser()
        console.log("[v0] User check result:", { user: user?.user?.id, error: userError })

        if (userError || !user.user) {
          setError("User not authenticated. Please sign in again.")
          return null
        }

        console.log("[v0] Creating new activity...")
        const { data: activity, error: activityError } = await supabase
          .from("activities")
          .insert({
            user_id: user.user.id,
            activity_type: activityType,
            start_time: new Date().toISOString(),
            status: "active",
          })
          .select()
          .single()

        if (activityError) {
          console.error("[v0] Activity creation error:", activityError)
          throw activityError
        }

        console.log("[v0] Activity created successfully:", activity)
        setCurrentActivity(activity)
        setIsTracking(true)
        setError(null)
        lastPointRef.current = null
        setGpsPoints([])
        setRealTimeDistance(0)
        setRealTimeDuration(0)

        try {
          const position = await new Promise<GeolocationPosition>((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
              enableHighAccuracy: true,
              timeout: 10000,
              maximumAge: 1000,
            })
          })
          console.log("[v0] Initial GPS position obtained:", position.coords)
        } catch (gpsError) {
          console.error("[v0] Initial GPS error:", gpsError)
          setError("Unable to access GPS. Please enable location services.")
          return null
        }

        // Start watching position
        watchIdRef.current = navigator.geolocation.watchPosition(
          async (position) => {
            console.log("[v0] GPS position update:", position.coords)
            const newPoint: GPSPoint = {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              altitude: position.coords.altitude || undefined,
              accuracy: position.coords.accuracy,
              speed: position.coords.speed || undefined,
              heading: position.coords.heading || undefined,
              timestamp: new Date(),
            }

            setCurrentPosition(newPoint)

            const currentDuration = Math.floor(
              (newPoint.timestamp.getTime() - new Date(activity.start_time).getTime()) / 1000,
            )
            setRealTimeDuration(currentDuration)

            // Save point if it's the first one or meets distance/time criteria
            const shouldSave =
              !lastPointRef.current ||
              calculateDistance(lastPointRef.current, newPoint) >= 0.02 || // ~20 meters
              newPoint.timestamp.getTime() - lastPointRef.current.timestamp.getTime() >= 5000 // 5 seconds

            if (shouldSave) {
              console.log("[v0] Saving GPS point...")
              await saveGPSPoint(activity.id, newPoint)

              setGpsPoints((prev) => {
                const newPoints = [...prev, newPoint]
                const newTotalDistance = calculateTotalDistance(newPoints)
                setRealTimeDistance(newTotalDistance)
                return newPoints
              })

              // Update activity with new distance and duration
              if (lastPointRef.current) {
                const additionalDistance = calculateDistance(lastPointRef.current, newPoint)
                const newTotalDistance = (activity.total_distance || 0) + additionalDistance

                await updateActivity(activity.id, newTotalDistance, currentDuration)
                setCurrentActivity((prev) =>
                  prev ? { ...prev, total_distance: newTotalDistance, duration: currentDuration } : null,
                )
              }

              lastPointRef.current = newPoint
            }
          },
          (error) => {
            console.error("[v0] GPS watch error:", error)
            setError(`GPS Error: ${error.message}`)
          },
          {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 1000,
          },
        )

        return activity
      } catch (err) {
        console.error("[v0] Error starting tracking:", err)
        setError(`Failed to start tracking: ${err instanceof Error ? err.message : "Unknown error"}`)
        return null
      }
    },
    [supabase, calculateDistance, saveGPSPoint, updateActivity, calculateTotalDistance],
  )

  const stopTracking = useCallback(
    async (finalActivityType?: string, notes?: string) => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current)
        watchIdRef.current = null
      }

      if (currentActivity) {
        try {
          const finalDistance = calculateTotalDistance(gpsPoints)
          const endTime = new Date()
          const finalDuration = Math.floor((endTime.getTime() - new Date(currentActivity.start_time).getTime()) / 1000)

          console.log("[v0] Stopping activity with final distance:", finalDistance, "km")

          const mapImageUrl = gpsPoints.length > 0 ? generateStaticMapUrl(gpsPoints) : null
          console.log("[v0] Generated map URL:", mapImageUrl)

          const updateData: any = {
            end_time: endTime.toISOString(),
            status: "completed",
            total_distance: finalDistance,
            duration: finalDuration,
            updated_at: endTime.toISOString(),
            map_image_url: mapImageUrl, // Save the generated map URL
          }

          if (finalActivityType) {
            updateData.activity_type = finalActivityType
          }

          if (notes) {
            updateData.notes = notes
          }

          const { error } = await supabase.from("activities").update(updateData).eq("id", currentActivity.id)

          if (error) throw error

          console.log("[v0] Activity stopped successfully")
        } catch (err) {
          console.error("Error stopping activity:", err)
          setError("Failed to stop tracking")
        }
      }

      setIsTracking(false)
      setCurrentActivity(null)
      setCurrentPosition(null)
      setGpsPoints([])
      setRealTimeDistance(0)
      setRealTimeDuration(0)
      lastPointRef.current = null
    },
    [currentActivity, supabase, calculateTotalDistance, gpsPoints],
  )

  return {
    isTracking,
    currentActivity,
    currentPosition,
    error,
    permission,
    gpsPoints,
    realTimeDistance,
    realTimeDuration,
    startTracking,
    stopTracking,
    calculateTotalDistance,
  }
}
