"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Search, Upload, FileText, File, ImageIcon, Lock, Users, Eye, Share2, Trash2, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { apiRequest, apiRequestFormData } from "@/lib/api-client"
import type { VaultFile } from "@/lib/types"

export function DataVault() {
  const [searchQuery, setSearchQuery] = useState("")
  const [files, setFiles] = useState<VaultFile[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const { toast } = useToast()

  useEffect(() => {
    fetchFiles()
  }, [toast])

  const fetchFiles = async (query?: string) => {
    try {
      setIsLoading(true)
      
      // Check if auth token exists
      const authToken = localStorage.getItem("authToken");
      console.log("Data Vault - Auth Status:", {
        hasAuthToken: !!authToken,
        tokenPreview: authToken ? `${authToken.substring(0, 20)}...` : "NO TOKEN",
        tokenLength: authToken?.length || 0
      });
      
      if (!authToken) {
        console.warn("⚠️ NO AUTH TOKEN FOUND! User needs to login.");
        setError("Please login to view your files");
        setIsLoading(false);
        return;
      }
      
      // Always fetch all files from the backend
      const endpoint = "/api/Document/all"
      
      console.log("Fetching files from:", endpoint);
      const response = await apiRequest<any>(endpoint, {
        method: "GET",
      })
      
      console.log("Files API response (raw):", response);
      console.log("Response type:", typeof response);
      console.log("Is array?:", Array.isArray(response));
        
        // Handle different response formats
        let filesArray: VaultFile[] = [];
        
        if (Array.isArray(response)) {
          filesArray = response;
        } else if (response && typeof response === 'object') {
          // Check for common pagination formats
          if (response.items && Array.isArray(response.items)) {
            filesArray = response.items;
          } else if (response.data && Array.isArray(response.data)) {
            filesArray = response.data;
          } else if (response.documents && Array.isArray(response.documents)) {
            filesArray = response.documents;
          } else if (response.files && Array.isArray(response.files)) {
            filesArray = response.files;
          } else {
            console.warn("Unknown response format:", Object.keys(response));
          }
        }
        
      console.log("Processed files array:", filesArray);
      console.log("Number of files:", filesArray.length);
      
      if (filesArray.length > 0) {
        console.log("Sample file structure:", filesArray[0]);
      }
      
      setFiles(filesArray)
      setError("") // Clear any previous errors
    } catch (err: any) {
      console.error("Error fetching files:", err);
      console.error("Error details:", {
        message: err.message,
        statusCode: err.statusCode,
        stack: err.stack
      });
      
      const errorMsg = err.message || "Failed to load files";
      setError(errorMsg)
      toast({
        title: "Error loading files",
        description: errorMsg + (err.statusCode ? ` (Status: ${err.statusCode})` : ""),
        variant: "destructive",
      })
      setFiles([]) // Set empty array on error
    } finally {
      setIsLoading(false)
    }
  }

  const handleSearch = async () => {
    // Client-side search - just update the query, filtering happens automatically
    console.log("Searching for:", searchQuery);
  }

  const handleClearSearch = () => {
    setSearchQuery("")
  }

  const handleSearchKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch()
    }
  }

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      const authToken = localStorage.getItem("authToken");
      console.log("Uploading file:", {
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
        hasAuthToken: !!authToken,
        authTokenPreview: authToken ? `${authToken.substring(0, 20)}...` : "none"
      });

      const formData = new FormData()
      formData.append("File", file)

      const uploadResponse = await apiRequestFormData("/api/Document/upload", formData)
      
      console.log("Upload response:", uploadResponse);

      toast({
        title: "File uploaded",
        description: `${file.name} has been uploaded successfully`,
      })

      // Refresh file list
      await fetchFiles()
    } catch (err: any) {
      console.error("Upload error:", err);
      toast({
        title: "Upload failed",
        description: err.message || "Failed to upload file. Make sure you're logged in.",
        variant: "destructive",
      })
    }
  }

  const handleDelete = async (fileId: string) => {
    try {
      await apiRequest(`/api/Document/${fileId}`, {
        method: "DELETE",
      })

      toast({
        title: "File deleted",
        description: "The file has been deleted successfully",
      })

      setFiles(Array.isArray(files) ? files.filter((f) => f.id !== fileId) : [])
    } catch (err: any) {
      toast({
        title: "Delete failed",
        description: err.message,
        variant: "destructive",
      })
    }
  }

  // Use files directly since we're doing server-side search now
  // But keep client-side filtering as fallback if user types without clicking search
  // Client-side filtering to search through files
  const filteredFiles = Array.isArray(files) ? files.filter((file) => {
    if (!searchQuery.trim()) return true; // Show all if no search query
    
    const fileData = file as any;
    const fileName = (fileData.fileName || fileData.name || fileData.documentName || "").toLowerCase();
    const fileType = (fileData.type || fileData.fileType || fileData.mimeType || "").toLowerCase();
    const searchLower = searchQuery.toLowerCase();
    
    const matches = fileName.includes(searchLower) || fileType.includes(searchLower);
    
    if (searchQuery.trim()) {
      console.log("Checking file:", { 
        fileName, 
        fileType, 
        searchQuery: searchLower, 
        matches 
      });
    }
    
    return matches;
  }) : []

  // Log search results
  if (searchQuery.trim()) {
    console.log("Search Results:", {
      query: searchQuery,
      totalFiles: files.length,
      matchedFiles: filteredFiles.length,
      matches: filteredFiles.map((f: any) => f.fileName || f.name)
    });
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Data Vault</h1>
          <p className="text-muted-foreground">Your encrypted files, protected and accessible</p>
        </div>
        <p className="text-muted-foreground">Loading files...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Data Vault</h1>
        <p className="text-muted-foreground">Your encrypted files, protected and accessible</p>
      </div>

      {/* Search and Upload */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search files by name or type..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={handleSearchKeyPress}
            className="pl-10 pr-24"
            disabled={isLoading}
          />
          {searchQuery && (
            <Button
              onClick={handleClearSearch}
              size="sm"
              variant="ghost"
              className="absolute right-16 top-1/2 -translate-y-1/2 h-7 w-7 p-0"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
          <Button
            onClick={handleSearch}
            disabled={isLoading}
            size="sm"
            className="absolute right-1 top-1/2 -translate-y-1/2"
            variant="ghost"
          >
            Search
          </Button>
        </div>
        <label>
          <input type="file" onChange={handleUpload} hidden accept="*/*" />
          <Button asChild disabled={isLoading}>
            <span>
              <Upload className="mr-2 h-4 w-4" />
              Upload File
            </span>
          </Button>
        </label>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-destructive text-sm">
          {error}
        </div>
      )}

      {/* Search Results Info */}
      {searchQuery && !isLoading && (
        <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50 border border-muted">
          <p className="text-sm text-muted-foreground">
            {filteredFiles.length > 0 
              ? `Found ${filteredFiles.length} file${filteredFiles.length !== 1 ? 's' : ''} matching "${searchQuery}"`
              : `No files found matching "${searchQuery}"`
            }
          </p>
          <Button variant="ghost" size="sm" onClick={handleClearSearch}>
            Clear search
          </Button>
        </div>
      )}

      {/* Files Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredFiles.length === 0 && !isLoading ? (
          <div className="col-span-full text-center py-12">
            <div className="flex flex-col items-center gap-4">
              <FileText className="h-16 w-16 text-muted-foreground/50" />
              <div>
                <p className="text-lg font-medium text-muted-foreground">No files yet</p>
                <p className="text-sm text-muted-foreground/70 mt-1">
                  Upload your first file to get started
                </p>
              </div>
            </div>
          </div>
        ) : (
          filteredFiles.map((file) => {
            // Handle different possible field names from backend
            const fileData = file as any; // Cast to any to handle different backend formats
            const fileName = fileData.fileName || fileData.name || fileData.documentName || "Unnamed File";
            const fileType = fileData.type || fileData.fileType || fileData.mimeType || "unknown";
            const fileSize = fileData.size || fileData.fileSize || "Unknown size";
            const fileId = fileData.id || fileData.documentId || fileData._id || Math.random().toString();
            const lastAccessed = fileData.lastAccessed || fileData.uploadedAt || fileData.createdAt || "Unknown";
            const sharedWithCount = fileData.sharedWith || 0;
            
            const Icon = fileType.toUpperCase().includes("PDF")
              ? FileText
              : fileType.toUpperCase().includes("ZIP")
                ? File
                : ImageIcon

            console.log("Rendering file:", { fileName, fileType, fileSize, fileId });

            return (
              <Card key={fileId} className="p-6 space-y-4">
                {/* File Icon and Name */}
                <div className="space-y-3">
                  <div className="p-3 rounded-lg bg-primary/10 w-fit">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm leading-tight">{fileName}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{fileSize}</p>
                  </div>
                </div>

                {/* File Metadata */}
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Lock className="h-3 w-3" />
                    <span>Encrypted</span>
                  </div>
                  {sharedWithCount > 0 && (
                    <>
                      <span>•</span>
                      <div className="flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        <span>{sharedWithCount} users</span>
                      </div>
                    </>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1 bg-transparent">
                    <Eye className="mr-2 h-4 w-4" />
                    View
                  </Button>
                  <Button size="sm" className="flex-1">
                    <Share2 className="mr-2 h-4 w-4" />
                    Share
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => handleDelete(fileId)} className="bg-transparent">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>

                {/* Last Accessed */}
                <p className="text-xs text-muted-foreground">Last accessed {lastAccessed}</p>
              </Card>
            )
          })
        )}
      </div>
    </div>
  )
}
