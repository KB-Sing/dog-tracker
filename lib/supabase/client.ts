import { createBrowserClient } from "@supabase/ssr"
import { getSupabaseConfig } from "../supabase-config"

export function createClient() {
  const config = getSupabaseConfig()

  if (!config) {
    console.error("[v0] Supabase not configured. Please configure it in Settings.")

    // Return a mock client that throws helpful errors
    return {
      auth: {
        signInWithPassword: () => Promise.reject(new Error("Supabase not configured - go to Settings to configure")),
        signUp: () => Promise.reject(new Error("Supabase not configured - go to Settings to configure")),
        signOut: () => Promise.reject(new Error("Supabase not configured - go to Settings to configure")),
        getUser: () => Promise.resolve({ data: { user: null }, error: null }),
        onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      },
      from: () => ({
        select: () => Promise.reject(new Error("Supabase not configured - go to Settings to configure")),
        insert: () => Promise.reject(new Error("Supabase not configured - go to Settings to configure")),
        update: () => Promise.reject(new Error("Supabase not configured - go to Settings to configure")),
        delete: () => Promise.reject(new Error("Supabase not configured - go to Settings to configure")),
      }),
    } as any
  }

  return createBrowserClient(config.url, config.anonKey)
}
