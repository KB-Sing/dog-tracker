"use client"

import type React from "react"

import { useState, useRef } from "react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Camera, Edit2, Save, X, Upload } from "lucide-react"
import { useRouter } from "next/navigation"

interface DogProfile {
  id: string
  name: string
  profile_picture_url: string | null
  created_at: string
  updated_at: string
}

interface DogProfileProps {
  profile: DogProfile | null
}

export function DogProfile({ profile: initialProfile }: DogProfileProps) {
  const [profile, setProfile] = useState<DogProfile | null>(initialProfile)
  const [isEditing, setIsEditing] = useState(false)
  const [name, setName] = useState(initialProfile?.name || "")
  const [isUploading, setIsUploading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()
  const supabase = createClient()

  console.log("[v0] DogProfile component rendered with profile:", profile)

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file || !profile) return

    console.log("[v0] Starting image upload for file:", file.name)
    setIsUploading(true)

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser()

      if (authError || !user) {
        console.error("[v0] User not authenticated:", authError)
        alert("You must be logged in to upload images. Please sign in and try again.")
        return
      }

      console.log("[v0] User authenticated, proceeding with upload")

      // Delete old image if it exists
      if (profile.profile_picture_url) {
        const oldPath = profile.profile_picture_url.split("/").pop()
        if (oldPath) {
          console.log("[v0] Deleting old image:", oldPath)
          await supabase.storage.from("dog-images").remove([oldPath])
        }
      }

      // Upload new image
      const fileExt = file.name.split(".").pop()
      const fileName = `${profile.id}.${fileExt}`

      console.log("[v0] Uploading new image:", fileName)
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("dog-images")
        .upload(fileName, file, { upsert: true })

      if (uploadError) {
        console.error("[v0] Upload error:", uploadError)

        if (uploadError.message?.includes("Bucket not found")) {
          alert(
            "Storage bucket not found. Please run the SQL script 'scripts/07_create_dog_images_storage.sql' to set up the storage bucket.",
          )
          return
        }

        if (uploadError.message?.includes("row-level security policy")) {
          alert(
            "Permission denied. Please make sure you are logged in and the storage bucket is properly configured with RLS policies.",
          )
          return
        }

        throw uploadError
      }

      // Get public URL
      const {
        data: { publicUrl },
      } = supabase.storage.from("dog-images").getPublicUrl(fileName)

      console.log("[v0] Got public URL:", publicUrl)

      // Update database
      const { data: updateData, error: updateError } = await supabase
        .from("dog_profile")
        .update({
          profile_picture_url: publicUrl,
          updated_at: new Date().toISOString(),
        })
        .eq("id", profile.id)
        .select()
        .single()

      if (updateError) {
        console.error("[v0] Database update error:", updateError)
        throw updateError
      }

      console.log("[v0] Successfully updated profile with new image")
      setProfile(updateData)
      router.refresh()
    } catch (error) {
      console.error("[v0] Error uploading image:", error)
      alert("Failed to upload image. Please try again.")
    } finally {
      setIsUploading(false)
    }
  }

  const handleSave = async () => {
    if (!profile || !name.trim()) return

    console.log("[v0] Saving profile with name:", name)
    setIsSaving(true)

    try {
      const { data, error } = await supabase
        .from("dog_profile")
        .update({
          name: name.trim(),
          updated_at: new Date().toISOString(),
        })
        .eq("id", profile.id)
        .select()
        .single()

      if (error) {
        console.error("[v0] Error saving profile:", error)
        throw error
      }

      console.log("[v0] Successfully saved profile")
      setProfile(data)
      setIsEditing(false)
      router.refresh()
    } catch (error) {
      console.error("[v0] Error saving profile:", error)
      alert("Failed to save changes. Please try again.")
    } finally {
      setIsSaving(false)
    }
  }

  const handleCancel = () => {
    setName(profile?.name || "")
    setIsEditing(false)
  }

  if (!profile) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <div className="text-6xl mb-4">🐕</div>
          <h3 className="text-lg font-semibold mb-2">No Dog Profile</h3>
          <p className="text-gray-600 text-center">There seems to be an issue loading the dog profile.</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <div>
          <CardTitle className="flex items-center gap-2">
            🐕 Dog Profile
            <Badge variant="secondary" className="text-xs">
              Shared
            </Badge>
          </CardTitle>
          <CardDescription>Everyone can view and edit our furry friend's profile</CardDescription>
        </div>
        {!isEditing && (
          <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
            <Edit2 className="h-4 w-4 mr-2" />
            Edit
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-col items-center space-y-4">
          <div className="relative">
            <Avatar className="h-24 w-24">
              <AvatarImage src={profile.profile_picture_url || undefined} alt={profile.name} />
              <AvatarFallback className="text-2xl">{profile.name.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            {isEditing && (
              <Button
                size="sm"
                variant="outline"
                className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full p-0 bg-transparent"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
              >
                {isUploading ? <Upload className="h-3 w-3 animate-spin" /> : <Camera className="h-3 w-3" />}
              </Button>
            )}
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
          </div>

          <div className="w-full max-w-sm">
            {isEditing ? (
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Dog's Name</label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter dog's name"
                    className="text-center"
                  />
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleSave} disabled={isSaving || !name.trim()} className="flex-1">
                    <Save className="h-4 w-4 mr-2" />
                    {isSaving ? "Saving..." : "Save"}
                  </Button>
                  <Button variant="outline" onClick={handleCancel} disabled={isSaving}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center">
                <h3 className="text-xl font-semibold">{profile.name}</h3>
                <p className="text-sm text-gray-600 mt-1">
                  Member since {new Date(profile.created_at).toLocaleDateString()}
                </p>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
