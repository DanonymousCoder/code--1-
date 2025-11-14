import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"

export function FinalCTA() {
  return (
    <section className="py-20 sm:py-32">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-accent/20 to-accent/5 border border-accent/20">
          <div className="relative px-6 py-16 sm:px-12 sm:py-20 lg:px-16">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl mb-6 text-balance">
                Ready to streamline your workflow?
              </h2>
              <p className="text-lg text-muted-foreground mb-8 text-balance">
                Join thousands of teams already using StreamLine to build better products faster.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Button size="lg" className="w-full sm:w-auto">
                  Get Started Free
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                <Button size="lg" variant="outline" className="w-full sm:w-auto bg-transparent">
                  Schedule a Demo
                </Button>
              </div>
              <p className="mt-6 text-sm text-muted-foreground">
                Start your 14-day free trial today. No credit card required.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
