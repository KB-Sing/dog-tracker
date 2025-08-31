"use client"

import { useState, useTransition } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Heart, ThumbsUp } from "lucide-react"

interface ActivityReactionsProps {
  activityId: string
  initialKudosCount?: number
  initialFavoritesCount?: number
  initialUserKudos?: boolean
  initialUserFavorite?: boolean
  size?: "sm" | "default"
  onReactionChange?: () => void
}

export function ActivityReactions({
  activityId,
  initialKudosCount = 0,
  initialFavoritesCount = 0,
  initialUserKudos = false,
  initialUserFavorite = false,
  size = "default",
  onReactionChange,
}: ActivityReactionsProps) {
  const [kudosCount, setKudosCount] = useState(initialKudosCount)
  const [favoritesCount, setFavoritesCount] = useState(initialFavoritesCount)
  const [hasKudos, setHasKudos] = useState(initialUserKudos)
  const [hasFavorites, setHasFavorites] = useState(initialUserFavorite)
  const [isPending, startTransition] = useTransition()

  const handleReaction = async (type: "kudos" | "favorite") => {
    const supabase = createClient()

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        console.log("[v0] User not authenticated for reaction")
        return
      }

      const isCurrentlyActive = type === "kudos" ? hasKudos : hasFavorites

      if (isCurrentlyActive) {
        // Remove reaction
        const { error } = await supabase
          .from("activity_reactions")
          .delete()
          .eq("activity_id", activityId)
          .eq("user_id", user.id)
          .eq("type", type)

        if (error) throw error

        // Update local state
        if (type === "kudos") {
          setKudosCount((prev) => prev - 1)
          setHasKudos(false)
        } else {
          setFavoritesCount((prev) => prev - 1)
          setHasFavorites(false)
        }
      } else {
        // Add reaction
        const { error } = await supabase.from("activity_reactions").insert({
          activity_id: activityId,
          user_id: user.id,
          type: type,
        })

        if (error) throw error

        // Update local state
        if (type === "kudos") {
          setKudosCount((prev) => prev + 1)
          setHasKudos(true)
        } else {
          setFavoritesCount((prev) => prev + 1)
          setHasFavorites(true)
        }
      }

      onReactionChange?.()
    } catch (error) {
      console.error(`[v0] Error toggling ${type}:`, error)
    }
  }

  return (
    <div className="flex items-center gap-4">
      <Button
        variant="ghost"
        size={size}
        onClick={() => startTransition(() => handleReaction("kudos"))}
        disabled={isPending}
        className={`flex items-center gap-1 ${hasKudos ? "text-blue-600" : "text-muted-foreground"}`}
      >
        <ThumbsUp className={`h-4 w-4 ${hasKudos ? "fill-current" : ""}`} />
        <span>{kudosCount}</span>
      </Button>

      <Button
        variant="ghost"
        size={size}
        onClick={() => startTransition(() => handleReaction("favorite"))}
        disabled={isPending}
        className={`flex items-center gap-1 ${hasFavorites ? "text-red-600" : "text-muted-foreground"}`}
      >
        <Heart className={`h-4 w-4 ${hasFavorites ? "fill-current" : ""}`} />
        <span>{favoritesCount}</span>
      </Button>
    </div>
  )
}
