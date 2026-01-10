# OAuth 2.0 Authentication System

A production-ready OAuth 2.0 authentication system implementing the Authorization Code Flow with PKCE (Proof Key for Code Exchange) for enhanced security. Built with React Router 7, TypeScript, and Tailwind CSS.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue.svg)](https://www.typescriptlang.org/)
[![React Router](https://img.shields.io/badge/React%20Router-7-red.svg)](https://reactrouter.com/)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

## 🎯 Purpose

This project demonstrates a secure, modern implementation of OAuth 2.0 authentication, showcasing best practices for web application security and user authentication. It serves as both a learning resource and a production-ready foundation for applications requiring third-party authentication.

## ✨ Key Features

### 🔐 Security

- **OAuth 2.0 Authorization Code Flow with PKCE** - Industry-standard authentication with protection against authorization code interception
- **State Parameter Validation** - CSRF (Cross-Site Request Forgery) protection
- **Secure Session Management** - HTTP-only, secure, SameSite cookies
- **Automatic Token Refresh** - Seamless token renewal using refresh tokens
- **Token Expiration Handling** - Automatic detection and handling of expired tokens
- **JWT Validation** - Proper ID token verification and claims extraction

### 🎨 User Experience

- **Multi-Provider Support** - Extensible architecture supporting Auth0, GitHub, and Google OAuth
- **Dual Logout Modes**
  - **Local Logout**: Signs out of the application only
  - **Global Logout**: Terminates both application and OAuth provider sessions
- **Loading States** - Professional loading indicators during authentication flow
- **Responsive Design** - Mobile-first approach with full desktop support
- **Dark Mode** - Complete dark mode implementation
- **Error Handling** - Comprehensive error boundaries with user-friendly messages

### 💻 Developer Experience

- **TypeScript** - Full type safety throughout the application
- **Modern Stack** - React Router 7 with server-side rendering
- **Clean Architecture** - Separation of concerns with reusable utilities
- **Route Protection** - Middleware for authenticated and anonymous routes
- **Comprehensive Logging** - Custom logger for debugging and monitoring
- **Environment-based Configuration** - Easy deployment across environments

## 🏗️ Architecture

### Authentication Flow

```
┌─────────────┐
│   Browser   │
└──────┬──────┘
       │
       │ 1. Click "Continue with OAuth"
       ▼
┌─────────────────────────────────────────┐
│  Login Route                            │
│  • Generate state (CSRF protection)     │
│  • Generate code_verifier (PKCE)        │
│  • Create code_challenge                │
│  • Redirect to OAuth provider           │
└──────┬──────────────────────────────────┘
       │
       │ 2. User authorizes
       ▼
┌─────────────────────────────────────────┐
│  OAuth Provider (Auth0/GitHub/Google)   │
│  • User authenticates                   │
│  • User grants permissions              │
│  • Redirect back with code & state      │
└──────┬──────────────────────────────────┘
       │
       │ 3. Authorization code returned
       ▼
┌─────────────────────────────────────────┐
│  Callback Route                         │
│  • Validate state parameter             │
│  • Exchange code for tokens             │
│  • Store tokens in secure session       │
│  • Extract JWT claims                   │
│  • Redirect to profile                  │
└──────┬──────────────────────────────────┘
       │
       │ 4. Authenticated
       ▼
┌─────────────────────────────────────────┐
│  Protected Routes                       │
│  • Verify token validity                │
│  • Auto-refresh if expired              │
│  • Fetch user information               │
│  • Display user profile                 │
└─────────────────────────────────────────┘
```

### Project Structure

```
├── app/
│   ├── routes/
│   │   ├── home.tsx                 # Landing page
│   │   ├── auth/
│   │   │   ├── login.tsx            # OAuth provider selection
│   │   │   ├── callback.tsx         # OAuth callback handler
│   │   │   └── logout.tsx           # Logout handling
│   │   └── profile.tsx              # Protected user profile
│   ├── utils/
│   │   ├── session.server.ts        # Session management
│   │   ├── misc.ts                  # Auth utilities (PKCE, validation)
│   │   └── logger.server.ts         # Logging infrastructure
│   └── components/
│       └── icons.tsx                # OAuth provider icons
├── .env.example                     # Environment variables template
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm/pnpm
- An OAuth provider account (Auth0, GitHub, or Google)

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/ala-ben-aissia/oauth-demo.git
   cd oauth-demo
   ```

2. **Install dependencies**

   ```bash
   npm install
   # or
   pnpm install
   ```

3. **Configure environment variables**

   Copy `.env.example` to `.env` and fill in your OAuth credentials:

   ```env
   # Session
   SESSION_SECRET=your-random-secret-here
   NODE_ENV=development

   # Auth0 Configuration
   AUTH0_DOMAIN=your-tenant.auth0.com
   AUTH0_CLIENT_ID=your_client_id
   AUTH0_CLIENT_SECRET=your_client_secret
   AUTH0_AUTHORIZATION_URL=https://your-tenant.auth0.com/authorize
   AUTH0_TOKEN_URL=https://your-tenant.auth0.com/oauth/token
   AUTH0_USER_INFO_URL=https://your-tenant.auth0.com/userinfo
   AUTH0_LOGOUT_URL=https://your-tenant.auth0.com/v2/logout
   ```

4. **Configure OAuth Provider**

   **For Auth0:**

   - Go to [Auth0 Dashboard](https://manage.auth0.com/)
   - Create a new Application (Regular Web Application)
   - Add to **Allowed Callback URLs**: `${domainURL}/auth/callback`
   - Add to **Allowed Logout URLs**: `${domainURL}/auth/login`
   - Copy Client ID and Client Secret to your `.env`

5. **Run the development server**

   ```bash
   npm run dev
   # or
   pnpm dev
   ```

6. **Open your browser**

   Navigate to your local domain (or deployed one)

## 🔒 Security Features

### PKCE (Proof Key for Code Exchange)

PKCE enhances the OAuth 2.0 authorization code flow by adding dynamic secrets to each authorization request:

1. **Code Verifier**: A cryptographically random string (43-128 characters)
2. **Code Challenge**: SHA256 hash of the code verifier, base64url encoded
3. **Verification**: OAuth provider validates that the code verifier matches the original challenge

This prevents authorization code interception attacks, especially important for public clients.

### State Parameter

A random string used to prevent CSRF attacks:

- Generated before redirecting to OAuth provider
- Stored in session
- Validated upon callback
- Rejected if mismatch detected

### Token Management

- **Access Tokens**: Short-lived tokens for API access (typically 1 hour)
- **ID Tokens**: JWT containing user claims
- **Refresh Tokens**: Long-lived tokens to obtain new access tokens
- **Automatic Refresh**: Seamlessly renews expired tokens without user interaction

### Session Security

```typescript
{
  name: '__session',
  httpOnly: true,        // Prevents XSS attacks
  secure: true,          // HTTPS only in production
  sameSite: 'lax',       // CSRF protection
  maxAge: 7 * 24 * 60 * 60, // 7 days
  secrets: [...]         // Signed and encrypted
}
```

## 🛡️ Route Protection

### Protected Routes

```typescript
// Requires valid, non-expired ID token
export async function loader({request}: Route.LoaderArgs) {
	await requireAuthentication(request)
	// ... route logic
}
```

### Anonymous Routes

```typescript
// Redirects authenticated users away
export async function loader({request}: Route.LoaderArgs) {
	await requireAnonymous(request)
	// ... route logic
}
```

### API Authorization

```typescript
// Requires valid access token
export async function loader({request}: Route.LoaderArgs) {
	await requireAuthorization(request)
	// ... API logic
}
```

## 📊 Token Lifecycle

```
┌─────────────────────────────────────────────────────────┐
│  Login Flow                                             │
│  • Obtain access_token, id_token, refresh_token         │
│  • Store in secure session                              │
│  • Calculate expiration timestamps                      │
└──────────┬──────────────────────────────────────────────┘
           │
           ▼
┌─────────────────────────────────────────────────────────┐
│  Request to Protected Route                             │
│  • Check ID token expiration                            │
│  • If expired → attempt refresh                         │
│  • If refresh fails → redirect to login                 │
└──────────┬──────────────────────────────────────────────┘
           │
           ▼
┌─────────────────────────────────────────────────────────┐
│  Token Refresh (if needed)                              │
│  • Use refresh_token to get new tokens                  │
│  • Update session with new tokens                       │
│  • Update expiration timestamps                         │
│  • Continue to requested route                          │
└─────────────────────────────────────────────────────────┘
```

## 🎨 UI/UX Features

- **Gradient Backgrounds**: Modern blue-to-purple gradients
- **Subtle Patterns**: Dot grid background for visual depth
- **Smooth Transitions**: Hover effects and animations
- **Responsive Layout**: Works on mobile, tablet, and desktop
- **Loading Indicators**: Clear feedback during async operations
- **Error Boundaries**: Graceful error handling with helpful messages
- **Accessibility**: Semantic HTML, ARIA labels, keyboard navigation

## 📝 Environment Variables Reference

| Variable              | Description                        | Example                                   |
| --------------------- | ---------------------------------- | ----------------------------------------- |
| `SESSION_SECRET`      | Secret for signing session cookies | Random 32+ character string               |
| `AUTH0_DOMAIN`        | Your Auth0 tenant domain           | `your-tenant.auth0.com`                   |
| `AUTH0_CLIENT_ID`     | OAuth client identifier            | From Auth0 dashboard                      |
| `AUTH0_CLIENT_SECRET` | OAuth client secret                | From Auth0 dashboard                      |
| `AUTH0_CALLBACK_URL`  | OAuth callback URL                 | `${domainURL}/auth/callback`              |
| `AUTH0_LOGOUT_URL`    | Auth0 logout endpoint              | `https://your-tenant.auth0.com/v2/logout` |

## 🧪 Testing the Flow

### Manual Testing Steps

1. **Start the application**

   ```bash
   npm run dev
   ```

2. **Visit the homepage**

   - Should see landing page with "Get Started" button

3. **Click "Get Started"**

   - Redirects to `/auth/login`
   - See OAuth provider buttons

4. **Click "Continue with Auth0"**

   - Redirects to Auth0 login
   - Enter credentials
   - Grant permissions

5. **Callback handling**

   - See loading screen briefly
   - Redirected to `/profile`
   - See user information displayed

6. **Test logout**

   - Click "Sign Out" (local logout)
   - Click "Sign Out Everywhere" (global logout)
   - Verify appropriate logout behavior

7. **Test protected routes**
   - Try accessing `/profile` without authentication
   - Should redirect to `/auth/login`

## 🚀 Deployment

### Environment Setup

1. Set all environment variables in your hosting platform
2. Ensure `NODE_ENV=production`
3. Update OAuth callback URLs to production domain
4. Update allowed logout URLs in OAuth provider dashboard

### Recommended Platforms

- **Vercel**: Zero-config deployment for React Router
- **Netlify**: Easy setup with environment variables
- **Railway**: Full-stack deployment with database support
- **Fly.io**: Global edge deployment

### Production Checklist

- [ ] Environment variables configured
- [ ] OAuth callbacks registered with production URLs
- [ ] HTTPS enabled (required for secure cookies)
- [ ] Session secrets rotated
- [ ] Error tracking configured (e.g., Sentry)
- [ ] Logging infrastructure set up
- [ ] Rate limiting implemented
- [ ] CORS configured properly

## 🛠️ Built With

- [React Router 7](https://reactrouter.com/) - Full-stack React framework
- [TypeScript](https://www.typescriptlang.org/) - Type-safe JavaScript
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS framework
- [jwt-decode](https://github.com/auth0/jwt-decode) - JWT token decoding
- [Auth0](https://auth0.com/) - Authentication and authorization platform

## 📚 Learning Resources

- [OAuth 2.0 RFC 6749](https://datatracker.ietf.org/doc/html/rfc6749)
- [PKCE RFC 7636](https://datatracker.ietf.org/doc/html/rfc7636)
- [OpenID Connect Core](https://openid.net/specs/openid-connect-core-1_0.html)
- [Auth0 Documentation](https://auth0.com/docs)
- [OAuth 2.0 Security Best Practices](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-security-topics)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👤 Author

**Your Name**

- GitHub: [@Ala-Ben-Aissia](https://github.com/Ala-Ben-Aissia)
- LinkedIn: [Ala](https://linkedin.com/in/ala-ben-aissia)
- Portfolio: [ala-ben-aissia.vercel.app](https://ala-ben-aissia.vercel.app)
- Live Project: [oauth-demo-kappa.vercel.app](https://oauth-demo-kappa.vercel.app)

## 🙏 Acknowledgments

- Auth0 for comprehensive OAuth documentation
- React Router team for the excellent framework
- The OAuth working group for defining security standards

## 📧 Support

For questions or support, please open an issue or contact alabenaissia@outlook.com

---

**Made with ❤️ and a strong focus on security**
