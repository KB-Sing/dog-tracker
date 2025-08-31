import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { DogProfile } from "@/components/dog-profile"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export default async function ProfilePage() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect("/auth/login")
  }

  // Fetch the dog profile (there should only be one)
  const { data: profile, error: profileError } = await supabase.from("dog_profile").select("*").single()

  if (profileError) {
    console.error("Error fetching dog profile:", profileError)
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
            <h1 className="text-3xl font-bold text-gray-900">🐕 Dog Profile</h1>
            <p className="text-gray-600">Manage your furry friend's information</p>
          </div>
        </div>

        <DogProfile profile={profile} />
      </div>
    </div>
  )
}
