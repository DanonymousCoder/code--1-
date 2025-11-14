export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null
  return localStorage.getItem("authToken")
}

export function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null
  return localStorage.getItem("refreshToken")
}

export function getUser() {
  if (typeof window === "undefined") return null
  const user = localStorage.getItem("user")
  return user ? JSON.parse(user) : null
}

export function isEmailVerified(): boolean {
  if (typeof window === "undefined") return false
  
  // First check if there's an explicit verification flag
  const verifiedFlag = localStorage.getItem("emailVerified")
  if (verifiedFlag === "true") return true
  
  // Then check user object
  const user = getUser()
  return user?.emailVerified === true
}

export function setEmailVerified(verified: boolean) {
  if (typeof window === "undefined") return
  
  // Store explicit flag
  localStorage.setItem("emailVerified", verified.toString())
  
  // Also update user object if it exists
  const user = getUser()
  if (user) {
    user.emailVerified = verified
    localStorage.setItem("user", JSON.stringify(user))
  }
}

export function getPendingVerificationEmail(): string | null {
  if (typeof window === "undefined") return null
  return localStorage.getItem("pendingVerificationEmail")
}

export function setPendingVerificationEmail(email: string | null) {
  if (typeof window === "undefined") return
  if (email) {
    localStorage.setItem("pendingVerificationEmail", email)
  } else {
    localStorage.removeItem("pendingVerificationEmail")
  }
}

export function getBusinessUser() {
  if (typeof window === "undefined") return null
  const user = localStorage.getItem("businessUser")
  return user ? JSON.parse(user) : null
}

export function logout() {
  localStorage.removeItem("authToken")
  localStorage.removeItem("refreshToken")
  localStorage.removeItem("user")
  localStorage.removeItem("businessUser")
  localStorage.removeItem("pendingVerificationEmail")
  localStorage.removeItem("emailVerified")
  localStorage.removeItem("loginTimestamp")
}

export function isAuthenticated(): boolean {
  if (typeof window === "undefined") return false
  return !!localStorage.getItem("authToken")
}

export function setLoginTimestamp() {
  if (typeof window === "undefined") return
  localStorage.setItem("loginTimestamp", Date.now().toString())
}

export function getLoginTimestamp(): number | null {
  if (typeof window === "undefined") return null
  const timestamp = localStorage.getItem("loginTimestamp")
  return timestamp ? parseInt(timestamp, 10) : null
}

export function isSessionExpired(): boolean {
  if (typeof window === "undefined") return true
  
  const loginTime = getLoginTimestamp()
  if (!loginTime) return true
  
  const currentTime = Date.now()
  const sessionDuration = 60 * 60 * 1000 // 1 hour in milliseconds
  
  return (currentTime - loginTime) > sessionDuration
}

export function getSessionTimeRemaining(): number {
  if (typeof window === "undefined") return 0
  
  const loginTime = getLoginTimestamp()
  if (!loginTime) return 0
  
  const currentTime = Date.now()
  const sessionDuration = 60 * 60 * 1000 // 1 hour in milliseconds
  const elapsed = currentTime - loginTime
  const remaining = sessionDuration - elapsed
  
  return Math.max(0, remaining)
}

export function formatTimeRemaining(milliseconds: number): string {
  const minutes = Math.floor(milliseconds / (60 * 1000))
  const seconds = Math.floor((milliseconds % (60 * 1000)) / 1000)
  return `${minutes}m ${seconds}s`
}
