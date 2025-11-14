import { Button } from "@/components/ui/button"
import Link from "next/link"

export function Hero() {
  return (
    <section className="relative overflow-hidden py-20 sm:py-32">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-4 py-1.5 text-sm text-muted-foreground">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-75"></span>
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent"></span>
            </span>
            Now in public beta
          </div>

          <h1 className="mb-6 text-5xl font-bold tracking-tight text-balance sm:text-6xl lg:text-7xl">
            Take over your Cybersecurity and Data control.
          </h1>

          <p className="mb-10 text-lg text-muted-foreground text-balance sm:text-xl leading-relaxed max-w-3xl mx-auto">
            Access and control your digital life with intelligent data protection, real-time intrusion alerts, and
            granular access management.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button asChild className="w-full sm:w-auto rounded-full px-6 py-6 sm:px-8 sm:py-8 text-base sm:text-lg lg:text-xl">
              <Link href="/user-login">User login</Link>
            </Button>
            <Button variant="outline" asChild className="w-full sm:w-auto rounded-full px-6 py-6 sm:px-8 sm:py-8 text-base sm:text-lg lg:text-xl">
              <Link href="/business-login">Business Login</Link>
            </Button>
          </div>

          <p className="mt-6 text-sm text-muted-foreground">
            No credit card required • 14-day free trial • Cancel anytime
          </p>
        </div>
      </div>

      {/* Background decoration */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-0 -translate-x-1/2 blur-3xl opacity-20">
          <div className="aspect-[1155/678] w-[72.1875rem] bg-gradient-to-tr from-accent to-primary" />
        </div>
      </div>
    </section>
  )
}
