// API Response Types
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

// Auth DTOs from Swagger
export interface LoginDto {
  email: string
  password: string
}

export interface RegisterDto {
  fullName: string
  email: string
  password: string
  confirmPassword: string
  biometricData?: boolean
  enableIntrusionCamera?: boolean
}

export interface BusinessLoginDto {
  businessEmail: string
  password: string
}

export interface BusinessRegisterDto {
  companyName: string
  contactName: string
  businessEmail: string
  password: string
  confirmPassword: string
}

export interface VerifyEmailDto {
  email: string
  token: string
}

export interface VerifyEmailResponse {
  success: boolean
  message: string
}

export interface ResendTokenResponse {
  success: boolean
  message: string
}

export interface ForgotPasswordDto {
  email: string
}

export interface ResetPasswordDto {
  email: string
  token: string
  newPassword: string
  confirmPassword: string
}

export interface RefreshTokenRequest {
  email: string
  refreshToken: string
}

// Auth Response
export interface AuthResponse {
  token?: string
  accessToken?: string
  refreshToken?: string
  user?: User | BusinessUser
  id?: string
}

// User Types
export interface User {
  id: string
  email: string
  fullName: string
  biometricEnabled?: boolean
  intrusionCameraEnabled?: boolean
  emailVerified?: boolean
  createdAt: string
}

export interface BusinessUser {
  id: string
  businessEmail: string
  contactName: string
  companyName: string
  emailVerified?: boolean
  createdAt: string
}

// Data Request DTOs
export interface CreateDataRequestDto {
  userEmail: string
  fileName: string
  purposeOfAccess: string
  accessDurationInHours: number
}

export interface UpdateDataRequestStatusDto {
  requestId: string
  status: string
}

// File Types
export interface VaultFile {
  id: string
  fileName: string
  type: string
  size: string
  encrypted: boolean
  sharedWith: number
  lastAccessed: string
  url?: string
}

// Access Request Types
export interface AccessRequest {
  id: string
  requesterName: string
  requesterEmail: string
  company: string
  fileName: string
  purpose: string
  requestedAt: string
  expiresIn: string
  status: "pending" | "approved" | "denied"
}

// Alert Types
export interface SecurityAlert {
  id: string
  title: string
  description: string
  timestamp: string
  priority: "high" | "medium" | "low"
  status: "unread" | "read" | "resolved"
  evidence?: {
    imageUrl: string
    location: string
    ipAddress: string
    targetedFiles: string[]
    attackMethod: string
  }
}

// Business Dashboard Types
export interface BusinessStats {
  activeUsers: number
  dataRequests: number
  complianceScore: number
  pendingRequests: number
}

export interface PendingRequest {
  id: string
  userName: string
  fileName: string
  timestamp: string
}

export interface AuditLogEntry {
  id: string
  action: string
  userName: string
  fileName: string
  timestamp: string
  status: "success" | "blocked"
}

// Data Request Form Types
export interface DataRequestForm {
  userEmail: string
  dataType: string
  purpose: string
  duration: string
}
