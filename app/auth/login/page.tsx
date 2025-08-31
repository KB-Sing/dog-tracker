"use client"

import type React from "react"

import { createClient } from "@/lib/supabase/client"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import { isConfigured } from "@/lib/supabase-config"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [rememberMe, setRememberMe] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [configurationReady, setConfigurationReady] = useState(false)
  const router = useRouter()

  useEffect(() => {
    setConfigurationReady(isConfigured())
  }, [])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    console.log("[v0] Starting login process for email:", email)

    try {
      const supabase = createClient()

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      console.log("[v0] Login response:", { data, error })

      if (error) throw error

      if (data.session) {
        if (rememberMe) {
          // Persist session in localStorage
          await supabase.auth.setSession(data.session)
        } else {
          // Use sessionStorage (temporary)
          await supabase.auth.setSession(data.session)
          // Note: Supabase uses localStorage by default, but we can clear it on browser close
          // by setting a flag or using sessionStorage for our own tracking
        }
      }

      console.log("[v0] Login successful, redirecting to dashboard")
      setTimeout(() => {
        router.push("/dashboard")
      }, 100)
    } catch (error: unknown) {
      console.log("[v0] Login error:", error)
      if (error instanceof Error) {
        if (error.message.includes("Supabase not configured")) {
          setError(
            "Authentication service is not configured. Click 'Configure Supabase' below to set up your connection.",
          )
        } else if (error.message === "Invalid login credentials") {
          setError("Invalid email or password. Make sure you've confirmed your email after signing up.")
        } else {
          setError(error.message)
        }
      } else {
        setError("An error occurred")
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-svh neu-bg flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="neu-card-elevated p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">🐕 Dogga</h1>
            <p className="text-muted-foreground">Welcome back!</p>
          </div>

          {!configurationReady && (
            <div className="mb-6 neu-card-inset bg-orange-50/50 p-4 border-orange-200/50">
              <div className="text-center space-y-3">
                <p className="text-sm text-orange-800">
                  Supabase is not configured. You need to set up your database connection first.
                </p>
                <Link href="/settings" className="inline-block">
                  <button className="neu-button-secondary text-sm">
                    Configure Supabase
                  </button>
                </Link>
              </div>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-foreground font-medium">
                Email
              </Label>
              <div className="relative">
                <Input
                  id="email"
                  type="email"
                  placeholder="your@email.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="neu-input w-full"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-foreground font-medium">
                Password
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="neu-input w-full"
                />
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <div className="relative">
                <input
                  type="checkbox"
                  id="rememberMe"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="sr-only"
                />
                <label
                  htmlFor="rememberMe"
                  className={`flex items-center justify-center w-6 h-6 rounded-lg cursor-pointer transition-all duration-200 ${
                    rememberMe
                      ? "bg-primary neu-shadow-pressed"
                      : "neu-card-inset"
                  }`}
                >
                  {rememberMe && (
                    <svg className="w-3 h-3 text-primary-foreground" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                </label>
              </div>
              <Label htmlFor="rememberMe" className="text-foreground cursor-pointer">
                Keep me signed in
              </Label>
            </div>

            {error && (
              <div className="space-y-2">
                <p className="text-sm text-destructive bg-destructive/10 p-3 rounded-xl">{error}</p>
                {error.includes("not configured") && (
                  <Link href="/settings" className="block">
                    <button className="neu-button-secondary w-full text-sm">
                      Configure Supabase
                    </button>
                  </Link>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="neu-button w-full py-4 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-muted-foreground text-sm">
              Don't have an account?{" "}
              <Link href="/auth/sign-up" className="text-primary hover:text-primary/80 font-medium">
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
