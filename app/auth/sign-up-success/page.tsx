import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function SignUpSuccessPage() {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <div className="flex flex-col gap-6">
          <div className="text-center">
            <h1 className="text-2xl font-bold">🐕 Dogga</h1>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Account Created! 🎉</CardTitle>
              <CardDescription>You're ready to start tracking adventures</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Your Dogga account has been created successfully. You can now sign in and start tracking your dog's
                activities!
              </p>
              <div className="text-center">
                <Button asChild variant="outline" className="w-full bg-transparent">
                  <Link href="/auth/login">Sign In Now</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
