"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { User, FileText, Clock, Send, CheckCircle, XCircle, Loader2, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { apiRequest } from "@/lib/api-client"
import type { CreateDataRequestDto } from "@/lib/types"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

interface DataRequest {
  id: string
  userEmail: string
  fileName: string
  purposeOfAccess: string
  accessDurationInHours: number
  status: string
  requestedAt?: string
  createdAt?: string
}

interface UserFile {
  id?: string
  fileName?: string
  name?: string
  documentName?: string
  uploadDate?: string
  uploadedAt?: string
  createdAt?: string
  size?: number
  fileSize?: number
  userEmail?: string
  email?: string
}

export function BusinessDataRequest() {
  const [userEmail, setUserEmail] = useState("")
  const [dataType, setDataType] = useState("")
  const [purpose, setPurpose] = useState("")
  const [duration, setDuration] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [requests, setRequests] = useState<DataRequest[]>([])
  const [isLoadingRequests, setIsLoadingRequests] = useState(true)
  const [isSearchingFiles, setIsSearchingFiles] = useState(false)
  const [userFiles, setUserFiles] = useState<UserFile[]>([])
  const [openFileSelector, setOpenFileSelector] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    fetchRequests()
  }, [])

  // Search for user files when email changes
  useEffect(() => {
    if (userEmail && userEmail.includes("@")) {
      searchUserFiles(userEmail)
    } else {
      setUserFiles([])
      setDataType("")
    }
  }, [userEmail])

  const searchUserFiles = async (email: string) => {
    try {
      setIsSearchingFiles(true)
      console.log("🔍 Searching files for user:", email)
      
      // Fetch all documents
      const response = await apiRequest<any>("/api/Document/all", {
        method: "GET",
      })
      
      console.log("📦 All files response:", response)
      
      // Handle different response formats
      let filesArray: UserFile[] = []
      if (Array.isArray(response)) {
        filesArray = response
      } else if (response?.data && Array.isArray(response.data)) {
        filesArray = response.data
      } else if (response?.items && Array.isArray(response.items)) {
        filesArray = response.items
      } else if (response?.documents && Array.isArray(response.documents)) {
        filesArray = response.documents
      }
      
      // Filter files that belong to this user (case-insensitive email match)
      const userFilesFiltered = filesArray.filter((file: UserFile) => {
        const fileEmail = file.userEmail || file.email || ""
        return fileEmail.toLowerCase() === email.toLowerCase()
      })
      
      console.log("✅ Found files for user:", userFilesFiltered.length, userFilesFiltered)
      setUserFiles(userFilesFiltered)
      
    } catch (err: any) {
      console.error("❌ Error searching user files:", err)
      // Don't show error toast for file search, just silently fail
      setUserFiles([])
    } finally {
      setIsSearchingFiles(false)
    }
  }

  const fetchRequests = async () => {
    try {
      setIsLoadingRequests(true)
      
      const authToken = localStorage.getItem("authToken")
      const businessUser = localStorage.getItem("businessUser")
      console.log("🔍 Fetching business requests...")
      console.log("🔑 Auth token present:", !!authToken)
      console.log("👤 Business user:", businessUser ? JSON.parse(businessUser) : null)
      
      const response = await apiRequest<any>("/api/DataRequest/business", {
        method: "GET",
      })
      
      console.log("📦 Business requests response:", response)
      console.log("📦 Response type:", typeof response, "| Is array:", Array.isArray(response))
      
      // Handle different response formats
      let requestsArray: DataRequest[] = []
      if (Array.isArray(response)) {
        requestsArray = response
      } else if (response?.data && Array.isArray(response.data)) {
        requestsArray = response.data
      } else if (response?.requests && Array.isArray(response.requests)) {
        requestsArray = response.requests
      }
      
      console.log("✅ Processed requests count:", requestsArray.length)
      console.log("✅ Processed requests:", requestsArray)
      setRequests(requestsArray)
    } catch (err: any) {
      console.error("❌ Error fetching requests:", {
        error: err,
        message: err.message,
        statusCode: err.statusCode
      })
      toast({
        title: "Error loading requests",
        description: err.message || "Failed to load data requests",
        variant: "destructive",
      })
    } finally {
      setIsLoadingRequests(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!duration) {
      toast({
        title: "Please select a duration",
        description: "Choose how long access should be granted",
        variant: "destructive",
      })
      return
    }

    setIsLoading(true)

    try {
      const durationMap: { [key: string]: number } = {
        "1hour": 1,
        "24hours": 24,
        "7days": 168,
        "30days": 720,
      }

      const payload: CreateDataRequestDto = {
        userEmail,
        fileName: dataType,
        purposeOfAccess: purpose,
        accessDurationInHours: durationMap[duration],
      }

      console.log("🔵 Submitting data request:", payload)
      console.log("🔑 Auth token present:", !!localStorage.getItem("authToken"))
      console.log("👤 Business user:", JSON.parse(localStorage.getItem("businessUser") || "{}"))

      const response = await apiRequest("/api/DataRequest/create", {
        method: "POST",
        body: JSON.stringify(payload),
      })

      console.log("✅ Request created successfully:", response)

      toast({
        title: "Request submitted",
        description: "Your data access request has been submitted successfully",
      })

      // Reset form
      setUserEmail("")
      setDataType("")
      setPurpose("")
      setDuration("")
      
      // Refresh requests list
      await fetchRequests()
    } catch (err: any) {
      console.error("❌ Error submitting request:", {
        error: err,
        message: err.message,
        statusCode: err.statusCode,
        stack: err.stack
      })
      toast({
        title: "Error submitting request",
        description: err.message || "Failed to create request",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    const statusLower = status?.toLowerCase() || "pending"
    
    if (statusLower.includes("approved") || statusLower.includes("accepted")) {
      return <Badge className="bg-green-500/10 text-green-500 hover:bg-green-500/20">Approved</Badge>
    }
    if (statusLower.includes("denied") || statusLower.includes("rejected")) {
      return <Badge className="bg-red-500/10 text-red-500 hover:bg-red-500/20">Denied</Badge>
    }
    return <Badge className="bg-yellow-500/10 text-yellow-500 hover:bg-yellow-500/20">Pending</Badge>
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Data Access Requests</h1>
        <p className="text-muted-foreground">Request and manage user data access</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Request Form */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-6">New Request</h2>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* User Name or Email */}
            <div className="space-y-2">
              <Label htmlFor="userEmail">User Email</Label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  <User className="h-4 w-4" />
                </div>
                <Input
                  id="userEmail"
                  type="email"
                  placeholder="user@example.com"
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  className="pl-10"
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            {/* Data Type or File Name */}
            <div className="space-y-2">
              <Label htmlFor="dataType">File Name</Label>
              {userEmail && userEmail.includes("@") ? (
                <Popover open={openFileSelector} onOpenChange={setOpenFileSelector}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={openFileSelector}
                      className="w-full justify-between pl-10"
                      disabled={isLoading || isSearchingFiles}
                    >
                      <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                        <FileText className="h-4 w-4" />
                      </div>
                      {dataType || (isSearchingFiles ? "Searching files..." : "Select a file...")}
                      <Search className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[400px] p-0">
                    <Command>
                      <CommandInput placeholder="Search files..." />
                      <CommandList>
                        <CommandEmpty>
                          {isSearchingFiles ? "Searching..." : userFiles.length === 0 ? "No files found for this user" : "No files found"}
                        </CommandEmpty>
                        <CommandGroup>
                          {userFiles.map((file) => {
                            const fileName = file.fileName || file.name || file.documentName || "Unnamed file"
                            return (
                              <CommandItem
                                key={file.id || fileName}
                                value={fileName}
                                onSelect={(currentValue) => {
                                  setDataType(currentValue)
                                  setOpenFileSelector(false)
                                }}
                              >
                                <FileText className="mr-2 h-4 w-4" />
                                <span>{fileName}</span>
                              </CommandItem>
                            )
                          })}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              ) : (
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    <FileText className="h-4 w-4" />
                  </div>
                  <Input
                    id="dataType"
                    type="text"
                    placeholder="Enter user email first"
                    value={dataType}
                    onChange={(e) => setDataType(e.target.value)}
                    className="pl-10"
                    required
                    disabled={true}
                  />
                </div>
              )}
            </div>

            {/* Purpose of Access */}
            <div className="space-y-2">
              <Label htmlFor="purpose">Purpose</Label>
              <Textarea
                id="purpose"
                placeholder="Reason for access..."
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                rows={4}
                required
                disabled={isLoading}
              />
            </div>

            {/* Access Duration */}
            <div className="space-y-2">
              <Label htmlFor="duration">Duration</Label>
              <Select value={duration} onValueChange={setDuration} required disabled={isLoading}>
                <SelectTrigger id="duration" className="w-full">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <SelectValue placeholder="Select duration" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1hour">1 hour</SelectItem>
                  <SelectItem value="24hours">24 hours</SelectItem>
                  <SelectItem value="7days">7 days</SelectItem>
                  <SelectItem value="30days">30 days</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Actions */}
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  Submit Request
                </>
              )}
            </Button>
          </form>
        </Card>

        {/* Requests List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Your Requests</h2>
            <Button variant="outline" size="sm" onClick={fetchRequests} disabled={isLoadingRequests}>
              {isLoadingRequests ? <Loader2 className="h-4 w-4 animate-spin" /> : "Refresh"}
            </Button>
          </div>

          {isLoadingRequests ? (
            <Card className="p-8 text-center">
              <Loader2 className="h-8 w-8 animate-spin mx-auto text-muted-foreground" />
              <p className="mt-2 text-sm text-muted-foreground">Loading requests...</p>
            </Card>
          ) : requests.length === 0 ? (
            <Card className="p-8 text-center">
              <FileText className="h-12 w-12 mx-auto text-muted-foreground/50" />
              <p className="mt-2 text-muted-foreground">No requests yet</p>
              <p className="text-sm text-muted-foreground/70">Submit your first request to get started</p>
            </Card>
          ) : (
            <div className="space-y-3 max-h-[600px] overflow-y-auto">
              {requests.map((request) => {
                const reqData = request as any
                return (
                  <Card key={reqData.id || Math.random()} className="p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1 flex-1">
                        <p className="font-medium text-sm">{reqData.fileName || "Unknown file"}</p>
                        <p className="text-xs text-muted-foreground">
                          To: {reqData.userEmail || "Unknown user"}
                        </p>
                      </div>
                      {getStatusBadge(reqData.status)}
                    </div>
                    
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {reqData.purposeOfAccess || "No purpose specified"}
                    </p>
                    
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        <span>{reqData.accessDurationInHours}h access</span>
                      </div>
                      {reqData.createdAt && (
                        <span>
                          {new Date(reqData.createdAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </Card>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
