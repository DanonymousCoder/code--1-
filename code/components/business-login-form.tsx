"use client"

import type React from "react"
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Shield, Mail, Lock, MoreHorizontal } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { apiRequest } from "@/lib/api-client"
import { setPendingVerificationEmail, setEmailVerified, isEmailVerified, setLoginTimestamp } from "@/lib/auth-utils"
import type { AuthResponse } from "@/lib/types"

export function BusinessLoginForm() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    try {
      console.log("Business login attempt for:", email);
      
      const response = await apiRequest<AuthResponse>("/api/BusinessAuth/login", {
        method: "POST",
        body: JSON.stringify({ businessEmail: email, password }),
      })

      console.log("Business login response received:", {
        hasAccessToken: !!response.accessToken,
        hasToken: !!response.token,
        hasRefreshToken: !!response.refreshToken,
        hasUser: !!response.user,
        responseKeys: Object.keys(response)
      });

      // Login successful - store tokens
      // Backend uses 'accessToken' instead of 'token'
      const authToken = response.accessToken || response.token
      const refreshToken = response.refreshToken
      
      if (!authToken) {
        console.error("No auth token in response!");
        throw new Error("No authentication token received")
      }

      console.log("Storing business auth token:", {
        tokenLength: authToken.length,
        tokenPreview: `${authToken.substring(0, 20)}...`,
        hasRefreshToken: !!refreshToken
      });

      localStorage.setItem("authToken", authToken)
      if (refreshToken) {
        localStorage.setItem("refreshToken", refreshToken)
      }
      
      // Set login timestamp for session tracking (1 hour session)
      setLoginTimestamp()
      
      // Verify token was stored
      const storedToken = localStorage.getItem("authToken");
      console.log("Business token stored successfully:", !!storedToken);
      console.log("Business session started at:", new Date().toLocaleTimeString(), "- Valid for 1 hour");
      
      // Create a minimal user object if not provided
      const user = response.user || {
        id: response.id || "",
        businessEmail: email,
        contactName: "",
        companyName: "",
        emailVerified: true, // If login succeeded, email is verified
        createdAt: new Date().toISOString()
      }
      
      localStorage.setItem("businessUser", JSON.stringify(user))
      setEmailVerified(true)

      toast({
        title: "Login successful",
        description: "Welcome back to VaultIQ Business",
      })

      router.push("/business/dashboard")
    } catch (err: any) {
      const errorMessage = err.message || ""
      const statusCode = err.statusCode
      
      // Backend returns 401 for unverified emails - redirect to verification
      if (statusCode === 401 || errorMessage.toLowerCase().includes("not verified")) {
        setPendingVerificationEmail(email)
        setEmailVerified(false)
        
        toast({
          title: "Email not verified",
          description: "Redirecting to verification page...",
        })
        
        // Redirect after short delay
        setTimeout(() => {
          router.push(`/verify-business-email?email=${encodeURIComponent(email)}`)
        }, 1500)
        return
      }
      
      // Other login errors
      setError(errorMessage || "Login failed. Please try again.")
      toast({
        title: "Login failed",
        description: errorMessage || "Invalid email or password",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="w-full max-w-md space-y-8">
      {/* Logo and Title */}
      <div className="flex flex-col items-center text-center space-y-4">
        <div className="flex items-center gap-2">
          <Shield className="h-8 w-8 text-primary" />
          <span className="text-2xl font-semibold">VaultIQ</span>
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Business Login</h1>
          <p className="text-muted-foreground">Access your organization's dashboard</p>
        </div>
      </div>

      {/* Login Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
            {error}
          </div>
        )}

        {/* Business Email Field */}
        <div className="space-y-2">
          <Label htmlFor="email">Business Email</Label>
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              <Mail className="h-4 w-4" />
            </div>
            <Input
              id="email"
              type="email"
              placeholder="contact@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pl-10 pr-10"
              required
              disabled={isLoading}
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Email options"
              disabled={isLoading}
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Password Field */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link href="/forgot-password" className="text-sm text-primary hover:underline">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              <Lock className="h-4 w-4" />
            </div>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pl-10 pr-10"
              required
              disabled={isLoading}
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Password options"
              disabled={isLoading}
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>
          </div>
        </div>

        <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
          {isLoading ? "Signing in..." : "Sign In"}
        </Button>
      </form>

      {/* Sign Up Link */}
      <p className="text-center text-sm text-muted-foreground">
        Don't have an account?{" "}
        <Link href="/business-signup" className="text-primary hover:underline font-medium">
          Create business account
        </Link>
      </p>
    </div>
  )
}
