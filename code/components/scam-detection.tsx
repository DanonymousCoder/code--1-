"use client"

import { useState, useEffect } from "react"
import { AlertTriangle, Clock, MapPin, FileText, Shield, Flag, CheckCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { apiRequest } from "@/lib/api-client"
import type { SecurityAlert } from "@/lib/types"

export function ScamDetection() {
  const [alerts, setAlerts] = useState<SecurityAlert[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        setIsLoading(true)
        const response = await apiRequest<SecurityAlert[]>("/api/SecurityAlert/user", {
          method: "GET",
        })
        setAlerts(response || [])
      } catch (err: any) {
        // If endpoint doesn't exist (404), silently set empty alerts
        // This endpoint is not yet implemented in the backend
        if (err.statusCode === 404) {
          setAlerts([])
        } else {
          toast({
            title: "Error loading alerts",
            description: err.message,
            variant: "destructive",
          })
        }
      } finally {
        setIsLoading(false)
      }
    }

    fetchAlerts()
  }, [toast])

  const handleBlockIP = async (alertId: string) => {
    try {
      await apiRequest(`/api/SecurityAlert/${alertId}/block-ip`, {
        method: "POST",
      })

      toast({
        title: "IP blocked",
        description: "The IP address has been blocked permanently",
      })

      setAlerts(alerts.map((a) => (a.id === alertId ? { ...a, status: "resolved" } : a)))
    } catch (err: any) {
      // Handle endpoint not implemented
      if (err.statusCode === 404) {
        toast({
          title: "Feature not available",
          description: "This security feature is not yet implemented on the backend",
          variant: "destructive",
        })
      } else {
        toast({
          title: "Error blocking IP",
          description: err.message,
          variant: "destructive",
        })
      }
    }
  }

  const handleMarkSafe = async (alertId: string) => {
    try {
      await apiRequest(`/api/SecurityAlert/${alertId}/resolve`, {
        method: "POST",
      })

      toast({
        title: "Alert marked as safe",
        description: "This alert has been marked as safe",
      })

      setAlerts(alerts.map((a) => (a.id === alertId ? { ...a, status: "resolved" } : a)))
    } catch (err: any) {
      // Handle endpoint not implemented
      if (err.statusCode === 404) {
        toast({
          title: "Feature not available",
          description: "This security feature is not yet implemented on the backend",
          variant: "destructive",
        })
      } else {
        toast({
          title: "Error updating alert",
          description: err.message,
          variant: "destructive",
        })
      }
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">Scam Detection Alerts</h1>
        <p className="text-muted-foreground">Loading alerts...</p>
      </div>
    )
  }

  if (alerts.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">Scam Detection Alerts</h1>
        <p className="text-muted-foreground">No security alerts at this time</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {alerts.map((alert) => (
        <div key={alert.id} className="space-y-6">
          {/* Alert Banner */}
          <Card className="p-4 border-destructive bg-destructive/10">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-full bg-destructive/20">
                <AlertTriangle className="h-5 w-5 text-destructive" />
              </div>
              <div>
                <h3 className="font-semibold text-destructive">{alert.title}</h3>
                <p className="text-sm text-muted-foreground mt-1">{alert.description}</p>
              </div>
            </div>
          </Card>

          {/* Main Content Grid */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* AI Captured Evidence */}
            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">AI Captured Evidence</h2>
                <Badge variant="destructive">High Risk</Badge>
              </div>

              {/* Security Camera Image */}
              {alert.evidence?.imageUrl && (
                <div className="relative rounded-lg overflow-hidden bg-muted aspect-video">
                  <img
                    src={alert.evidence.imageUrl || "/placeholder.svg"}
                    alt="Security camera footage"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-3 left-3 flex items-center gap-2">
                    <Badge variant="destructive" className="bg-red-600">
                      LIVE CAPTURE
                    </Badge>
                    <Badge variant="secondary">CAM-01</Badge>
                  </div>
                </div>
              )}

              {/* AI Analysis */}
              <div className="space-y-2">
                <h3 className="font-medium">AI Analysis</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Facial recognition did not match any authorized users. Device fingerprint is unknown. Multiple failed
                  authentication attempts detected.
                </p>
              </div>
            </Card>

            {/* Incident Details */}
            <div className="space-y-6">
              <Card className="p-6 space-y-4">
                <h2 className="text-xl font-semibold">Incident Details</h2>

                {/* Timestamp */}
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Clock className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">Timestamp</p>
                    <p className="text-sm text-muted-foreground">{alert.timestamp}</p>
                  </div>
                </div>

                {/* Location */}
                {alert.evidence?.location && (
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <MapPin className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">Approximate Location</p>
                      <p className="text-sm text-muted-foreground">{alert.evidence.location}</p>
                      <p className="text-xs text-muted-foreground">IP: {alert.evidence.ipAddress}</p>
                    </div>
                  </div>
                )}

                {/* Data Targeted */}
                {alert.evidence?.targetedFiles && (
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <FileText className="h-5 w-5 text-primary" />
                    </div>
                    <div className="space-y-2 flex-1">
                      <p className="font-medium">Data Targeted</p>
                      <div className="space-y-1">
                        {alert.evidence.targetedFiles.map((file) => (
                          <div key={file} className="flex items-center justify-between p-2 rounded bg-muted/50">
                            <span className="text-sm">{file}</span>
                            <span className="text-xs text-muted-foreground">Encrypted</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Attack Method */}
                {alert.evidence?.attackMethod && (
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-destructive/10">
                      <AlertTriangle className="h-5 w-5 text-destructive" />
                    </div>
                    <div>
                      <p className="font-medium">Attack Method</p>
                      <p className="text-sm text-muted-foreground">{alert.evidence.attackMethod}</p>
                    </div>
                  </div>
                )}
              </Card>

              {/* Take Action */}
              <Card className="p-6 space-y-4">
                <h2 className="text-xl font-semibold">Take Action</h2>

                <div className="space-y-2">
                  <Button
                    variant="destructive"
                    className="w-full justify-start"
                    size="lg"
                    onClick={() => handleBlockIP(alert.id)}
                  >
                    <Shield className="mr-2 h-5 w-5" />
                    Block IP Address Permanently
                  </Button>
                  <Button variant="outline" className="w-full justify-start bg-transparent" size="lg">
                    <Flag className="mr-2 h-5 w-5" />
                    Report to Authorities
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start bg-transparent"
                    size="lg"
                    onClick={() => handleMarkSafe(alert.id)}
                  >
                    <CheckCircle className="mr-2 h-5 w-5" />
                    Allow Temporarily (Not Recommended)
                  </Button>
                </div>
              </Card>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
