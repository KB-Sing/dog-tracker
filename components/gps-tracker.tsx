"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useGPSTracking } from "@/hooks/use-gps-tracking"
import { useTransition } from "react"

export function GPSTracker() {
  const [activityType, setActivityType] = useState("walk")
  const {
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
  } = useGPSTracking()

  const [showStopDialog, setShowStopDialog] = useState(false)
  const [finalActivityType, setFinalActivityType] = useState("")
  const [notes, setNotes] = useState("")
  const [isPending, startTransition] = useTransition()

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60

    if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`
    }
    return `${minutes}m ${secs}s`
  }

  const formatDistance = (km: number) => {
    if (km < 1) {
      return `${Math.round(km * 1000)}m`
    }
    return `${km.toFixed(2)}km`
  }

  const [isStarting, setIsStarting] = useState(false)

  const handleStartTracking = async () => {
    console.log("[v0] Start tracking button clicked")
    setIsStarting(true)
    try {
      await startTracking(activityType)
    } catch (err) {
      console.error("[v0] Error in handleStartTracking:", err)
    } finally {
      setIsStarting(false)
    }
  }

  const handleStopClick = () => {
    setFinalActivityType(currentActivity?.activity_type || "walk")
    setNotes("")
    setShowStopDialog(true)
  }

  const handleFinalStop = () => {
    startTransition(async () => {
      await stopTracking(finalActivityType, notes)
      setShowStopDialog(false)
    })
  }

  if (permission === "denied") {
    return (
      <div className="neu-card p-6">
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-destructive">Location Access Denied</h3>
          <p className="text-sm text-muted-foreground">
            Please enable location access in your browser settings to track your dog's walks.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="neu-card p-6 border-destructive/20 bg-destructive/5">
          <p className="text-sm text-destructive">{error}</p>
        </div>
      )}

      <div className="neu-card p-6">
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
            🎯 GPS Tracker
            {isTracking && (
              <Badge variant="secondary" className="bg-green-100 text-green-800">
                Recording
              </Badge>
            )}
          </h3>
          <p className="text-sm text-muted-foreground">
            {isTracking ? "Currently tracking your dog's activity" : "Start a new GPS-tracked session"}
          </p>
        </div>
        
        <div className="space-y-4">
          {!isTracking ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Activity Type</label>
                <Select value={activityType} onValueChange={setActivityType}>
                  <SelectTrigger className="neu-input">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="walk">🚶‍♂️ Walk</SelectItem>
                    <SelectItem value="run">🏃‍♂️ Run</SelectItem>
                    <SelectItem value="off-leash">🐕‍🦺 Off-leash</SelectItem>
                    <SelectItem value="play">🎾 Play</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <button
                onClick={handleStartTracking}
                className="neu-button w-full"
                disabled={permission === "denied" || isStarting}
              >
                {isStarting ? "Starting..." : "Start Tracking"}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center neu-card-inset p-4">
                  <p className="text-2xl font-bold text-blue-600">{formatDistance(realTimeDistance)}</p>
                  <p className="text-sm text-muted-foreground">Distance</p>
                </div>
                <div className="text-center neu-card-inset p-4">
                  <p className="text-2xl font-bold text-green-600">{formatDuration(realTimeDuration)}</p>
                  <p className="text-sm text-muted-foreground">Duration</p>
                </div>
              </div>

              {currentPosition && (
                <div className="neu-card-inset p-4">
                  <div className="text-xs text-muted-foreground space-y-1">
                    <p>📍 Lat: {currentPosition.latitude.toFixed(6)}</p>
                    <p>📍 Lng: {currentPosition.longitude.toFixed(6)}</p>
                    {currentPosition.accuracy && <p>🎯 Accuracy: ±{Math.round(currentPosition.accuracy)}m</p>}
                    <p>📊 GPS Points: {gpsPoints.length}</p>
                  </div>
                </div>
              )}

              <button onClick={handleStopClick} className="neu-button w-full bg-destructive text-destructive-foreground hover:bg-destructive/90">
                Stop & Save
              </button>
            </div>
          )}
        </div>
      </div>

      <Dialog open={showStopDialog} onOpenChange={setShowStopDialog}>
        <DialogContent className="sm:max-w-md neu-card">
          <DialogHeader>
            <DialogTitle>Complete Your Session</DialogTitle>
            <DialogDescription>Review your activity details before saving.</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Session Summary */}
            <div className="grid grid-cols-2 gap-4 p-4 neu-card-inset">
              <div className="text-center">
                <p className="text-xl font-bold text-blue-600">{formatDistance(calculateTotalDistance(gpsPoints))}</p>
                <p className="text-sm text-muted-foreground">Final Distance</p>
              </div>
              <div className="text-center">
                <p className="text-xl font-bold text-green-600">{formatDuration(currentActivity?.duration || 0)}</p>
                <p className="text-sm text-muted-foreground">Duration</p>
              </div>
            </div>

            {/* Activity Type Selection */}
            <div className="space-y-2">
              <Label htmlFor="final-activity-type">Activity Type</Label>
              <Select value={finalActivityType} onValueChange={setFinalActivityType}>
                <SelectTrigger className="neu-input">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="walk">🚶‍♂️ Walk</SelectItem>
                  <SelectItem value="run">🏃‍♂️ Run</SelectItem>
                  <SelectItem value="off-leash">🐕‍🦺 Off-leash</SelectItem>
                  <SelectItem value="play">🎾 Play</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label htmlFor="notes">Notes (Optional)</Label>
              <Textarea
                id="notes"
                placeholder="How was the walk? Any interesting moments?"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="neu-input"
              />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <button 
              className="neu-button-secondary" 
              onClick={() => setShowStopDialog(false)} 
              disabled={isPending}
            >
              Cancel
            </button>
            <button 
              className="neu-button" 
              onClick={handleFinalStop} 
              disabled={isPending}
            >
              {isPending ? "Saving..." : "Save Activity"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
