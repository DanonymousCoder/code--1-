"use client"

import type React from "react"
import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Shield, Mail, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { apiRequest } from "@/lib/api-client"
import { getPendingVerificationEmail, setPendingVerificationEmail, setEmailVerified, getUser } from "@/lib/auth-utils"
import type { VerifyEmailResponse, ResendTokenResponse } from "@/lib/types"

export function VerifyEmailForm() {
  const searchParams = useSearchParams()
  const [email, setEmail] = useState("")
  const [token, setToken] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isResending, setIsResending] = useState(false)
  const [error, setError] = useState("")
  const [isVerified, setIsVerified] = useState(false)
  const router = useRouter()
  const { toast } = useToast()

  useEffect(() => {
    // Get email from URL params or localStorage
    const emailParam = searchParams.get("email")
    const pendingEmail = getPendingVerificationEmail()
    
    if (emailParam) {
      setEmail(emailParam)
      setPendingVerificationEmail(emailParam)
    } else if (pendingEmail) {
      setEmail(pendingEmail)
    }
  }, [searchParams])

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!email || !token) {
      setError("Please provide both email and verification token")
      toast({
        title: "Validation error",
        description: "Email and token are required",
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)

    try {
      // Trim whitespace from token in case user copied it with spaces
      const cleanToken = token.trim();
      const cleanEmail = email.trim();
      
      console.log("Verifying user email:", { 
        email: cleanEmail, 
        token: cleanToken,
        tokenLength: cleanToken.length,
        emailLength: cleanEmail.length
      });
      
      // Clear any existing auth token before verification
      // (user hasn't logged in yet, so we shouldn't send auth header)
      const existingToken = localStorage.getItem("authToken");
      if (existingToken) {
        console.log("Temporarily removing auth token for verification");
        localStorage.removeItem("authToken");
      }
      
      const response = await apiRequest<VerifyEmailResponse>("/api/UserAuth/verify-email", {
        method: "POST",
        body: JSON.stringify({ email: cleanEmail, token: cleanToken }),
      })

      console.log("Verification response:", response);
      
      // Restore auth token if it existed
      if (existingToken) {
        localStorage.setItem("authToken", existingToken);
      }

      // Mark as verified in localStorage
      setEmailVerified(true)
      setIsVerified(true)
      setPendingVerificationEmail(null)

      // If user object exists in localStorage, update it
      const user = getUser()
      if (user) {
        user.emailVerified = true
        localStorage.setItem("user", JSON.stringify(user))
      }

      toast({
        title: "Email verified!",
        description: response.message || "Your account has been verified successfully",
      })

      // Redirect to login after a brief delay
      setTimeout(() => {
        router.push("/user-login")
      }, 2000)
    } catch (err: any) {
      console.error("Verification error:", err);
      setError(err.message || "Verification failed. Please check your token.")
      toast({
        title: "Verification failed",
        description: err.message || "Invalid or expired token",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleResendToken = async () => {
    if (!email) {
      toast({
        title: "Email required",
        description: "Please enter your email address",
        variant: "destructive",
      })
      return
    }

    setIsResending(true)
    setError("")

    try {
      const response = await apiRequest<ResendTokenResponse>(`/api/UserAuth/resend-token?email=${encodeURIComponent(email)}`, {
        method: "POST",
      })

      toast({
        title: "Token sent!",
        description: response.message || "A new verification token has been sent to your email",
      })
    } catch (err: any) {
      toast({
        title: "Failed to resend",
        description: err.message || "Could not resend verification token",
        variant: "destructive",
      })
    } finally {
      setIsResending(false)
    }
  }

  if (isVerified) {
    return (
      <div className="w-full max-w-md space-y-8">
        <div className="flex flex-col items-center text-center space-y-4">
          <div className="p-4 rounded-full bg-green-500/10">
            <CheckCircle2 className="h-16 w-16 text-green-500" />
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">Email Verified!</h1>
            <p className="text-muted-foreground">
              Your account has been successfully verified. Redirecting you to login...
            </p>
          </div>
        </div>
      </div>
    )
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
          <h1 className="text-3xl font-bold tracking-tight">Verify your email</h1>
          <p className="text-muted-foreground">
            We've sent a verification token to your email. Please enter it below to activate your account.
          </p>
        </div>
      </div>

      {/* Verification Form */}
      <form onSubmit={handleVerify} className="space-y-6">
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
              className="pl-10"
              required
              disabled={isLoading}
            />
          </div>
        </div>

        {/* Token Field */}
        <div className="space-y-2">
          <Label htmlFor="token">Verification Token</Label>
          <Input
            id="token"
            type="text"
            placeholder="Enter the token from your email"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            required
            disabled={isLoading}
          />
          <p className="text-xs text-muted-foreground">
            Check your email for the verification token
          </p>
        </div>

        <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
          {isLoading ? "Verifying..." : "Verify Email"}
        </Button>

        {/* Resend Token */}
        <div className="text-center space-y-2">
          <p className="text-sm text-muted-foreground">Didn't receive the token?</p>
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={handleResendToken}
            disabled={isResending || isLoading}
          >
            {isResending ? "Sending..." : "Resend Token"}
          </Button>
        </div>
      </form>

      {/* Back to Login Link */}
      <p className="text-center text-sm text-muted-foreground">
        Already verified?{" "}
        <Link href="/user-login" className="text-primary hover:underline font-medium">
          Sign in
        </Link>
      </p>
    </div>
  )
}
