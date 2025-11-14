VaultIQ - Secure Data Vault & Access Control Platform

**Status: Production Ready - Fully Integrated with Backend API**

VaultIQ is a modern, secure platform for managing personal data with enterprise-grade access control, intrusion detection, and consent management.

## Features

### For Individual Users

- **Secure Data Vault** - Store encrypted files with military-grade security
- **Access Control** - Approve or deny business data access requests
- **Scam Detection** - AI-powered intrusion detection with camera capture
- **Activity Dashboard** - Monitor all access to your data
- **Biometric Login** - Face ID and fingerprint authentication support

### For Businesses

- **Data Request Management** - Request access to user data with purpose tracking
- **Time-Limited Access** - Automatic expiration of data access
- **Compliance Dashboard** - Track compliance score and audit logs
- **Team Management** - Manage business users and permissions
- **Audit Trail** - Complete history of all data access

## Tech Stack

- **Framework:** Next.js 15.5.6 (React 19)
- **Language:** TypeScript
- **Styling:** Tailwind CSS 4.1
- **UI Components:** Radix UI + Custom components
- **Forms:** React Hook Form + Zod validation
- **State Management:** React Hooks
- **API Client:** Custom fetch wrapper with error handling
- **Authentication:** JWT tokens with Bearer authorization

## Installation

```bash
# Install dependencies
pnpm install

# Set up environment variables
cp .env.example .env.local

# Start development server
pnpm run dev
```

## Environment Variables

```env
# Backend API URL (required)
NEXT_PUBLIC_API_BASE_URL=https://vaultiq-8nx3.onrender.com
```

## Getting Started

### Development

```bash
# Install dependencies
pnpm install

# Start development server (runs on http://localhost:3000)
pnpm run dev

# Build for production
pnpm run build

# Start production server
pnpm run start
```

### Production Deployment

1. **Configure Environment:**

   ```bash
   export NEXT_PUBLIC_API_BASE_URL=your-api-url
   ```

2. **Build:**

   ```bash
   pnpm run build
   ```

3. **Deploy to your platform:**
   - Vercel: `vercel deploy`
   - Netlify: `netlify deploy --prod`
   - AWS/Azure/GCP: Follow platform-specific guides

## Documentation

- **[API Integration Guide](./API_INTEGRATION_GUIDE.md)** - Complete API documentation
- **[Integration Complete](./INTEGRATION_COMPLETE.md)** - Integration status and details
- **[Swagger Specification](./swagger.json)** - Backend API schema

## Authentication Flow

1. **User Registration/Login**

   - Navigate to `/user-signup` or `/user-login`
   - Backend creates account and returns JWT token
   - Token stored in localStorage and used for all authenticated requests

2. **Business Registration/Login**

   - Navigate to `/business-signup` or `/business-login`
   - Similar flow with business-specific fields
   - Redirects to business dashboard

3. **Token Management**
   - Tokens automatically included in API requests
   - Use `lib/auth-utils.ts` for token operations
   - Logout clears all stored authentication data

## Project Structure

```
/workspace
├── app/                      # Next.js app router
│   ├── business/            # Business dashboard routes
│   ├── dashboard/           # User dashboard routes
│   ├── user-login/          # User authentication
│   ├── business-login/      # Business authentication
│   └── layout.tsx           # Root layout
├── components/              # React components
│   ├── ui/                  # Reusable UI components
│   ├── data-vault.tsx       # File management
│   ├── access-management.tsx # Access requests
│   ├── business-dashboard.tsx # Business stats
│   └── ...                  # Other components
├── lib/                     # Utilities and helpers
│   ├── api-client.ts        # API integration layer
│   ├── auth-utils.ts        # Authentication utilities
│   ├── types.ts             # TypeScript type definitions
│   └── utils.ts             # Helper functions
├── public/                  # Static assets
├── swagger.json             # Backend API specification
└── .env.local              # Environment configuration
```

## API Integration

The application is fully integrated with the production backend API:

**Base URL:** `https://vaultiq-8nx3.onrender.com`

### Available Endpoints

#### Authentication

- `POST /api/UserAuth/register` - User registration
- `POST /api/UserAuth/login` - User login
- `POST /api/BusinessAuth/register` - Business registration
- `POST /api/BusinessAuth/login` - Business login

#### Document Management

- `POST /api/Document/upload` - Upload file
- `GET /api/Document/all` - List files
- `DELETE /api/Document/{id}` - Delete file

#### Data Requests

- `POST /api/DataRequest/create` - Create access request
- `GET /api/DataRequest/user` - List user's requests
- `PUT /api/DataRequest/update-status` - Approve/deny request

See [API_INTEGRATION_GUIDE.md](./API_INTEGRATION_GUIDE.md) for complete documentation.

## Testing

### Manual Testing

1. **User Flow:**

   ```
   1. Visit http://localhost:3000/user-signup
   2. Create account → Auto-login → Dashboard
   3. Upload a file in Data Vault
   4. View access requests
   ```

2. **Business Flow:**
   ```
   1. Visit http://localhost:3000/business-signup
   2. Create business account → Dashboard
   3. Request data access from a user
   4. View request status
   ```

### Build Verification

```bash
# Check for TypeScript errors and build
pnpm run build

# Expected output:
# ✓ Compiled successfully
# ✓ Generating static pages (17/17)
```

## Security

### Current Implementation

- JWT token-based authentication
- HTTPS for all API communication
- Bearer token authorization
- Client-side input validation
- Password strength requirements
- Error message sanitization

### Backend Security (Handled by API)

- Password hashing and salting
- Email verification
- Rate limiting
- SQL injection prevention
- Input validation and sanitization

## UI Components

Built with Radix UI primitives and custom styling:

- Buttons, Inputs, Cards
- Dialogs, Dropdowns, Tooltips
- Toasts for user feedback
- Loading states and skeletons
- Responsive design (mobile-first)

## Responsive Design

- **Mobile:** Optimized for small screens
- **Tablet:** Adaptive layouts
- **Desktop:** Full feature set

## Key Features

### Data Vault

- Drag-and-drop file upload
- File encryption status display
- Search and filter files
- Share files with businesses
- Delete files securely

### Access Management

- Review data access requests
- Set time-limited access (1h, 24h, 7d, 30d)
- Approve or deny requests
- View requester details and purpose

### Business Dashboard

- Real-time statistics
- Pending request notifications
- Audit log tracking
- Compliance score monitoring

### Scam Detection

- AI-powered threat detection
- Camera capture of intruders
- IP blocking capabilities
- Alert management system

## Troubleshooting

### API Connection Issues

```bash
# Check backend health
curl https://vaultiq-8nx3.onrender.com/health

# Verify environment variable
echo $NEXT_PUBLIC_API_BASE_URL
```

### Build Errors

```bash
# Clear cache and reinstall
rm -rf node_modules .next
pnpm install
pnpm run build
```

### Authentication Issues

```javascript
// Clear localStorage in browser console
localStorage.clear();
// Then try logging in again
```

## Performance

- **First Load JS:** ~102 kB (shared)
- **Largest Route:** 139 kB
- **Build Time:** ~5.5 seconds
- **Static Generation:** 17 routes pre-rendered

## Contributing

This is a production application. For contributions:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

[Add your license here]

## Support

For issues or questions:

- Check documentation in `/docs`
- Review API integration guide
- Contact backend team for API issues
