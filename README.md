# OAuth 2.0 Authorization Code Flow with PKCE (Auth0)

A production-style implementation of **OAuth 2.0 Authorization Code Flow with PKCE**, built **from scratch** using React Router and server-side sessions — without relying on Auth SDK abstractions.

This project focuses on **correct OAuth semantics, security guarantees, and session lifecycle management**, rather than framework magic.

---

## ✨ Features

- OAuth 2.0 **Authorization Code Flow + PKCE**
- CSRF protection using `state`
- Secure server-side token exchange
- HTTP-only, same-site session cookies
- Absolute token expiration tracking
- Auth0 session freshness enforcement using `max_age`
- Server-side route protection
- Clean separation between:
  - OAuth flow state
  - Application session state
  - Token validity

---

## 🔐 Security Design

This implementation intentionally follows OAuth 2.1 best practices:

### PKCE

- `code_verifier` generated and stored server-side
- `code_challenge` sent to the authorization server
- Prevents authorization code interception

### CSRF Protection

- Cryptographically secure `state` parameter
- Verified on callback before token exchange

### Token Expiration

- `expires_in` converted to an **absolute expiration timestamp**
- Tokens are never trusted based on cookie lifetime alone

### Session Freshness

- `max_age` is used to enforce re-authentication at the authorization server
- Prevents reuse of stale SSO sessions

### Cookies

- HTTP-only
- SameSite protection
- Separate lifetimes for:
  - OAuth flow data (short-lived)
  - Application session (longer-lived)

---

## 🧠 Architecture Overview

```

Browser
└── Session Cookie (HTTP-only)
├── OAuth flow data (short-lived)
├── Access token
├── ID token
└── expires_at (absolute timestamp)

Authorization Server (Auth0)
└── Enforces user authentication & session freshness

```

---

## 🔁 Authentication Flow

1. User initiates login
2. App generates:
   - `state`
   - PKCE `code_verifier` / `code_challenge`
3. Redirect to Auth0 `/authorize`
4. Auth0 redirects back with authorization code
5. Server verifies:
   - `state`
   - PKCE verifier
6. Server exchanges code for tokens
7. Tokens stored securely in server session
8. Absolute expiration timestamp calculated
9. User gains access to protected routes

---

## 🛠 Tech Stack

- **React Router** (server loaders & actions)
- **Auth0** (Authorization Server)
- **OAuth 2.0 / PKCE**
- **TypeScript**
- **HTTP-only Cookie Sessions**

---

## 🚫 What This Project Avoids (by design)

- Auth SDKs that hide protocol details
- Storing tokens in localStorage
- Trusting cookie lifetime for token validity
- Implicit or hybrid OAuth flows

---

## 📌 Why This Project Exists

Most authentication examples focus on _how to use an SDK_.

This project focuses on:

- understanding OAuth as a protocol
- making expiration, freshness, and trust boundaries explicit
- building authentication systems that are **predictable, auditable, and secure**

---

## 📈 Possible Extensions

- Refresh token rotation
- Silent re-authentication
- Token revocation handling
- Multi-provider OAuth (GitHub / Google)
- Centralized `requireAuth()` guard

---

## ⚠️ Disclaimer

This project is for educational and architectural demonstration purposes.
Production deployments should additionally consider:

- token revocation strategies
- refresh token security
- advanced threat modeling
