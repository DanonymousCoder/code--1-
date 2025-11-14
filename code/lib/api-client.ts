const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "https://vaultiq-8nx3.onrender.com"

export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode?: number,
    public code?: string,
  ) {
    super(message)
    this.name = "ApiError"
  }
}

function getAuthToken(): string | null {
  if (typeof window === "undefined") return null
  return localStorage.getItem("authToken")
}

function handleSessionExpired() {
  if (typeof window === "undefined") return
  
  console.warn("🔒 Session expired or unauthorized. Redirecting to login...");
  
  // Clear auth data
  localStorage.removeItem("authToken")
  localStorage.removeItem("refreshToken")
  localStorage.removeItem("loginTimestamp")
  
  // Determine if business or user session
  const isBusinessUser = !!localStorage.getItem("businessUser")
  
  // Redirect to appropriate login page
  const loginPath = isBusinessUser ? "/business-login" : "/user-login"
  
  // Show alert before redirect
  if (typeof alert !== "undefined") {
    alert("Your session has expired. Please login again.")
  }
  
  window.location.href = loginPath
}

export async function apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  try {
    const token = getAuthToken()
    const headers: HeadersInit = {
      "Content-Type": "application/json",
      ...options.headers,
    }

    if (token) {
      headers["Authorization"] = `Bearer ${token}`
    }

    const url = endpoint.startsWith("http") ? endpoint : `${API_BASE_URL}${endpoint}`

    // Log request details for debugging
    if (endpoint.includes("verify-email") || endpoint.includes("DataRequest")) {
      console.log("📡 API Request:", {
        endpoint,
        url,
        method: options.method || "GET",
        body: options.body,
        hasAuthToken: !!token,
        authHeader: token ? `Bearer ${token.substring(0, 20)}...` : "none"
      });
    }

    const response = await fetch(url, {
      ...options,
      headers,
    })

    // Log response for debugging
    if (endpoint.includes("verify-email") || endpoint.includes("DataRequest")) {
      console.log("📡 API Response Status:", response.status, response.statusText);
    }

    // Handle empty responses (204 No Content)
    if (response.status === 204) {
      return {} as T
    }

    // Try to parse JSON response
    let data: any = {}
    const text = await response.text()
    
    // Log raw response for debugging
    if (endpoint.includes("verify-email") || endpoint.includes("DataRequest")) {
      console.log("📡 API Response Text:", text);
    }
    
    // Handle empty, undefined, or null responses
    if (text && text !== 'undefined' && text !== 'null' && text.trim() !== '') {
      try {
        data = JSON.parse(text)
        if (endpoint.includes("verify-email") || endpoint.includes("DataRequest")) {
          console.log("📡 API Response Data:", data);
        }
      } catch (parseError) {
        console.error("JSON Parse Error:", parseError, "Raw text:", text);
        // JSON parsing failed - treat as error response
        if (!response.ok) {
          throw new ApiError(`Request failed with status ${response.status}`, response.status)
        }
        // If response is ok but not valid JSON, return empty object
        return {} as T
      }
    }

    if (!response.ok) {
      // Handle different error response formats from the backend
      // Backend returns: { data, isSuccessful, message, errors, statusCode }
      const errorMessage =
        data?.message ||
        data.error ||
        data.title ||
        (data?.errors && data.errors.length > 0 ? data.errors.join(", ") : null) ||
        "An error occurred"
      
      if (endpoint.includes("verify-email") || endpoint.includes("DataRequest")) {
        console.error("📡 API Error:", { statusCode: response.status, errorMessage, fullData: data });
      }
      
      // Handle session expiration (401 Unauthorized)
      if (response.status === 401 && !endpoint.includes("login") && !endpoint.includes("register")) {
        console.error("401 Unauthorized - Session expired");
        handleSessionExpired()
        throw new ApiError("Session expired", response.status, data?.code)
      }
      
      throw new ApiError(errorMessage, response.status, data?.code)
    }

    // Backend wraps successful responses in a data property
    // Check if response has the standard backend format
    if (data && typeof data === "object" && "isSuccessful" in data) {
      // Return the data property if it exists, otherwise return the whole response
      return data.data !== undefined ? data.data : data
    }

    return data
  } catch (error) {
    if (error instanceof ApiError) {
      throw error
    }
    if (error instanceof TypeError && error.message.includes("fetch")) {
      throw new ApiError("Network error. Please check your connection.")
    }
    throw new ApiError((error as Error).message || "An unexpected error occurred")
  }
}

export async function apiRequestFormData<T>(endpoint: string, formData: FormData): Promise<T> {
  try {
    const token = getAuthToken()
    const headers: HeadersInit = {}

    if (token) {
      headers["Authorization"] = `Bearer ${token}`
    }

    const url = endpoint.startsWith("http") ? endpoint : `${API_BASE_URL}${endpoint}`

    // Log upload details
    console.log("FormData Upload:", {
      url,
      hasAuthToken: !!token,
      authHeader: headers["Authorization"] ? `${headers["Authorization"].substring(0, 30)}...` : "none",
      formDataKeys: Array.from(formData.keys())
    });

    const response = await fetch(url, {
      method: "POST",
      headers,
      body: formData,
    })

    console.log("Upload Response:", {
      status: response.status,
      statusText: response.statusText,
      ok: response.ok
    });

    // Handle empty responses (204 No Content)
    if (response.status === 204) {
      return {} as T
    }

    // Try to parse JSON response
    let data: any = {}
    const text = await response.text()
    
    console.log("Upload Response Text:", text);
    
    // Handle empty, undefined, or null responses
    if (text && text !== 'undefined' && text !== 'null' && text.trim() !== '') {
      try {
        data = JSON.parse(text)
      } catch (parseError) {
        // JSON parsing failed - treat as error response
        if (!response.ok) {
          throw new ApiError(`Request failed with status ${response.status}`, response.status)
        }
        return {} as T
      }
    }

    if (!response.ok) {
      const errorMessage =
        data?.message ||
        data?.error ||
        data?.title ||
        (data?.errors && data.errors.length > 0 ? data.errors.join(", ") : null) ||
        "An error occurred"
      
      // Handle session expiration (401 Unauthorized)
      if (response.status === 401) {
        console.error("401 Unauthorized on upload - Session expired");
        handleSessionExpired()
        throw new ApiError("Session expired", response.status, data?.code)
      }
      
      throw new ApiError(errorMessage, response.status, data?.code)
    }

    // Backend wraps successful responses in a data property
    if (data && typeof data === "object" && "isSuccessful" in data) {
      return data.data !== undefined ? data.data : data
    }

    return data
  } catch (error) {
    if (error instanceof ApiError) {
      throw error
    }
    if (error instanceof TypeError && error.message.includes("fetch")) {
      throw new ApiError("Network error. Please check your connection.")
    }
    throw new ApiError((error as Error).message || "An unexpected error occurred")
  }
}
