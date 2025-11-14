import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Shield } from "lucide-react"

export function Navigation() {
  return (
    <nav className="sticky top-0 z-50 w-full pt-2 sm:pt-4 md:pt-6 pb-2 sm:pb-3 md:pb-4 bg-transparent">
      <div className="mx-auto w-[98%] sm:w-[95%] md:w-[90%] lg:w-[85%] max-w-[1400px] flex h-16 sm:h-20 md:h-24 lg:h-26 items-center justify-between px-4 sm:px-6 md:px-10 lg:px-16 rounded-full border border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 shadow-md sm:shadow-lg">
        <div className="flex items-center gap-1 sm:gap-2">
          <Shield className="h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6 lg:h-8 lg:w-8 text-primary" />
          <span className="text-sm sm:text-base md:text-xl lg:text-2xl xl:text-4xl font-semibold">VaultIQ</span>
        </div>

        <div className="hidden lg:flex items-center gap-4 xl:gap-8">
          <Link
            href="#about"
            className="text-sm lg:text-base xl:text-xl font-medium text-foreground/80 hover:text-foreground transition-colors"
          >
            About
          </Link>
          <Link href="#faq" className="text-sm lg:text-base xl:text-xl font-medium text-foreground/80 hover:text-foreground transition-colors">
            FAQ
          </Link>
          <Link
            href="#policy"
            className="text-sm lg:text-base xl:text-xl font-medium text-foreground/80 hover:text-foreground transition-colors"
          >
            Policy
          </Link>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <Button asChild className="rounded-full px-2 py-1.5 sm:px-3 sm:py-2 md:px-6 md:py-6 lg:px-8 lg:py-8 text-[10px] sm:text-xs md:text-sm lg:text-base xl:text-xl">
            <Link href="/user-login">User login</Link>
          </Button>
          <Button variant="outline" asChild className="hidden sm:flex rounded-full px-2 py-1.5 sm:px-3 sm:py-2 md:px-6 md:py-6 lg:px-8 lg:py-8 text-[10px] sm:text-xs md:text-sm lg:text-base xl:text-xl">
            <Link href="/business-login">Business Login</Link>
          </Button>
        </div>
      </div>
    </nav>
  )
}
