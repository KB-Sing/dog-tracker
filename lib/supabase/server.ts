import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { getSupabaseConfig } from "../supabase-config"

export async function createClient() {
  const cookieStore = await cookies()

  const config = getSupabaseConfig()

  if (!config) {
    console.error("[v0] Server: Supabase not configured")

    // Return a mock client for server-side
    return {
      auth: {
        getUser: () => Promise.resolve({ data: { user: null }, error: new Error("Supabase not configured") }),
      },
      from: () => ({
        select: () => Promise.reject(new Error("Supabase not configured - go to Settings to configure")),
        insert: () => Promise.reject(new Error("Supabase not configured - go to Settings to configure")),
        update: () => Promise.reject(new Error("Supabase not configured - go to Settings to configure")),
        delete: () => Promise.reject(new Error("Supabase not configured - go to Settings to configure")),
      }),
    } as any
  }

  return createServerClient(config.url, config.anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
        } catch {
          // The "setAll" method was called from a Server Component.
          // This can be ignored if you have middleware refreshing
          // user sessions.
        }
      },
    },
  })
}
