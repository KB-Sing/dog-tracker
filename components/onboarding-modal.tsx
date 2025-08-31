"use client"

import type React from "react"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useRouter } from "next/navigation"

interface OnboardingModalProps {
  userId: string
  userEmail: string
}

export function OnboardingModal({ userId, userEmail }: OnboardingModalProps) {
  const [displayName, setDisplayName] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!displayName.trim()) return

    setIsLoading(true)
    setError(null)

    try {
      const { error } = await supabase.from("user_profiles").insert({
        user_id: userId,
        display_name: displayName.trim(),
      })

      if (error) throw error

      // Refresh the page to show the updated profile
      router.refresh()
    } catch (error) {
      console.error("[v0] Error creating user profile:", error)
      setError(error instanceof Error ? error.message : "Failed to create profile")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={true}>
      <DialogContent className="sm:max-w-md" onPointerDownOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>🐕 Welcome to Dogga!</DialogTitle>
          <DialogDescription>
            Let's set up your profile. Choose a display name that other users will see.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" value={userEmail} disabled className="bg-gray-50" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="displayName">Display Name</Label>
            <Input
              id="displayName"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Enter your display name"
              required
              maxLength={50}
            />
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <Button type="submit" className="w-full" disabled={isLoading || !displayName.trim()}>
            {isLoading ? "Creating Profile..." : "Continue to Dogga"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
