import "next-auth"
import "next-auth/jwt"

declare module "next-auth" {
  interface Session {
    error?: "TokenExpired"
    user: {
      id:        string
      email:     string
      name:      string
      role:      string
      token:     string
      expiresAt: string
    }
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id:        string
    role:      string
    jwtToken:  string
    expiresAt: string
    error?:    "TokenExpired"
  }
}