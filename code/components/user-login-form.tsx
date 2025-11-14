"use client"

import type React from "react"
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Shield, Mail, Lock, Fingerprint, MoreHorizontal } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { apiRequest } from "@/lib/api-client"
import { setPendingVerificationEmail, setEmailVerified, isEmailVerified, setLoginTimestamp } from "@/lib/auth-utils"
import type { AuthResponse } from "@/lib/types"

export function UserLoginForm() {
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
      console.log("Login attempt for:", email);
      
      const response = await apiRequest<AuthResponse>("/api/UserAuth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      })

      console.log("Login response received:", {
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

      console.log("Storing auth token:", {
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
      console.log("Token stored successfully:", !!storedToken);
      console.log("Session started at:", new Date().toLocaleTimeString(), "- Valid for 1 hour");
      
      // Create a minimal user object if not provided
      const user = response.user || {
        id: response.id || "",
        email: email,
        fullName: "",
        emailVerified: true, // If login succeeded, email is verified
        createdAt: new Date().toISOString()
      }
      
      localStorage.setItem("user", JSON.stringify(user))
      setEmailVerified(true)

      toast({
        title: "Login successful",
        description: "Welcome back to VaultIQ",
      })

      router.push("/dashboard/vault")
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
          router.push(`/verify-email?email=${encodeURIComponent(email)}`)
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
          <h1 className="text-3xl font-bold tracking-tight">Welcome back</h1>
          <p className="text-muted-foreground">Sign in to access your secure vault</p>
        </div>
      </div>

      {/* Login Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
            {error}
          </div>
        )}

        {/* Email Field */}
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <div className="relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              <Mail className="h-4 w-4" />
            </div>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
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

        {/* Divider */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted-foreground">Or continue with</span>
          </div>
        </div>

        {/* Biometric Login */}
        <Button type="button" variant="outline" className="w-full bg-transparent" size="lg" disabled={isLoading}>
          <Fingerprint className="mr-2 h-5 w-5" />
          Biometric Login
        </Button>
      </form>

      {/* Sign Up Link */}
      <p className="text-center text-sm text-muted-foreground">
        Don't have an account?{" "}
        <Link href="/user-signup" className="text-primary hover:underline font-medium">
          Sign up
        </Link>
      </p>
    </div>
  )
}
