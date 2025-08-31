export interface SupabaseConfig {
  url: string
  anonKey: string
}

export function getSupabaseConfig(): SupabaseConfig | null {
  // First try environment variables
  const envUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const envKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (envUrl && envKey) {
    return { url: envUrl, anonKey: envKey }
  }

  // Fallback to localStorage (client-side only)
  if (typeof window !== "undefined") {
    const storedConfig = localStorage.getItem("supabase-config")
    if (storedConfig) {
      try {
        return JSON.parse(storedConfig)
      } catch {
        localStorage.removeItem("supabase-config")
      }
    }
  }

  return null
}

export function setSupabaseConfig(config: SupabaseConfig): void {
  if (typeof window !== "undefined") {
    localStorage.setItem("supabase-config", JSON.stringify(config))
  }
}

export function clearSupabaseConfig(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem("supabase-config")
  }
}

export function isConfigured(): boolean {
  return getSupabaseConfig() !== null
}
