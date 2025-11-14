"use client"

import { useState, useEffect } from "react"
import { FileText, Clock, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { apiRequest } from "@/lib/api-client"
import type { AccessRequest } from "@/lib/types"

const durations = ["1", "24", "168", "720"] // hours

export function AccessManagement() {
  const [requests, setRequests] = useState<AccessRequest[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedDuration, setSelectedDuration] = useState<{ [key: string]: string }>({})
  const { toast } = useToast()

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        setIsLoading(true)
        const response = await apiRequest<AccessRequest[]>("/api/DataRequest/user", {
          method: "GET",
        })
        
        // Ensure response is an array
        const requestsArray = Array.isArray(response) ? response : []
        setRequests(requestsArray)
      } catch (err: any) {
        toast({
          title: "Error loading requests",
          description: err.message,
          variant: "destructive",
        })
        setRequests([]) // Set empty array on error
      } finally {
        setIsLoading(false)
      }
    }

    fetchRequests()
  }, [toast])

  const handleApprove = async (requestId: string) => {
    const duration = selectedDuration[requestId]
    if (!duration) {
      toast({
        title: "Please select a duration",
        description: "Choose how long access should be granted",
        variant: "destructive",
      })
      return
    }

    try {
      await apiRequest("/api/DataRequest/update-status", {
        method: "PUT",
        body: JSON.stringify({
          requestId,
          status: "approved",
        }),
      })

      toast({
        title: "Request approved",
        description: "Access has been granted",
      })

      setRequests(requests.map((r) => (r.id === requestId ? { ...r, status: "approved" } : r)))
    } catch (err: any) {
      toast({
        title: "Error approving request",
        description: err.message,
        variant: "destructive",
      })
    }
  }

  const handleDeny = async (requestId: string) => {
    try {
      await apiRequest("/api/DataRequest/update-status", {
        method: "PUT",
        body: JSON.stringify({
          requestId,
          status: "denied",
        }),
      })

      toast({
        title: "Request denied",
        description: "The access request has been denied",
      })

      setRequests(requests.map((r) => (r.id === requestId ? { ...r, status: "denied" } : r)))
    } catch (err: any) {
      toast({
        title: "Error denying request",
        description: err.message,
        variant: "destructive",
      })
    }
  }

  const pendingRequests = Array.isArray(requests) ? requests.filter((r) => r.status === "pending") : []

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Access Requests</h1>
          <p className="text-muted-foreground">Review and manage data access requests</p>
        </div>
        <p className="text-muted-foreground">Loading requests...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Access Requests</h1>
        <p className="text-muted-foreground">Review and manage data access requests</p>
      </div>

      {/* Access Requests */}
      <div className="space-y-4">
        {pendingRequests.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">No pending access requests</p>
        ) : (
          pendingRequests.map((request) => (
            <Card key={request.id} className="p-6 space-y-4">
              {/* Header */}
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-lg">{request.requesterName}</h3>
                  <p className="text-sm text-muted-foreground">{request.company}</p>
                </div>
                <Badge variant="secondary">Pending</Badge>
              </div>

              {/* Requested File */}
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <div className="p-2 rounded bg-primary/10">
                  <FileText className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium">{request.fileName}</p>
                  <p className="text-xs text-muted-foreground">Requested file</p>
                </div>
              </div>

              {/* Purpose */}
              <div className="space-y-1">
                <p className="text-sm font-medium">Purpose</p>
                <p className="text-sm text-muted-foreground">{request.purpose}</p>
              </div>

              {/* Timestamps */}
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  <span>Requested {request.requestedAt}</span>
                </div>
                <div className="flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" />
                  <span>Expires in {request.expiresIn}</span>
                </div>
              </div>

              {/* Set Access Duration */}
              <div className="space-y-3">
                <p className="text-sm font-medium">Set Access Duration</p>
                <div className="grid grid-cols-4 gap-2">
                  {durations.map((hours) => {
                    const label =
                      hours === "1" ? "1 hour" : hours === "24" ? "24 hours" : hours === "168" ? "7 days" : "30 days"
                    return (
                      <Button
                        key={hours}
                        variant={selectedDuration[request.id] === hours ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSelectedDuration({ ...selectedDuration, [request.id]: hours })}
                      >
                        {label}
                      </Button>
                    )
                  })}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-2">
                <Button variant="outline" className="flex-1 bg-transparent" onClick={() => handleDeny(request.id)}>
                  <AlertCircle className="mr-2 h-4 w-4" />
                  Deny
                </Button>
                <Button className="flex-1" onClick={() => handleApprove(request.id)}>
                  <Clock className="mr-2 h-4 w-4" />
                  Approve
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
