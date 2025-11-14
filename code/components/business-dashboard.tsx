"use client"

import { useState, useEffect } from "react"
import { Users, FileText, CheckCircle, Clock, TrendingUp, Eye, Shield, ArrowRight } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { apiRequest } from "@/lib/api-client"
import type { BusinessStats, PendingRequest, AuditLogEntry } from "@/lib/types"

export function BusinessDashboard() {
  const [stats, setStats] = useState<BusinessStats | null>(null)
  const [pendingRequests, setPendingRequests] = useState<PendingRequest[]>([])
  const [auditLog, setAuditLog] = useState<AuditLogEntry[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setIsLoading(true)
        
        // These endpoints are not yet implemented in the backend
        // For now, we'll use fallback data or handle 404 errors gracefully
        const results = await Promise.allSettled([
          apiRequest<BusinessStats>("/api/Business/stats", { method: "GET" }),
          apiRequest<PendingRequest[]>("/api/Business/pending-requests", { method: "GET" }),
          apiRequest<AuditLogEntry[]>("/api/Business/audit-log", { method: "GET" }),
        ])

        // Handle stats
        if (results[0].status === "fulfilled") {
          setStats(results[0].value)
        } else {
          // Set default stats if endpoint not available
          setStats({
            activeUsers: 0,
            dataRequests: 0,
            complianceScore: 0,
            pendingRequests: 0,
          })
        }

        // Handle pending requests
        if (results[1].status === "fulfilled") {
          setPendingRequests(results[1].value || [])
        } else {
          setPendingRequests([])
        }

        // Handle audit log
        if (results[2].status === "fulfilled") {
          setAuditLog(results[2].value || [])
        } else {
          setAuditLog([])
        }
      } catch (err: any) {
        toast({
          title: "Error loading dashboard",
          description: err.message,
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }

    fetchDashboardData()
  }, [toast])

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Business Dashboard</h1>
          <p className="text-muted-foreground">Loading dashboard data...</p>
        </div>
      </div>
    )
  }

  const statsData = [
    {
      title: "Active Users",
      value: stats?.activeUsers.toString() || "0",
      icon: Users,
      trend: "up",
    },
    {
      title: "Data Requests",
      value: stats?.dataRequests.toString() || "0",
      icon: FileText,
      trend: null,
    },
    {
      title: "Compliance Score",
      value: `${stats?.complianceScore || 0}%`,
      icon: CheckCircle,
      trend: null,
    },
    {
      title: "Pending Requests",
      value: stats?.pendingRequests.toString() || "0",
      icon: Clock,
      trend: null,
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Acme Corporation</h1>
        <p className="text-muted-foreground">Manage data access and compliance</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statsData.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title} className="p-6">
              <div className="flex items-start justify-between">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Icon className="h-6 w-6 text-primary" />
                </div>
                {stat.trend && <TrendingUp className="h-4 w-4 text-green-500" />}
              </div>
              <div className="mt-4 space-y-1">
                <p className="text-3xl font-bold">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.title}</p>
              </div>
            </Card>
          )
        })}
      </div>

      {/* Pending Requests and Audit Log */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Pending Requests */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Pending Requests</h2>
            <Button variant="ghost" size="sm">
              View All
            </Button>
          </div>

          <div className="space-y-3">
            {pendingRequests.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No pending requests</p>
            ) : (
              pendingRequests.map((request) => (
                <div
                  key={request.id}
                  className="flex items-center gap-3 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                >
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Clock className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">{request.userName}</p>
                    <p className="text-xs text-muted-foreground truncate">{request.fileName}</p>
                    <p className="text-xs text-muted-foreground">{request.timestamp}</p>
                  </div>
                  <Button variant="ghost" size="icon">
                    <Eye className="h-4 w-4" />
                  </Button>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Audit Log */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Audit Log</h2>
            <Button variant="ghost" size="sm">
              Export
            </Button>
          </div>

          <div className="space-y-3">
            {auditLog.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No audit log entries</p>
            ) : (
              auditLog.map((log) => (
                <div key={log.id} className="flex items-center gap-3 p-3 rounded-lg border bg-card">
                  <div className={`p-2 rounded-lg ${log.status === "success" ? "bg-green-500/10" : "bg-red-500/10"}`}>
                    {log.status === "success" ? (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    ) : (
                      <Shield className="h-4 w-4 text-red-500" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">{log.action}</p>
                    <p className="text-xs text-muted-foreground">
                      {log.userName} • {log.fileName}
                    </p>
                    <p className="text-xs text-muted-foreground">{log.timestamp}</p>
                  </div>
                  <Badge variant={log.status === "success" ? "default" : "destructive"} className="text-xs">
                    {log.status === "success" ? "Success" : "Blocked"}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Compliance Card */}
      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-lg bg-primary/10">
              <Shield className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold text-lg">Compliance & Verification</h3>
              <p className="text-sm text-muted-foreground">View badges, certifications, and audit trail</p>
            </div>
          </div>
          <Button>
            View Details
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </Card>
    </div>
  )
}
