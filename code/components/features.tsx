import { Lock, Eye, Bell, ShieldCheck } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

const features = [
  {
    icon: Lock,
    title: "Encrypted Vault",
    description: "Store your sensitive data with military-grade encryption and instant access control.",
  },
  {
    icon: Eye,
    title: "Access Monitoring",
    description: "Track who accesses your data in real-time with detailed audit logs and alerts.",
  },
  {
    icon: Bell,
    title: "Intrusion Alerts",
    description: "Get instant notifications with AI-powered threat detection and visual evidence.",
  },
  {
    icon: ShieldCheck,
    title: "Privacy Score",
    description: "Monitor your security posture with actionable insights and recommendations.",
  },
]

export function Features() {
  return (
    <section id="features" className="py-20 sm:py-32">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 max-w-7xl mx-auto">
          {features.map((feature) => (
            <Card key={feature.title} className="border-border bg-card hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10">
                  <feature.icon className="h-7 w-7 text-primary" />
                </div>
                <h3 className="mb-2 text-xl font-semibold">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
