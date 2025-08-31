"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Save, Edit2, X } from "lucide-react"
import { useRouter } from "next/navigation"

interface UserProfile {
  user_id: string
  display_name: string
  created_at: string
  updated_at: string
}

interface UserProfileFormProps {
  userProfile: UserProfile
  userEmail: string
}

export function UserProfileForm({ userProfile: initialProfile, userEmail }: UserProfileFormProps) {
  const [userProfile, setUserProfile] = useState<UserProfile>(initialProfile)
  const [isEditing, setIsEditing] = useState(false)
  const [displayName, setDisplayName] = useState(initialProfile.display_name)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  const handleSave = async () => {
    if (!displayName.trim()) {
      setError("Display name is required")
      return
    }

    setIsSaving(true)
    setError(null)

    try {
      // Check if profile has an id field to determine if it exists in database
      const profileExistsInDb = userProfile.user_id && userProfile.created_at !== userProfile.updated_at

      let updatedProfile
      if (!profileExistsInDb) {
        // Create new profile if it doesn't exist in database
        console.log("[v0] Creating new user profile during save for:", userProfile.user_id)
        const { data, error } = await supabase
          .from("user_profiles")
          .insert({
            user_id: userProfile.user_id,
            display_name: displayName.trim(),
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .select()
          .single()

        if (error) throw error
        updatedProfile = data
      } else {
        // Update existing profile
        console.log("[v0] Updating existing user profile for:", userProfile.user_id)
        const { data, error } = await supabase
          .from("user_profiles")
          .update({
            display_name: displayName.trim(),
            updated_at: new Date().toISOString(),
          })
          .eq("user_id", userProfile.user_id)
          .select()
          .single()

        if (error) throw error
        updatedProfile = data
      }

      setUserProfile(updatedProfile)
      setIsEditing(false)
      console.log("[v0] Profile saved successfully:", updatedProfile)
      router.refresh()
    } catch (error) {
      console.error("[v0] Error updating profile:", error)
      setError(error instanceof Error ? error.message : "Failed to update profile")
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    setDisplayName(userProfile.display_name)
    setIsEditing(false)
    setError(null)
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <div>
            <CardTitle className="flex items-center gap-2">👤 Profile Information</CardTitle>
            <CardDescription>Your account details and display preferences</CardDescription>
          </div>
          {!isEditing && (
            <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
              <Edit2 className="h-4 w-4 mr-2" />
              Edit
            </Button>
          )}
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <Input id="email" value={userEmail} disabled className="bg-gray-50" />
            <p className="text-xs text-gray-500">Your email address cannot be changed here</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="displayName">Display Name</Label>
            {isEditing ? (
              <div className="space-y-2">
                <Input
                  id="displayName"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Enter your display name"
                  maxLength={50}
                />
                <p className="text-xs text-gray-500">This name will be shown to other users</p>
                {error && <p className="text-sm text-red-500">{error}</p>}
                <div className="flex gap-2">
                  <Button onClick={handleSave} disabled={isSaving || !displayName.trim()}>
                    <Save className="h-4 w-4 mr-2" />
                    {isSaving ? "Saving..." : "Save Changes"}
                  </Button>
                  <Button variant="outline" onClick={handleCancel} disabled={isSaving}>
                    <X className="h-4 w-4 mr-2" />
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Input value={userProfile.display_name} disabled className="bg-gray-50" />
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-gray-100">
            <div className="text-sm text-gray-600">
              <p>Member since: {new Date(userProfile.created_at).toLocaleDateString()}</p>
              <p>Last updated: {new Date(userProfile.updated_at).toLocaleDateString()}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Account Settings</CardTitle>
          <CardDescription>Additional account management options</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
            <div>
              <div className="font-medium">Dogga Community</div>
              <div className="text-sm text-gray-600">You're part of a shared dog tracking community</div>
            </div>
            <Badge variant="secondary">Active</Badge>
          </div>

          <div className="text-sm text-gray-600">
            <p>
              Need help? Contact support or check our documentation for more information about managing your account.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
