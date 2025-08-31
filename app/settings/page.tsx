"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { getSupabaseConfig, setSupabaseConfig, clearSupabaseConfig } from "@/lib/supabase-config"
import { useRouter } from "next/navigation"

export default function SettingsPage() {
  const [url, setUrl] = useState("")
  const [anonKey, setAnonKey] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState("")
  const [configured, setConfigured] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const config = getSupabaseConfig()
    if (config) {
      setUrl(config.url)
      setAnonKey(config.anonKey)
      setConfigured(true)
    }
  }, [])

  const handleSave = async () => {
    if (!url || !anonKey) {
      setMessage("Please fill in both URL and API key")
      return
    }

    setIsLoading(true)
    try {
      setSupabaseConfig({ url, anonKey })
      setMessage("Configuration saved successfully!")
      setConfigured(true)

      // Redirect to login after successful configuration
      setTimeout(() => {
        router.push("/auth/login")
      }, 1500)
    } catch (error) {
      setMessage("Failed to save configuration")
    } finally {
      setIsLoading(false)
    }
  }

  const handleClear = () => {
    clearSupabaseConfig()
    setUrl("")
    setAnonKey("")
    setConfigured(false)
    setMessage("Configuration cleared")
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-md mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold">Dogga Settings</h1>
          <p className="text-muted-foreground">Configure your Supabase connection</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Supabase Configuration</CardTitle>
            <CardDescription>
              Enter your Supabase project URL and API key to enable authentication and data storage.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="url">Project URL</Label>
              <Input
                id="url"
                placeholder="https://your-project.supabase.co"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="anonKey">Anonymous Key</Label>
              <Input
                id="anonKey"
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                value={anonKey}
                onChange={(e) => setAnonKey(e.target.value)}
                type="password"
              />
            </div>

            {message && (
              <Alert>
                <AlertDescription>{message}</AlertDescription>
              </Alert>
            )}

            <div className="flex gap-2">
              <Button onClick={handleSave} disabled={isLoading} className="flex-1">
                {isLoading ? "Saving..." : "Save Configuration"}
              </Button>
              {configured && (
                <Button onClick={handleClear} variant="outline">
                  Clear
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>How to find your Supabase credentials</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>1. Go to your Supabase dashboard</p>
            <p>2. Select your project</p>
            <p>3. Go to Settings → API</p>
            <p>4. Copy the "Project URL" and "anon public" key</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
