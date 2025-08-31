import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { UserProfileForm } from "@/components/user-profile-form"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export default async function UserProfilePage() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  const { data: userProfileData } = await supabase
    .from("user_profiles")
    .select("*")
    .eq("user_id", data.user.id)
    .maybeSingle()

  let userProfile = userProfileData

  if (!userProfile) {
    console.log("[v0] No user profile found, creating fallback for form:", data.user.id)
    userProfile = {
      user_id: data.user.id,
      display_name: data.user.email?.split("@")[0] || "New User",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/dashboard">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">👤 User Profile</h1>
            <p className="text-gray-600">Manage your account settings</p>
          </div>
        </div>

        <UserProfileForm userProfile={userProfile} userEmail={data.user.email || ""} />
      </div>
    </div>
  )
}
