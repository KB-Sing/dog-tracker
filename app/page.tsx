import Link from "next/link"

export default async function HomePage() {
  return (
    <div className="min-h-screen neu-bg flex items-center justify-center p-4">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-foreground mb-2">🐕 Dogga</h1>
          <p className="text-lg text-muted-foreground">Track your dog's adventures</p>
        </div>

        <div className="neu-card p-8">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-semibold text-foreground mb-2">Welcome to Dogga</h2>
            <p className="text-muted-foreground">GPS tracking for your dog's walks and runs, just like Strava for pets!</p>
          </div>
          
          <div className="space-y-4">
            <div className="grid gap-3">
              <Link href="/dashboard">
                <button className="neu-button w-full">
                  Try Demo Dashboard
                </button>
              </Link>
              <Link href="/auth/login">
                <button className="neu-button-secondary w-full">
                  Sign In (Optional)
                </button>
              </Link>
            </div>

            <div className="text-center text-sm text-muted-foreground">
              <p>Track walks • Monitor distance • Share adventures</p>
              <p className="mt-2 text-xs">Demo mode - no login required!</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
