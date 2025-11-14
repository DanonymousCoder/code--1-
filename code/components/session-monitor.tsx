"use client"

import { useState, useEffect } from "react"
import { Clock, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"
import { getSessionTimeRemaining, formatTimeRemaining, logout, isSessionExpired } from "@/lib/auth-utils"
import { useToast } from "@/hooks/use-toast"

export function SessionMonitor() {
  const [timeRemaining, setTimeRemaining] = useState<number>(0)
  const [showWarning, setShowWarning] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  useEffect(() => {
    // Update every second
    const interval = setInterval(() => {
      const remaining = getSessionTimeRemaining()
      setTimeRemaining(remaining)

      // Show warning when 5 minutes or less remain
      if (remaining > 0 && remaining <= 5 * 60 * 1000) {
        setShowWarning(true)
      } else {
        setShowWarning(false)
      }

      // Session expired
      if (remaining <= 0 && isSessionExpired()) {
        clearInterval(interval)
        handleSessionExpired()
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  const handleSessionExpired = () => {
    toast({
      title: "Session expired",
      description: "Your session has expired. Please login again.",
      variant: "destructive",
    })
    
    logout()
    
    // Determine redirect path
    const isBusinessUser = window.location.pathname.includes("/business")
    router.push(isBusinessUser ? "/business-login" : "/user-login")
  }

  const handleLogout = () => {
    logout()
    const isBusinessUser = window.location.pathname.includes("/business")
    router.push(isBusinessUser ? "/business-login" : "/user-login")
  }

  if (timeRemaining <= 0) {
    return null
  }

  return (
    <div className="flex items-center gap-3">
      <div className={`flex items-center gap-2 text-sm ${showWarning ? "text-yellow-500" : "text-muted-foreground"}`}>
        <Clock className="h-4 w-4" />
        <span className="font-mono">{formatTimeRemaining(timeRemaining)}</span>
      </div>
      <Button variant="ghost" size="sm" onClick={handleLogout}>
        <LogOut className="h-4 w-4 mr-2" />
        Logout
      </Button>
    </div>
  )
}
