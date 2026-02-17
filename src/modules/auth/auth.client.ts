"use client";

import { createAuthClient } from "better-auth/client";

// Client-side baseURL detection
const baseURL =
  process.env.NEXT_PUBLIC_APP_URL ||
  (typeof window !== "undefined" && window.location.origin) ||
  "http://localhost:3000";

export const authClient = createAuthClient({
  baseURL,
});

export const { signIn, signOut, signUp, useSession } = authClient;
